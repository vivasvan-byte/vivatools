import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Upload, ArrowUp, ArrowDown, Trash2 } from 'lucide-react';
import { useText } from '../locale';
import { toolName } from '../registry';
import { pdfMeta } from './meta';
import type { CompressLevel, Input, JpgMode, JpgOrientation, JpgPageSize, Options, Output } from './engine';
import { ToolIllustration, toolThemeVars } from '../ToolIcons';
import { MAX_BYTES, MAX_FILES, MAX_OUTPUT_BYTES, MAX_PAGES } from './limits';
import { openPdf, renderPage } from './render';
import MultiOutputResults, { type ResultFile } from './MultiOutputResults';
import TextExtractResults from './TextExtractResults';
import { buildPageText, type ExtractedPage } from './textExtract';

type Entry = { file: File; count: number; previewUrl?: string };

const size = (n: number) => `${(n / 1024).toFixed(1)} KiB`;

const messages: Record<string, [string, string]> = {
  size: [
    'Input/output exceeds safety limits: 40 MiB total input, 100 MiB total output, 24 megapixels per JPEG.',
    'इनपुट वा आउटपुट सीमा नाघ्यो: ४० MiB इनपुट, १०० MiB आउटपुट, प्रति JPEG २४ मेगापिक्सेल।',
  ],
  memory: [
    'This page exceeds safe browser canvas memory at the selected DPI. Resolution was NOT reduced automatically — please choose a lower DPI (150 or 300 DPI) or fewer pages.',
    'छानिएको DPI मा यो पृष्ठले सुरक्षित ब्राउजर मेमोरी सीमा नाघ्यो। गुणस्तर स्वतः घटाइएको छैन — कृपया १५० वा ३०० DPI वा कम पृष्ठ छान्नुहोस्।',
  ],
  pages: [
    'Use documents with 1–200 pages total.',
    'जम्मा १–२०० पृष्ठ भएका कागजात प्रयोग गर्नुहोस्।',
  ],
  encrypted: [
    'Encrypted PDFs are not supported. Supply an unencrypted copy you are authorized to use.',
    'गुप्तीकरण गरिएको PDF समर्थित छैन। प्रयोग गर्न अनुमति भएको खुला प्रतिलिपि दिनुहोस्।',
  ],
  invalid: [
    'The PDF is invalid, damaged or unsupported.',
    'PDF अमान्य, बिग्रिएको वा असमर्थित छ।',
  ],
  jpeg: ['Use valid JPEG files only.', 'मान्य JPEG फाइल मात्र प्रयोग गर्नुहोस्।'],
  selection: [
    'Select at least one page without duplicates.',
    'कम्तीमा एक पृष्ठ छान्नुहोस्; दोहोरिएको पृष्ठ नराख्नुहोस्।',
  ],
  empty: [
    'Keep at least one page in the document.',
    'कागजातमा कम्तीमा एक पृष्ठ राख्नुहोस्।',
  ],
  multiple: [
    'Select at least two PDFs to merge.',
    'जोड्न कम्तीमा दुई PDF छान्नुहोस्।',
  ],
  single: [
    'This tool accepts one PDF at a time.',
    'यस उपकरणमा एक पटकमा एउटा PDF राख्नुहोस्।',
  ],
  text: [
    'Watermark text must contain 1–100 printable English/ASCII characters. Nepali text embedding is not supported yet.',
    'वाटरमार्कमा १–१०० अङ्ग्रेजी/ASCII अक्षर राख्नुहोस्। नेपाली पाठ थप्ने सुविधा अझै छैन।',
  ],
  options: ['Check the selected options.', 'छानिएका विकल्प जाँच गर्नुहोस्।'],
  cancelled: [
    'Cancelled. Original files are unchanged.',
    'रद्द गरियो। मूल फाइल परिवर्तन भएको छैन।',
  ],
};

