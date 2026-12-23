import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Upload, AlertTriangle, CheckCircle2, Table2, Plus, Trash2 } from 'lucide-react';
import { useText } from '../locale';
import { toolName } from '../registry';
import { ToolIllustration, toolThemeVars } from '../ToolIcons';
import { MAX_BYTES } from '../pdf/limits';
import MultiOutputResults, { type ResultFile } from '../pdf/MultiOutputResults';
import { convertPdfToWord } from './pdfToWord';
import { convertWordToPdf } from './wordToPdf';
import { detectPdfTables, exportSheetsToXlsx, type DetectedSheet } from './pdfToExcel';
import { convertExcelToPdf, parseXlsxFile, type ParsedWorksheet } from './excelToPdf';

const TOOL_COPY: Record<string, { en: string; ne: string; accept: string; noticeEn: string; noticeNe: string }> = {
  'pdf-to-word': {
    en: 'Convert PDF documents into genuine editable DOCX files locally.',
    ne: 'PDF कागजातलाई स्थानीय रूपमा वास्तविक सम्पादन योग्य DOCX मा बदल्नुहोस्।',
    accept: 'application/pdf,.pdf',
    noticeEn: 'Generates a real OOXML .docx archive preserving text, headings, detected tables, page breaks, and English/Nepali Unicode. Scanned PDFs require OCR; complex layouts may simplify.',
    noticeNe: 'पाठ, शीर्षक, तालिका, पृष्ठ विभाजन र अङ्ग्रेजी/नेपाली युनिकोडसहित वास्तविक .docx बन्छ। स्क्यान PDF लाई OCR चाहिन्छ; जटिल लेआउट सरल हुन सक्छ।',
  },
  'word-to-pdf': {
    en: 'Convert DOCX Word documents into crisp, selectable vector PDFs.',
    ne: 'DOCX Word कागजातलाई स्पष्ट र चयनयोग्य भेक्टर PDF मा बदल्नुहोस्।',
    accept: '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    noticeEn: 'Generates a genuine vector PDF locally (not rasterized). Preserves paragraphs, headings, formatting, tables, embedded PNG/JPEG images, headers/footers, and page breaks. Complex Word layouts (SmartArt, charts) may differ.',
    noticeNe: 'तस्बिर नबनाई वास्तविक भेक्टर PDF बन्छ। अनुच्छेद, शीर्षक, तालिका, PNG/JPEG तस्बिर, हेडर/फुटर र पृष्ठ विभाजन सुरक्षित रहन्छ। SmartArt र चार्ट समर्थित छैनन्।',
  },
  'pdf-to-excel': {
    en: 'Detect PDF tables by coordinates, edit cells inline, and export genuine XLSX.',
    ne: 'PDF स्थानअनुसार तालिका पत्ता लगाउनुहोस्, सम्पादन गर्नुहोस् र वास्तविक XLSX निर्यात गर्नुहोस्।',
    accept: 'application/pdf,.pdf',
    noticeEn: 'Detects table rows & columns from selectable PDF text coordinates and lets you edit every cell before exporting a real .xlsx workbook. Scanned PDFs require OCR.',
    noticeNe: 'चयनयोग्य PDF पाठको स्थानबाट तालिका पत्ता लगाइन्छ र .xlsx निर्यातअघि हरेक कोठा सम्पादन गर्न सकिन्छ। स्क्यान PDF लाई OCR चाहिन्छ।',
  },
  'excel-to-pdf': {
    en: 'Convert XLSX spreadsheets into clean, printable vector PDF tables.',
    ne: 'XLSX स्प्रेडसिटलाई सफा र छाप्न मिल्ने भेक्टर PDF तालिकामा बदल्नुहोस्।',
    accept: '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    noticeEn: 'Parses real .xlsx worksheets locally and renders crisp bordered vector PDF tables with repeating headers. Charts, pivot tables, and uncached formulas are not rendered.',
    noticeNe: 'वास्तविक .xlsx पाना पढेर किनारासहितको सफा भेक्टर PDF तालिका बन्छ। चार्ट, पिभट तालिका र बिना मानका सूत्र रेन्डर हुँदैनन्।',
  },
};