export default function PdfTool({ id }: { id: string }) {
  const t = useText();
  const meta = pdfMeta[id];

  const [entries, setEntries] = useState<Entry[]>([]);
  const [pages, setPages] = useState<number[]>([]);
  const [order, setOrder] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [results, setResults] = useState<ResultFile[]>([]);
  const [extractedPages, setExtractedPages] = useState<ExtractedPage[]>([]);
  const [thumb, setThumb] = useState('');
  const [preview, setPreview] = useState(0);
  const [previewError, setPreviewError] = useState(false);

  // Tool options
  const [angle, setAngle] = useState(90);
  const [text, setText] = useState('');
  const [start, setStart] = useState(1);
  const [jpgMode, setJpgMode] = useState<JpgMode>('combine');
  const [pageSize, setPageSize] = useState<JpgPageSize>('fit');
  const [orientation, setOrientation] = useState<JpgOrientation>('auto');
  const [margin, setMargin] = useState(0);
  // Phase 05A quality controls (PDF to JPG defaults: High 300 DPI / 95% JPEG)
  const [renderDpi, setRenderDpi] = useState<150 | 300 | 600>(300);
  const [renderFormat, setRenderFormat] = useState<'jpeg' | 'png'>('jpeg');
  const [jpegQuality, setJpegQuality] = useState<number>(95);
  const [compressLevel, setCompressLevel] = useState<CompressLevel>('low');

  const worker = useRef<Worker | null>(null);
  const rejectJob = useRef<((reason: Error) => void) | null>(null);
  const token = useRef(0);
  const cancelRender = useRef<(() => void) | null>(null);
  const urls = useRef<string[]>([]);
  const entryUrls = useRef<string[]>([]);

  const imageMode = id === 'pdf-jpg-to-pdf';
  const multi = imageMode || id === 'pdf-merge';

  const clearOutputs = () => {
    urls.current.forEach(URL.revokeObjectURL);
    urls.current = [];
    setResults([]);
    setExtractedPages([]);
  };

  const clearEntryUrls = () => {
    entryUrls.current.forEach(URL.revokeObjectURL);
    entryUrls.current = [];
  };

  useEffect(() => {
    return () => {
      token.current++;
      worker.current?.terminate();
      rejectJob.current?.(Error('cancelled'));
      cancelRender.current?.();
      urls.current.forEach(URL.revokeObjectURL);
      entryUrls.current.forEach(URL.revokeObjectURL);
    };
  }, []);

  function runWorker(inputs: Input[], options: Options, inspect = false) {
    return new Promise<{ counts?: number[]; outputs?: Output[] }>((resolve, reject) => {
      const w = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
      worker.current = w;
      rejectJob.current = reject;
      const finish = () => {
        w.terminate();
        worker.current = null;
        rejectJob.current = null;
      };
      w.onmessage = e => {
        if (e.data.progress) {
          setProgress(e.data.progress);
          return;
        }
        finish();
        if (e.data.error) reject(Error(e.data.error));
        else resolve(e.data);
      };
      w.onerror = () => {
        finish();
        reject(Error('invalid'));
      };
      w.postMessage(
        { id, inputs, options, inspect },
        inputs.map(f => f.data.buffer as ArrayBuffer)
      );
    });
  }

  function cancel() {
    token.current++;
    worker.current?.terminate();
    worker.current = null;
    rejectJob.current?.(Error('cancelled'));
    rejectJob.current = null;
    cancelRender.current?.();
    setBusy(false);
    setProgress(null);
    setError('cancelled');
  }

  async function add(files: File[]) {
    if (busy) return;
    const seq = ++token.current;
    clearOutputs();
    setError('');
    if (!files.length) return;
    const all = multi ? [...entries.map(e => e.file), ...files] : files;
    if ((!multi && all.length !== 1) || all.length > MAX_FILES) {
      setError(multi ? 'size' : 'single');
      return;
    }
    if (all.reduce((n, f) => n + f.size, 0) > MAX_BYTES) {
      setError('size');
      return;
    }
    setBusy(true);
    try {
      let next: Entry[];
      if (imageMode) {
        clearEntryUrls();
        next = [];
        for (const file of all) {
          const data = new Uint8Array(await file.arrayBuffer());
          if (data[0] !== 255 || data[1] !== 216) throw Error('jpeg');
          const bitmap = await createImageBitmap(file);
          const pixels = bitmap.width * bitmap.height;
          bitmap.close();
          if (pixels > 24000000) throw Error('size');
          const previewUrl = URL.createObjectURL(file);
          entryUrls.current.push(previewUrl);
          next.push({ file, count: 1, previewUrl });
        }
      } else {
        const inputs = await Promise.all(
          all.map(async file => ({ name: file.name, data: new Uint8Array(await file.arrayBuffer()) }))
        );
        if (seq !== token.current) return;
        const r = await runWorker(inputs, {}, true);
        if (r.counts!.reduce((a, b) => a + b, 0) > MAX_PAGES) throw Error('pages');
        next = all.map((file, i) => ({ file, count: r.counts![i] }));
      }
      if (seq !== token.current) return;
      setEntries(next);
      const list = Array.from({ length: next[0]?.count || 0 }, (_, i) => i);
      setPages(list);
      setOrder(list);
      setPreview(0);
    } catch (e) {
      if (seq === token.current) setError(e instanceof Error ? e.message : 'invalid');
    } finally {
      if (seq === token.current) setBusy(false);
    }
  }

  useEffect(() => {
    setThumb('');
    setPreviewError(false);
    if (!entries.length || imageMode) return;
    let gone = false;
    let loading: ReturnType<typeof openPdf> | undefined;
    let task: Awaited<ReturnType<typeof renderPage>> | undefined;
    let url = '';
    const canvas = document.createElement('canvas');
    void (async () => {
      try {
        const data = new Uint8Array(await entries[0].file.arrayBuffer());
        if (gone) return;
        loading = openPdf(data);
        const doc = await loading.promise;
        if (gone) return;
        const page = await doc.getPage(preview + 1);
        const viewport = page.getViewport({ scale: 1 });
        const scale = Math.min(300 / viewport.width, 400 / viewport.height);
        page.cleanup();
        task = await renderPage(doc, preview + 1, canvas, scale);
        await task.task.promise;
        const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/png'));
        if (!gone && blob) {
          url = URL.createObjectURL(blob);
          setThumb(url);
        }
      } catch {
        if (!gone) setPreviewError(true);
      } finally {
        task?.page.cleanup();
        canvas.width = canvas.height = 0;
        await loading?.destroy();
      }
    })();
    return () => {
      gone = true;
      task?.task.cancel();
      void loading?.destroy();
      if (url) URL.revokeObjectURL(url);
    };
  }, [entries, preview, imageMode]);

  async function process() {
    const seq = ++token.current;
    setBusy(true);
    setError('');
    setProgress(null);
    clearOutputs();
    let loading: ReturnType<typeof openPdf> | undefined;
    let canvas: HTMLCanvasElement | undefined;
    try {
      const inputs = await Promise.all(
        entries.map(async e => ({ name: e.file.name, data: new Uint8Array(await e.file.arrayBuffer()) }))
      );
      if (seq !== token.current) return;
      const selection = order.filter(p => pages.includes(p));
      if (!imageMode && id !== 'pdf-merge' && !selection.length) throw Error('selection');

      if (id === 'pdf-text-extract') {
        loading = openPdf(inputs[0].data);
        cancelRender.current = () => {
          void loading?.destroy();
        };
        const doc = await loading.promise;
        const extracted: ExtractedPage[] = [];
        for (let i = 0; i < selection.length; i++) {
          if (seq !== token.current) throw Error('cancelled');
          const n = selection[i];
          const page = await doc.getPage(n + 1);
          const txt = await page.getTextContent();
          extracted.push(buildPageText(n + 1, txt.items as Array<{ str?: string; transform?: number[]; width?: number; height?: number; hasEOL?: boolean }>));
          page.cleanup();
          setProgress({ done: i + 1, total: selection.length });
        }
        if (seq !== token.current) return;
        setExtractedPages(extracted);
        return;
      }

      let outputs: Output[] = [];
      if (id === 'pdf-to-jpg') {
        loading = openPdf(inputs[0].data);
        cancelRender.current = () => {
          void loading?.destroy();
        };
        const doc = await loading.promise;
        let totalBytes = 0;
        const scale = renderDpi / 72;
        const mime = renderFormat === 'png' ? 'image/png' : 'image/jpeg';
        const ext = renderFormat === 'png' ? 'png' : 'jpg';
        const qualityArg = renderFormat === 'jpeg' ? jpegQuality / 100 : undefined;

        for (let i = 0; i < selection.length; i++) {
          if (seq !== token.current) throw Error('cancelled');
          const n = selection[i];
          canvas = document.createElement('canvas');
          const render = await renderPage(doc, n + 1, canvas, scale);
          cancelRender.current = () => {
            render.task.cancel();
            void loading?.destroy();
          };
          await render.task.promise;
          const blob = await new Promise<Blob | null>(r => canvas!.toBlob(r, mime, qualityArg));
          const outW = render.width;
          const outH = render.height;
          render.page.cleanup();
          canvas.width = canvas.height = 0;
          if (!blob) throw Error('memory');
          totalBytes += blob.size;
          if (totalBytes > MAX_OUTPUT_BYTES) throw Error('size');
          outputs.push({
            data: new Uint8Array(await blob.arrayBuffer()),
            name: `page-${n + 1}-${renderDpi}dpi.${ext}`,
            type: mime,
            width: outW,
            height: outH,
          });
          setProgress({ done: i + 1, total: selection.length });
        }
      } else if (id === 'pdf-compress-basic' && compressLevel === 'high') {
        loading = openPdf(inputs[0].data);
        cancelRender.current = () => {
          void loading?.destroy();
        };
        const doc = await loading.promise;
        const { PDFDocument } = await import('pdf-lib');
        const outDoc = await PDFDocument.create();
        for (let i = 0; i < doc.numPages; i++) {
          if (seq !== token.current) throw Error('cancelled');
          canvas = document.createElement('canvas');
          const render = await renderPage(doc, i + 1, canvas, 120 / 72);
          cancelRender.current = () => {
            render.task.cancel();
            void loading?.destroy();
          };
          await render.task.promise;
          const vp1 = render.page.getViewport({ scale: 1 });
          const blob = await new Promise<Blob | null>(r => canvas!.toBlob(r, 'image/jpeg', 0.7));
          render.page.cleanup();
          canvas.width = canvas.height = 0;
          if (!blob) throw Error('invalid');
          const jpg = await outDoc.embedJpg(new Uint8Array(await blob.arrayBuffer()));
          const p = outDoc.addPage([vp1.width, vp1.height]);
          p.drawImage(jpg, { x: 0, y: 0, width: vp1.width, height: vp1.height });
          setProgress({ done: i + 1, total: doc.numPages });
        }
        const compactBytes = await outDoc.save({ useObjectStreams: true, addDefaultPage: false });
        if (compactBytes.length < inputs[0].data.length) {
          outputs = [{ data: compactBytes, name: 'compressed-compact.pdf', type: 'application/pdf' }];
        } else {
          outputs = [{ data: inputs[0].data.slice(), name: 'original.pdf', type: 'application/pdf', unchanged: true }];
        }
      } else {
        outputs = (
          await runWorker(inputs, {
            pages: selection,
            angle,
            text,
            start,
            jpgMode,
            pageSize,
            orientation,
            margin,
            compressLevel,
          })
        ).outputs!;
      }

      if (seq !== token.current) return;
      if (outputs.reduce((n, o) => n + o.data.length, 0) > MAX_OUTPUT_BYTES) throw Error('size');

      const downloads: ResultFile[] = outputs.map((o, idx) => {
        const blob = new Blob([o.data.slice().buffer as ArrayBuffer], { type: o.type });
        const url = URL.createObjectURL(blob);
        urls.current.push(url);
        return {
          id: `${idx}-${o.name}`,
          url,
          name: o.name,
          size: o.data.length,
          type: o.type,
          unchanged: o.unchanged,
          width: o.width,
          height: o.height,
          blob,
        };
      });
      setResults(downloads);
    } catch (e) {
      if (seq === token.current) setError(e instanceof Error ? e.message : 'invalid');
    } finally {
      canvas && (canvas.width = canvas.height = 0);
      await loading?.destroy();
      cancelRender.current = null;
      if (seq === token.current) setBusy(false);
    }
  }

  function move(index: number, delta: number, files = false) {
    clearOutputs();
    if (files) {
      const next = [...entries];
      [next[index], next[index + delta]] = [next[index + delta], next[index]];
      setEntries(next);
    } else {
      const next = [...order];
      [next[index], next[index + delta]] = [next[index + delta], next[index]];
      setOrder(next);
    }
  }

  function removeEntry(index: number) {
    clearOutputs();
    const removed = entries[index];
    if (removed?.previewUrl) {
      URL.revokeObjectURL(removed.previewUrl);
      entryUrls.current = entryUrls.current.filter(u => u !== removed.previewUrl);
    }
    setEntries(entries.filter((_, n) => n !== index));
  }

  const err = messages[error] || messages.invalid;
  const originalTotalBytes = entries.reduce((n, e) => n + e.file.size, 0);
  const zipBaseName =
    entries[0]?.file.name.replace(/\.(pdf|jpe?g)$/i, '').replace(/[^\w\-]+/g, '-').slice(0, 40) ||
    id.replace(/^pdf-/, '');

  return (
    <article className="pdf-workspace v2-workspace wrap" style={toolThemeVars(id)}>
      <Link className="back" to="/">
        <ArrowLeft size={17} />
        {t('All tools', 'सबै उपकरण')}
      </Link>

      <div className="pdf-title v2-workspace-banner">
        <ToolIllustration id={id} size={68} />
        <div>
          <h1>{t(toolName(id, false), toolName(id, true))}</h1>
          <p>{t(meta.en, meta.ne)}</p>
        </div>
      </div>

      <div className="notice">
        {t(
          'Local processing only. Originals stay unchanged. Up to 20 files, 40 MiB total and 200 pages. PDF edits invalidate signatures; copied pages may lose forms, bookmarks and document-level features.',
          'स्थानीय प्रशोधन मात्र। मूल फाइल उस्तै रहन्छन्। अधिकतम २० फाइल, ४० MiB र २०० पृष्ठ। PDF सम्पादनले हस्ताक्षर अमान्य बनाउँछ; प्रतिलिपिमा फारम, बुकमार्क र कागजात सुविधा हराउन सक्छन्।'
        )}
      </div>

      <section className="pdf-panel">
        <div
          className="dropzone"
          onDragOver={e => e.preventDefault()}
          onDrop={e => {
            e.preventDefault();
            void add(Array.from(e.dataTransfer.files));
          }}
        >
          <Upload size={28} />
          <p>{t('Drop files here, or choose from your device', 'यहाँ फाइल छोड्नुहोस् वा आफ्नो उपकरणबाट छान्नुहोस्')}</p>
          <input
            aria-label={t('Choose files', 'फाइल छान्नुहोस्')}
            type="file"
            accept={imageMode ? 'image/jpeg,.jpg,.jpeg' : 'application/pdf,.pdf'}
            multiple={multi}
            disabled={busy}
            onChange={e => {
              void add(Array.from(e.target.files || []));
              e.target.value = '';
            }}
          />
        </div>

        {entries.map((entry, i) => (
          <div className="file-row v2-file-row" key={`${entry.file.name}-${i}`}>
            <div className="v2-file-info">
              {entry.previewUrl && (
                <img src={entry.previewUrl} alt={entry.file.name} className="v2-input-thumb" />
              )}
              <div>
                <strong>{entry.file.name}</strong>
                <small>
                  {size(entry.file.size)} · {entry.count} {t(entry.count === 1 ? 'page' : 'pages', 'पृष्ठ')}
                </small>
              </div>
            </div>
            <div>
              {multi && (
                <>
                  <button
                    disabled={busy || i === 0}
                    aria-label={t('Move file up', 'फाइल माथि सार्नुहोस्')}
                    onClick={() => move(i, -1, true)}
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    disabled={busy || i === entries.length - 1}
                    aria-label={t('Move file down', 'फाइल तल सार्नुहोस्')}
                    onClick={() => move(i, 1, true)}
                  >
                    <ArrowDown size={16} />
                  </button>
                </>
              )}
              <button
                disabled={busy}
                aria-label={t('Remove file', 'फाइल हटाउनुहोस्')}
                onClick={() => removeEntry(i)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </section>

      {entries.length > 0 && !multi && (
        <section className="pdf-panel page-layout">
          <div className="page-preview">
            {thumb ? (
              <img
                src={thumb}
                alt={t(`Preview of page ${preview + 1}`, `पृष्ठ ${preview + 1} को पूर्वावलोकन`)}
              />
            ) : (
              <p>
                {previewError
                  ? t(
                      'Preview unavailable; this document may use unsupported features.',
                      'पूर्वावलोकन उपलब्ध छैन; कागजातमा असमर्थित सुविधा हुन सक्छ।'
                    )
                  : t('Loading preview…', 'पूर्वावलोकन लोड हुँदैछ…')}
              </p>
            )}
            <label>
              {t('Preview page', 'पूर्वावलोकन पृष्ठ')}
              <select value={preview} onChange={e => setPreview(Number(e.target.value))}>
                {Array.from({ length: entries[0].count }, (_, i) => (
                  <option key={i} value={i}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div>
            <h2>
              {t(
                id === 'pdf-delete-pages' ? 'Select pages to delete' : 'Select pages',
                id === 'pdf-delete-pages' ? 'हटाउने पृष्ठ छान्नुहोस्' : 'पृष्ठ छान्नुहोस्'
              )}
            </h2>
            {id === 'pdf-compress-basic' ? (
              <p>{t('Optimization applies to the entire document.', 'अनुकूलन पूरै कागजातमा लागू हुन्छ।')}</p>
            ) : (
              <>
                <div className="pdf-actions">
                  <button
                    disabled={busy}
                    onClick={() => {
                      clearOutputs();
                      setPages([...order]);
                    }}
                  >
                    {t('Select all', 'सबै छान्नुहोस्')}
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => {
                      clearOutputs();
                      setPages([]);
                    }}
                  >
                    {t('Clear selection', 'चयन हटाउनुहोस्')}
                  </button>
                </div>
                <div className="page-list">
                  {order.map((n, i) => (
                    <div className="page-item" key={n}>
                      <label>
                        <input
                          disabled={busy}
                          type="checkbox"
                          checked={pages.includes(n)}
                          onChange={() => {
                            clearOutputs();
                            setPages(
                              pages.includes(n) ? pages.filter(p => p !== n) : [...pages, n]
                            );
                          }}
                        />
                        {t('Page', 'पृष्ठ')} {n + 1}
                      </label>
                      <button onClick={() => setPreview(n)}>{t('Preview', 'हेर्नुहोस्')}</button>
                      {id === 'pdf-organize' && (
                        <>
                          <button
                            disabled={busy || i === 0}
                            onClick={() => move(i, -1)}
                            aria-label={t(`Move page ${n + 1} up`, `पृष्ठ ${n + 1} माथि सार्नुहोस्`)}
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            disabled={busy || i === order.length - 1}
                            onClick={() => move(i, 1)}
                            aria-label={t(`Move page ${n + 1} down`, `पृष्ठ ${n + 1} तल सार्नुहोस्`)}
                          >
                            <ArrowDown size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}

      <section className="pdf-panel">
        <div className="pdf-options v2-options-grid">
          {imageMode && (
            <>
              <label>
                {t('Output mode', 'नतिजा मोड')}
                <select
                  disabled={busy}
                  value={jpgMode}
                  onChange={e => {
                    clearOutputs();
                    setJpgMode(e.target.value as JpgMode);
                  }}
                >
                  <option value="combine">
                    {t('Combine all images into one PDF', 'सबै तस्बिर एउटै PDF मा जोड्नुहोस्')}
                  </option>
                  <option value="separate">
                    {t('Convert each image into a separate PDF', 'हरेक तस्बिर छुट्टै PDF बनाउनुहोस्')}
                  </option>
                </select>
              </label>

              <label>
                {t('Page size', 'पृष्ठ आकार')}
                <select
                  disabled={busy}
                  value={pageSize}
                  onChange={e => {
                    clearOutputs();
                    setPageSize(e.target.value as JpgPageSize);
                  }}
                >
                  <option value="fit">{t('Fit to original image size', 'मूल तस्बिरको आकार')}</option>
                  <option value="a4">{t('A4 (210 × 297 mm)', 'A4 (२१० × २९७ मिमि)')}</option>
                  <option value="letter">{t('US Letter (8.5 × 11 in)', 'Letter (८.५ × ११ इन्च)')}</option>
                </select>
              </label>

              <label>
                {t('Orientation', 'दिशा')}
                <select
                  disabled={busy || pageSize === 'fit'}
                  value={orientation}
                  onChange={e => {
                    clearOutputs();
                    setOrientation(e.target.value as JpgOrientation);
                  }}
                >
                  <option value="auto">{t('Auto (match image)', 'स्वचालित')}</option>
                  <option value="portrait">{t('Portrait', 'ठाडो')}</option>
                  <option value="landscape">{t('Landscape', 'तेर्सो')}</option>
                </select>
              </label>

              <label>
                {t('Margin', 'मार्जिन')}
                <select
                  disabled={busy}
                  value={margin}
                  onChange={e => {
                    clearOutputs();
                    setMargin(Number(e.target.value));
                  }}
                >
                  <option value={0}>{t('None (0 pt)', 'शून्य (0 pt)')}</option>
                  <option value={18}>{t('Small (18 pt)', 'सानो (18 pt)')}</option>
                  <option value={36}>{t('Medium (36 pt)', 'मध्यम (36 pt)')}</option>
                </select>
              </label>
            </>
          )}

          {id === 'pdf-to-jpg' && (
            <>
              <label>
                {t('Quality preset', 'गुणस्तर प्रिसेट')}
                <select
                  disabled={busy}
                  value={renderDpi}
                  onChange={e => {
                    clearOutputs();
                    const nextDpi = Number(e.target.value) as 150 | 300 | 600;
                    setRenderDpi(nextDpi);
                    if (nextDpi === 150) setJpegQuality(85);
                    else if (nextDpi === 300) setJpegQuality(95);
                    else setJpegQuality(100);
                  }}
                >
                  <option value={150}>{t('Standard — 150 DPI (85% quality)', 'सामान्य — १५० DPI (८५%)')}</option>
                  <option value={300}>{t('High — 300 DPI (95% quality, recommended)', 'उच्च — ३०० DPI (९५%, सिफारिस)')}</option>
                  <option value={600}>{t('Ultra HD — 600 DPI (100% quality)', 'अल्ट्रा HD — ६०० DPI (१००%)')}</option>
                </select>
              </label>

              <label>
                {t('Output format', 'नतिजा ढाँचा')}
                <select
                  disabled={busy}
                  value={renderFormat}
                  onChange={e => {
                    clearOutputs();
                    setRenderFormat(e.target.value as 'jpeg' | 'png');
                  }}
                >
                  <option value="jpeg">{t('JPEG (.jpg) — smaller, high quality', 'JPEG (.jpg) — सानो, उच्च गुणस्तर')}</option>
                  <option value="png">{t('PNG (.png) — lossless', 'PNG (.png) — हानिरहित')}</option>
                </select>
              </label>

              {renderFormat === 'jpeg' && (
                <label>
                  {t(`JPEG quality: ${jpegQuality}%`, `JPEG गुणस्तर: ${jpegQuality}%`)}
                  <input
                    type="range"
                    min={50}
                    max={100}
                    step={1}
                    disabled={busy}
                    value={jpegQuality}
                    onChange={e => {
                      clearOutputs();
                      setJpegQuality(Number(e.target.value));
                    }}
                  />
                </label>
              )}
            </>
          )}

          {id === 'pdf-compress-basic' && (
            <label>
              {t('Compression level', 'सङ्कुचन स्तर')}
              <select
                disabled={busy}
                value={compressLevel}
                onChange={e => {
                  clearOutputs();
                  setCompressLevel(e.target.value as CompressLevel);
                }}
              >
                <option value="low">
                  {t('Low — Lossless structure optimization (best quality)', 'कम — हानिरहित अनुकूलन (सर्वोत्तम गुणस्तर)')}
                </option>
                <option value="balanced">
                  {t('Balanced — Lossless + remove Info metadata', 'सन्तुलित — हानिरहित + मेटाडाटा हटाउनुहोस्')}
                </option>
                <option value="high">
                  {t('High — Compact raster 120 DPI (lossy, text becomes images)', 'उच्च — सानो रास्टर १२० DPI (पाठ तस्बिर बन्छ)')}
                </option>
              </select>
            </label>
          )}

          {id === 'pdf-rotate' && (
            <label>
              {t('Clockwise rotation', 'घडीको दिशामा घुमाइ')}
              <select
                disabled={busy}
                value={angle}
                onChange={e => {
                  clearOutputs();
                  setAngle(+e.target.value);
                }}
              >
                {[90, 180, 270].map(n => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          )}

          {id === 'pdf-watermark' && (
            <label>
              {t(
                'Watermark text (English/ASCII, max 100 characters)',
                'वाटरमार्क पाठ (अङ्ग्रेजी/ASCII, अधिकतम १०० अक्षर)'
              )}
              <input
                disabled={busy}
                maxLength={100}
                value={text}
                onChange={e => {
                  clearOutputs();
                  setText(e.target.value);
                }}
              />
            </label>
          )}

          {id === 'pdf-page-numbers' && (
            <label>
              {t('Start numbering at', 'नम्बर सुरु गर्नुहोस्')}
              <input
                disabled={busy}
                type="number"
                min={1}
                max={999999}
                value={start}
                onChange={e => {
                  clearOutputs();
                  setStart(+e.target.value);
                }}
              />
            </label>
          )}
        </div>

        {id === 'pdf-to-jpg' && renderDpi === 600 && (
          <p className="notice">
            {t(
              'Ultra HD (600 DPI) renders directly at full vector resolution (~34.8 MP per A4 page). Pages are processed sequentially and never silently downscaled; if device memory is exceeded, an error will be shown.',
              'अल्ट्रा HD (६०० DPI) ले सिधै पूर्ण भेक्टर रिजोलुसनमा रेन्डर गर्छ। पृष्ठहरू क्रमशः प्रशोधन हुन्छन् र स्वतः घटाइँदैनन्; मेमोरी सीमा नाघे त्रुटि देखाइन्छ।'
            )}
          </p>
        )}

        {id === 'pdf-compress-basic' && (
          <p>
            {compressLevel === 'high'
              ? t(
                  'High compression is explicitly lossy: pages are rasterized to 120 DPI JPEG (70% quality). Selectable text and vectors become pixels. If the result is not smaller, the original file is returned.',
                  'उच्च सङ्कुचनमा पृष्ठहरू १२० DPI JPEG (७०%) तस्बिरमा रूपान्तरण हुन्छन्। पाठ र भेक्टर पिक्सेल बन्छन्। नतिजा सानो नभए मूल फाइल फर्काइन्छ।'
                )
              : t(
                  'Lossless object-stream optimization only: images, fonts, and searchable text are never rasterized or recompressed. If the result is larger, the original bytes are returned.',
                  'वस्तु स्ट्रिमको हानिरहित अनुकूलन मात्र: तस्बिर, फन्ट र खोज्न मिल्ने पाठलाई पुनःतस्बिर वा सङ्कुचन गरिँदैन। नतिजा ठूलो भए मूल बाइट फर्काइन्छ।'
                )}
          </p>
        )}

        {id === 'pdf-text-extract' && (
          <p>
            {t(
              'Extracts existing selectable text directly into an inline copyable preview below. Scanned image-only pages require OCR, which is not included.',
              'भएको चयनयोग्य पाठ तल सिधै प्रतिलिपि गर्न मिल्ने पूर्वावलोकनमा देखाइन्छ। स्क्यान पृष्ठलाई OCR चाहिन्छ, जुन समावेश छैन।'
            )}
          </p>
        )}

        {imageMode && (
          <p>
            {t(
              'Original JPEG bytes and resolution are embedded directly without recompression. EXIF orientation tags are applied automatically to keep rotated photos upright.',
              'मूल JPEG बाइट र रिजोलुसन पुनःसङ्कुचन नगरी राखिन्छ। घुमेका फोटो सिधा राख्न EXIF दिशा स्वतः लागू हुन्छ।'
            )}
          </p>
        )}

        <div className="pdf-actions">
          <button
            className="primary"
            disabled={busy || !entries.length}
            onClick={() => void process()}
          >
            {t('Process locally', 'स्थानीय प्रशोधन गर्नुहोस्')}
          </button>
          {busy && <button onClick={cancel}>{t('Cancel', 'रद्द गर्नुहोस्')}</button>}
        </div>

        {busy && (
          <div role="status">
            <p>
              {progress
                ? t(
                    `Processed ${progress.done} of ${progress.total}; finishing may take a moment.`,
                    `${progress.total} मध्ये ${progress.done} प्रशोधित; पूरा हुन केही समय लाग्न सक्छ।`
                  )
                : t('Reading or processing…', 'पढ्दै वा प्रशोधन गर्दै…')}
            </p>
            <progress value={progress?.done} max={progress?.total || 1} />
          </div>
        )}

        {error && <p role="alert">{t(...err)}</p>}
      </section>

      {extractedPages.length > 0 && (
        <TextExtractResults
          pages={extractedPages}
          fileName={entries[0]?.file.name}
          onClear={clearOutputs}
        />
      )}

      {results.length > 0 && (
        <MultiOutputResults
          results={results}
          originalSize={originalTotalBytes}
          zipBaseName={zipBaseName}
          onClear={clearOutputs}
        />
      )}
    </article>
  );
}