export default function OfficeConvTool({ id }: { id: string }) {
  const t = useText();
  const copy = TOOL_COPY[id];

  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState('');
  const [warnings, setWarnings] = useState<string[]>([]);
  const [summary, setSummary] = useState('');
  const [results, setResults] = useState<ResultFile[]>([]);

  // Options
  const [includePageImages, setIncludePageImages] = useState(true);
  const [pageSize, setPageSize] = useState<'a4' | 'letter'>('a4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('landscape');
  const [margin, setMargin] = useState(36);
  const [fitToWidth, setFitToWidth] = useState(true);
  const [pageBreakPerSheet, setPageBreakPerSheet] = useState(true);

  // PDF -> Excel editable preview state
  const [detectedSheets, setDetectedSheets] = useState<DetectedSheet[]>([]);
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);

  // Excel -> PDF worksheet picker state
  const [worksheets, setWorksheets] = useState<ParsedWorksheet[]>([]);
  const [selectedWsIds, setSelectedWsIds] = useState<string[]>([]);

  const urlsRef = useRef<string[]>([]);

  const clearOutputs = () => {
    urlsRef.current.forEach(URL.revokeObjectURL);
    urlsRef.current = [];
    setResults([]);
    setWarnings([]);
    setSummary('');
    setError('');
  };

  useEffect(() => () => urlsRef.current.forEach(URL.revokeObjectURL), []);

  function addResult(blob: Blob, name: string) {
    urlsRef.current.forEach(URL.revokeObjectURL);
    urlsRef.current = [];
    const url = URL.createObjectURL(blob);
    urlsRef.current.push(url);
    setResults([
      {
        id: `conv-${Date.now()}`,
        url,
        name,
        size: blob.size,
        type: blob.type,
        blob,
      },
    ]);
  }

  async function handleFileSelect(incoming?: File) {
    clearOutputs();
    setDetectedSheets([]);
    setWorksheets([]);
    setSelectedWsIds([]);
    setActiveSheetIdx(0);
    if (!incoming) {
      setFile(null);
      return;
    }
    if (incoming.size > MAX_BYTES) {
      setError(t('File exceeds the 40 MiB safety limit.', 'फाइलले ४० MiB सीमा नाघ्यो।'));
      return;
    }
    setFile(incoming);

    // Pre-parse XLSX worksheets or detect PDF tables immediately for preview
    try {
      setBusy(true);
      const bytes = new Uint8Array(await incoming.arrayBuffer());
      if (id === 'excel-to-pdf') {
        const ws = await parseXlsxFile(bytes);
        setWorksheets(ws);
        setSelectedWsIds(ws.map(w => w.id));
        setSummary(t(`Loaded ${ws.length} worksheet(s). Choose sheets and layout below.`, `${ws.length} पाना लोड भयो। तलबाट छान्नुहोस्।`));
      } else if (id === 'pdf-to-excel') {
        const { sheets, warnings: w } = await detectPdfTables(bytes, (done, total) => setProgress({ done, total }));
        setDetectedSheets(sheets);
        setWarnings(w);
        setSummary(t(`Detected ${sheets.length} page table(s). Edit cells if needed, then export XLSX.`, `${sheets.length} पृष्ठको तालिका पत्ता लाग्यो। आवश्यक भए सम्पादन गरी XLSX निर्यात गर्नुहोस्।`));
      }
    } catch (e) {
      const code = (e as Error).message;
      if (code === 'invalid-xlsx') setError(t('Not a valid .xlsx Excel workbook. Legacy .xls files are not supported.', 'यो मान्य .xlsx फाइल होइन। पुरानो .xls समर्थित छैन।'));
      else setError(t('Could not read the selected file. Check that it is valid and unencrypted.', 'छानिएको फाइल पढ्न सकिएन। मान्य र खुला भएको जाँच गर्नुहोस्।'));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  async function runConvert() {
    if (!file) return;
    clearOutputs();
    setBusy(true);
    setProgress(null);
    const stem = file.name.replace(/\.(pdf|docx|xlsx)$/i, '').replace(/[^\w\-]+/g, '-') || 'document';

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());

      if (id === 'pdf-to-word') {
        const r = await convertPdfToWord(bytes, includePageImages, (done, total) => setProgress({ done, total }));
        setWarnings(r.warnings);
        setSummary(
          t(
            `Converted ${r.pages} page(s): ${r.paragraphs} paragraphs, ${r.tables} table(s), ${r.images} image(s).`,
            `${r.pages} पृष्ठ रूपान्तरित: ${r.paragraphs} अनुच्छेद, ${r.tables} तालिका, ${r.images} तस्बिर।`
          )
        );
        addResult(r.blob, `${stem}.docx`);
      } else if (id === 'word-to-pdf') {
        const r = await convertWordToPdf(bytes, { pageSize, margin }, (done, total) => setProgress({ done, total }));
        setWarnings(r.warnings);
        setSummary(t(`Generated ${r.pages}-page vector PDF.`, `${r.pages} पृष्ठको भेक्टर PDF तयार भयो।`));
        addResult(r.blob, `${stem}.pdf`);
      } else if (id === 'pdf-to-excel') {
        const blob = await exportSheetsToXlsx(detectedSheets);
        const count = detectedSheets.filter(s => s.include).length;
        setSummary(t(`Exported ${count} worksheet(s) to genuine XLSX.`, `${count} पाना वास्तविक XLSX मा निर्यात भयो।`));
        addResult(blob, `${stem}.xlsx`);
      } else if (id === 'excel-to-pdf') {
        const r = await convertExcelToPdf(
          worksheets,
          { pageSize, orientation, margin, fitToWidth, pageBreakPerSheet, selectedSheetIds: selectedWsIds },
          (done, total) => setProgress({ done, total })
        );
        setWarnings(r.warnings);
        setSummary(t(`Generated ${r.pages}-page vector PDF from ${selectedWsIds.length} worksheet(s).`, `${selectedWsIds.length} पानाबाट ${r.pages} पृष्ठको PDF तयार भयो।`));
        addResult(r.blob, `${stem}.pdf`);
      }
    } catch (e) {
      const code = (e as Error).message;
      if (code === 'invalid-docx') setError(t('Not a valid .docx Word document. Legacy .doc files are not supported.', 'यो मान्य .docx फाइल होइन। पुरानो .doc समर्थित छैन।'));
      else if (code === 'no-sheets') setError(t('Select at least one worksheet to export.', 'निर्यात गर्न कम्तीमा एक पाना छान्नुहोस्।'));
      else setError(t('Conversion failed. Verify the file is valid and unencrypted.', 'रूपान्तरण असफल भयो। फाइल मान्य र खुला भएको जाँच गर्नुहोस्।'));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  function editCell(sheetIdx: number, rowIdx: number, colIdx: number, value: string) {
    setDetectedSheets(prev =>
      prev.map((s, si) =>
        si !== sheetIdx
          ? s
          : {
              ...s,
              rows: s.rows.map((r, ri) =>
                ri !== rowIdx ? r : r.map((c, ci) => (ci === colIdx ? value : c))
              ),
            }
      )
    );
  }

  function addTableRow(sheetIdx: number) {
    setDetectedSheets(prev =>
      prev.map((s, si) => {
        if (si !== sheetIdx) return s;
        const cols = s.rows[0]?.length ?? 1;
        return { ...s, rows: [...s.rows, Array.from({ length: cols }, () => '')] };
      })
    );
  }

  function removeTableRow(sheetIdx: number, rowIdx: number) {
    setDetectedSheets(prev =>
      prev.map((s, si) =>
        si !== sheetIdx || s.rows.length <= 1
          ? s
          : { ...s, rows: s.rows.filter((_, ri) => ri !== rowIdx) }
      )
    );
  }

  const activeSheet = detectedSheets[activeSheetIdx];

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
          <p>{t(copy.en, copy.ne)}</p>
        </div>
      </div>

      <div className="notice">{t(copy.noticeEn, copy.noticeNe)}</div>

      <section className="pdf-panel">
        <div
          className="dropzone"
          onDragOver={e => e.preventDefault()}
          onDrop={e => {
            e.preventDefault();
            void handleFileSelect(e.dataTransfer.files[0]);
          }}
        >
          <Upload size={28} />
          <p>{t('Drop file here, or choose from your device', 'यहाँ फाइल छोड्नुहोस् वा उपकरणबाट छान्नुहोस्')}</p>
          <input
            type="file"
            accept={copy.accept}
            disabled={busy}
            onChange={e => {
              void handleFileSelect(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>

        {file && (
          <div className="file-row">
            <div>
              <strong>{file.name}</strong>
              <small>{(file.size / 1024).toFixed(1)} KiB</small>
            </div>
            <button disabled={busy} onClick={() => void handleFileSelect(undefined)}>
              <Trash2 size={15} /> {t('Remove', 'हटाउनुहोस्')}
            </button>
          </div>
        )}
      </section>

      {/* Options Panel */}
      {file && (id === 'pdf-to-word' || id === 'word-to-pdf' || id === 'excel-to-pdf') && (
        <section className="pdf-panel">
          <div className="pdf-options v2-options-grid">
            {id === 'pdf-to-word' && (
              <label style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <input
                  type="checkbox"
                  checked={includePageImages}
                  onChange={e => setIncludePageImages(e.target.checked)}
                />
                {t('Embed image snapshot for scanned/image-only pages', 'स्क्यान पृष्ठका लागि तस्बिर समावेश गर्नुहोस्')}
              </label>
            )}

            {(id === 'word-to-pdf' || id === 'excel-to-pdf') && (
              <>
                <label>
                  {t('Page size', 'पृष्ठ आकार')}
                  <select value={pageSize} onChange={e => setPageSize(e.target.value as 'a4' | 'letter')}>
                    <option value="a4">A4 (210 × 297 mm)</option>
                    <option value="letter">US Letter (8.5 × 11 in)</option>
                  </select>
                </label>
                <label>
                  {t('Margin', 'मार्जिन')}
                  <select value={margin} onChange={e => setMargin(Number(e.target.value))}>
                    <option value={24}>{t('Small (24 pt)', 'सानो (24 pt)')}</option>
                    <option value={36}>{t('Medium (36 pt)', 'मध्यम (36 pt)')}</option>
                    <option value={54}>{t('Large (54 pt)', 'ठूलो (54 pt)')}</option>
                  </select>
                </label>
              </>
            )}

            {id === 'excel-to-pdf' && (
              <>
                <label>
                  {t('Orientation', 'दिशा')}
                  <select value={orientation} onChange={e => setOrientation(e.target.value as 'portrait' | 'landscape')}>
                    <option value="landscape">{t('Landscape (recommended)', 'तेर्सो (सिफारिस)')}</option>
                    <option value="portrait">{t('Portrait', 'ठाडो')}</option>
                  </select>
                </label>
                <label style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <input type="checkbox" checked={fitToWidth} onChange={e => setFitToWidth(e.target.checked)} />
                  {t('Fit all columns to page width', 'सबै स्तम्भ पृष्ठ चौडाइमा अटाउनुहोस्')}
                </label>
                <label style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <input type="checkbox" checked={pageBreakPerSheet} onChange={e => setPageBreakPerSheet(e.target.checked)} />
                  {t('Start each worksheet on a new page', 'हरेक पाना नयाँ पृष्ठमा सुरु गर्नुहोस्')}
                </label>
              </>
            )}
          </div>

          {id === 'excel-to-pdf' && worksheets.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <strong>{t('Select worksheets to export:', 'निर्यात गर्ने पाना छान्नुहोस्:')}</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
                {worksheets.map(ws => {
                  const checked = selectedWsIds.includes(ws.id);
                  return (
                    <label key={ws.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', border: '1px solid var(--line)', borderRadius: 999, background: 'var(--soft)', cursor: 'pointer', fontSize: 13 }}>
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedWsIds(prev => (checked ? prev.filter(x => x !== ws.id) : [...prev, ws.id]))
                        }
                      />
                      {ws.name} ({ws.rows.length}×{ws.rows[0]?.length ?? 1})
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Editable Table Preview for PDF to Excel */}
      {id === 'pdf-to-excel' && detectedSheets.length > 0 && activeSheet && (
        <section className="pdf-panel">
          <div className="v2-results-head">
            <div>
              <h2>
                <Table2 size={18} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                {t('Editable Table Preview', 'सम्पादन योग्य तालिका पूर्वावलोकन')}
              </h2>
              <p className="muted">
                {t('Edit any cell directly before exporting your XLSX file.', 'XLSX निर्यातअघि कुनै पनि कोठा सिधै सम्पादन गर्नुहोस्।')}
              </p>
            </div>
            <button type="button" className="v2-btn-secondary" onClick={() => addTableRow(activeSheetIdx)}>
              <Plus size={14} /> {t('Add row', 'पङ्क्ति थप्नुहोस्')}
            </button>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            {detectedSheets.map((s, idx) => (
              <div key={s.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 999, border: `1px solid ${idx === activeSheetIdx ? 'var(--tool-accent)' : 'var(--line)'}`, background: idx === activeSheetIdx ? 'var(--tool-tint)' : 'var(--soft)' }}>
                <input
                  type="checkbox"
                  checked={s.include}
                  onChange={() =>
                    setDetectedSheets(prev => prev.map((x, i) => (i === idx ? { ...x, include: !x.include } : x)))
                  }
                />
                <button
                  type="button"
                  style={{ border: 0, background: 'transparent', padding: '2px 4px', fontWeight: 700, fontSize: 12.5 }}
                  onClick={() => setActiveSheetIdx(idx)}
                >
                  {s.name} {s.uncertain ? '⚠' : ''}
                </button>
              </div>
            ))}
          </div>

          <div style={{ overflowX: 'auto', maxHeight: 400, border: '1px solid var(--line)', borderRadius: 10 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
              <tbody>
                {activeSheet.rows.slice(0, 120).map((row, ri) => (
                  <tr key={ri} style={{ background: ri === 0 ? 'var(--soft)' : 'transparent' }}>
                    <td style={{ padding: '4px 8px', color: 'var(--muted)', borderBottom: '1px solid var(--line)', borderRight: '1px solid var(--line)', textAlign: 'center', fontWeight: 700 }}>
                      {ri + 1}
                    </td>
                    {row.map((cell, ci) => (
                      <td key={ci} style={{ borderBottom: '1px solid var(--line)', borderRight: '1px solid var(--line)', padding: 0 }}>
                        <input
                          value={cell}
                          onChange={e => editCell(activeSheetIdx, ri, ci, e.target.value)}
                          style={{ width: '100%', minWidth: 96, border: 0, borderRadius: 0, padding: '6px 8px', background: 'transparent', color: 'var(--text)', fontWeight: ri === 0 ? 700 : 400 }}
                        />
                      </td>
                    ))}
                    <td style={{ borderBottom: '1px solid var(--line)', padding: '2px 4px' }}>
                      <button
                        type="button"
                        aria-label={t('Delete row', 'पङ्क्ति हटाउनुहोस्')}
                        style={{ border: 0, background: 'transparent', padding: 4 }}
                        onClick={() => removeTableRow(activeSheetIdx, ri)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Convert Button + Progress + Messages */}
      <section className="pdf-panel">
        <div className="pdf-actions">
          <button
            className="primary"
            disabled={busy || !file || (id === 'pdf-to-excel' && !detectedSheets.some(s => s.include)) || (id === 'excel-to-pdf' && !selectedWsIds.length)}
            onClick={() => void runConvert()}
          >
            {busy
              ? t('Processing locally…', 'प्रशोधन हुँदैछ…')
              : id === 'pdf-to-excel'
              ? t('Export XLSX locally', 'XLSX निर्यात गर्नुहोस्')
              : t('Convert locally', 'स्थानीय रूपान्तरण गर्नुहोस्')}
          </button>
        </div>

        {busy && progress && (
          <div role="status" style={{ marginTop: 12 }}>
            <p>{t(`Processed ${progress.done} of ${progress.total}…`, `${progress.total} मध्ये ${progress.done} प्रशोधित…`)}</p>
            <progress value={progress.done} max={progress.total || 1} />
          </div>
        )}

        {summary && (
          <p className="v2-copy-status" role="status" style={{ marginTop: 12 }}>
            <CheckCircle2 size={16} /> {summary}
          </p>
        )}

        {warnings.length > 0 && (
          <div className="v2-ocr-warning" style={{ marginTop: 12 }}>
            <AlertTriangle size={18} />
            <div>
              {warnings.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="v2-inline-error" style={{ marginTop: 12 }}>
            {error}
          </p>
        )}
      </section>

      {results.length > 0 && (
        <MultiOutputResults
          results={results}
          originalSize={file?.size ?? 0}
          zipBaseName={file?.name.replace(/\.(pdf|docx|xlsx)$/i, '') || id}
          onClear={clearOutputs}
        />
      )}
    </article>
  );
}
