import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Upload,
  MousePointer2,
  Type,
  ImagePlus,
  PenTool,
  Highlighter,
  Square,
  Circle,
  Minus,
  MoveUpRight,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Download,
  Copy,
  Trash2,
  Maximize2,
  MoveHorizontal,
  Bold,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from 'lucide-react';
import { useText } from '../../locale';
import { ToolIllustration, toolThemeVars } from '../../ToolIcons';
import { openPdf, renderPage } from '../render';
import { MAX_BYTES, MAX_PAGES } from '../limits';
import MultiOutputResults, { type ResultFile } from '../MultiOutputResults';
import SignatureModal from './SignatureModal';
import { exportEditedPdf } from './exportPdf';
import { uid, type EditorElement, type EditorTool, type FontChoice, type PagesState, type Point, type TextAlign } from './types';
import './editor.css';

type PdfDocProxy = Awaited<ReturnType<typeof openPdf>['promise']>;

export default function PdfEditor() {
  const t = useText();
  const [fileName, setFileName] = useState('');
  const [originalBytes, setOriginalBytes] = useState<Uint8Array | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0); // 0-indexed
  const [thumbs, setThumbs] = useState<Record<number, string>>({});
  const [baseSize, setBaseSize] = useState<{ w: number; h: number }>({ w: 595, h: 842 });
  const [zoom, setZoom] = useState(1.1);
  const [tool, setTool] = useState<EditorTool>('select');

  // Independent per-page state + Undo/Redo history
  const [pagesState, setPagesState] = useState<PagesState>({});
  const [past, setPast] = useState<PagesState[]>([]);
  const [future, setFuture] = useState<PagesState[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Active interaction
  const [showSigModal, setShowSigModal] = useState(false);
  const [strokeColor, setStrokeColor] = useState('#1d4ed8');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<ResultFile[]>([]);

  const pdfRef = useRef<PdfDocProxy | null>(null);
  const loadingRef = useRef<ReturnType<typeof openPdf> | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const resultUrls = useRef<string[]>([]);

  // Live drawing / dragging refs
  const dragRef = useRef<{
    kind: 'move' | 'resize' | 'draw' | 'shape';
    elId: string;
    startX: number;
    startY: number;
    origEl: EditorElement;
    snapshot: PagesState;
  } | null>(null);

  const elements = pagesState[currentPage] ?? [];
  const selectedEl = elements.find(el => el.id === selectedId) ?? null;

  const commitState = useCallback(
    (next: PagesState, pushHistory = true) => {
      if (pushHistory) {
        setPast(prev => [...prev.slice(-29), pagesState]);
        setFuture([]);
      }
      setPagesState(next);
    },
    [pagesState]
  );

  const updateCurrentPage = useCallback(
    (updater: (els: EditorElement[]) => EditorElement[], pushHistory = true) => {
      const next: PagesState = {
        ...pagesState,
        [currentPage]: updater(pagesState[currentPage] ?? []),
      };
      commitState(next, pushHistory);
    },
    [pagesState, currentPage, commitState]
  );

  const undo = useCallback(() => {
    if (!past.length) return;
    const previous = past[past.length - 1];
    setPast(past.slice(0, -1));
    setFuture(f => [pagesState, ...f.slice(0, 29)]);
    setPagesState(previous);
    setSelectedId(null);
  }, [past, pagesState]);

  const redo = useCallback(() => {
    if (!future.length) return;
    const next = future[0];
    setFuture(future.slice(1));
    setPast(p => [...p.slice(-29), pagesState]);
    setPagesState(next);
    setSelectedId(null);
  }, [future, pagesState]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      void loadingRef.current?.destroy();
      resultUrls.current.forEach(URL.revokeObjectURL);
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        updateCurrentPage(list => list.filter(el => el.id !== selectedId));
        setSelectedId(null);
      } else if (e.key === 'Escape') {
        setSelectedId(null);
        setTool('select');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo, selectedId, updateCurrentPage]);

  async function loadPdfFile(file: File | undefined) {
    if (!file) return;
    setError('');
    setResults([]);
    resultUrls.current.forEach(URL.revokeObjectURL);
    resultUrls.current = [];

    if (file.size > MAX_BYTES) {
      setError(t('PDF exceeds the 40 MiB safety limit.', 'PDF ले ४० MiB सीमा नाघ्यो।'));
      return;
    }

    try {
      setBusy(true);
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (!new TextDecoder().decode(bytes.slice(0, 1024)).includes('%PDF-')) {
        throw Error('invalid');
      }

      void loadingRef.current?.destroy();
      const task = openPdf(bytes);
      loadingRef.current = task;
      const doc = await task.promise;
      if (doc.numPages < 1 || doc.numPages > MAX_PAGES) {
        await task.destroy();
        throw Error('pages');
      }

      pdfRef.current = doc;
      setOriginalBytes(bytes);
      setFileName(file.name);
      setNumPages(doc.numPages);
      setCurrentPage(0);
      setPagesState({});
      setPast([]);
      setFuture([]);
      setSelectedId(null);
      setThumbs({});
      setTool('select');

      // Generate lightweight sidebar thumbnails sequentially
      const thumbMap: Record<number, string> = {};
      for (let i = 0; i < Math.min(doc.numPages, 60); i++) {
        const c = document.createElement('canvas');
        try {
          const p = await doc.getPage(i + 1);
          const vp = p.getViewport({ scale: 1 });
          const sc = Math.min(120 / vp.width, 160 / vp.height);
          p.cleanup();
          const r = await renderPage(doc, i + 1, c, sc);
          await r.task.promise;
          thumbMap[i] = c.toDataURL('image/jpeg', 0.72);
          r.page.cleanup();
        } catch {
          // Skip failed thumbnail silently
        } finally {
          c.width = c.height = 0;
        }
        setThumbs({ ...thumbMap });
      }
    } catch (e) {
      const msg = String(e).toLowerCase();
      if (msg.includes('encrypt') || msg.includes('password')) {
        setError(t('Encrypted PDFs cannot be edited directly. Unlock the PDF first.', 'गुप्तीकरण गरिएको PDF सिधै सम्पादन गर्न सकिँदैन। पहिले अनलक गर्नुहोस्।'));
      } else {
        setError(t('Could not open this PDF. It may be invalid or damaged.', 'यो PDF खोल्न सकिएन। फाइल अमान्य वा बिग्रिएको हुन सक्छ।'));
      }
    } finally {
      setBusy(false);
    }
  }

  // Render active page onto central canvas at crisp DPR resolution
  useEffect(() => {
    const doc = pdfRef.current;
    const canvas = canvasRef.current;
    if (!doc || !canvas) return;
    let cancelled = false;
    let activeTask: Awaited<ReturnType<typeof renderPage>> | undefined;

    void (async () => {
      try {
        const page = await doc.getPage(currentPage + 1);
        const vp1 = page.getViewport({ scale: 1 });
        page.cleanup();
        if (cancelled) return;
        setBaseSize({ w: vp1.width, h: vp1.height });

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const renderScale = Math.min(zoom * dpr, 3.2);
        activeTask = await renderPage(doc, currentPage + 1, canvas, renderScale);
        if (cancelled) {
          activeTask.task.cancel();
          return;
        }
        await activeTask.task.promise;
      } catch {
        // Ignore cancelled render
      } finally {
        activeTask?.page.cleanup();
      }
    })();

    return () => {
      cancelled = true;
      activeTask?.task.cancel();
    };
  }, [originalBytes, currentPage, zoom]);

  const displayW = Math.round(baseSize.w * zoom);
  const displayH = Math.round(baseSize.h * zoom);

  function fitWidth() {
    const stage = stageRef.current;
    if (!stage || !baseSize.w) return;
    const avail = Math.max(240, stage.clientWidth - 48);
    setZoom(Math.max(0.4, Math.min(2.4, Number((avail / baseSize.w).toFixed(2)))));
  }

  function fitPage() {
    const stage = stageRef.current;
    if (!stage || !baseSize.w || !baseSize.h) return;
    const availW = Math.max(240, stage.clientWidth - 48);
    const availH = Math.max(300, stage.clientHeight - 48);
    setZoom(Math.max(0.35, Math.min(2.4, Number(Math.min(availW / baseSize.w, availH / baseSize.h).toFixed(2)))));
  }

  function normPos(e: React.PointerEvent<HTMLDivElement>): Point {
    const overlay = e.currentTarget;
    const rect = overlay.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width))),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height))),
    };
  }

  function handleOverlayPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.target !== e.currentTarget) return;
    const pt = normPos(e);

    if (tool === 'select') {
      setSelectedId(null);
      return;
    }

    if (tool === 'text') {
      const el: EditorElement = {
        id: uid('txt'),
        type: 'text',
        x: Math.max(0, Math.min(0.8, pt.x)),
        y: Math.max(0, Math.min(0.92, pt.y)),
        w: 0.28,
        h: 0.08,
        opacity: 1,
        color: strokeColor,
        text: t('New text', 'नयाँ पाठ'),
        fontSize: 18,
        fontFamily: 'sans',
        bold: false,
        align: 'left',
      };
      updateCurrentPage(list => [...list, el]);
      setSelectedId(el.id);
      setTool('select');
      return;
    }

    if (tool === 'pen' || tool === 'highlight') {
      const isHighlight = tool === 'highlight';
      const el: EditorElement = {
        id: uid('path'),
        type: 'path',
        x: pt.x,
        y: pt.y,
        w: 0,
        h: 0,
        opacity: isHighlight ? 0.35 : 1,
        color: isHighlight ? '#facc15' : strokeColor,
        strokeWidth: isHighlight ? 14 : 2.5,
        points: [pt],
        isHighlight,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
      const snapshot = pagesState;
      dragRef.current = { kind: 'draw', elId: el.id, startX: pt.x, startY: pt.y, origEl: el, snapshot };
      setPagesState({ ...pagesState, [currentPage]: [...elements, el] });
      setSelectedId(null);
      return;
    }

    if (tool === 'rect' || tool === 'circle' || tool === 'line' || tool === 'arrow') {
      const el: EditorElement = {
        id: uid(tool),
        type: tool,
        x: pt.x,
        y: pt.y,
        w: 0.005,
        h: 0.005,
        x2: pt.x,
        y2: pt.y,
        opacity: 1,
        color: strokeColor,
        fillColor: 'transparent',
        strokeWidth: 2.5,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
      const snapshot = pagesState;
      dragRef.current = { kind: 'shape', elId: el.id, startX: pt.x, startY: pt.y, origEl: el, snapshot };
      setPagesState({ ...pagesState, [currentPage]: [...elements, el] });
      setSelectedId(el.id);
    }
  }

  function handleOverlayPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const pt = normPos(e);

    if (drag.kind === 'draw') {
      setPagesState(prev => ({
        ...prev,
        [currentPage]: (prev[currentPage] ?? []).map(el =>
          el.id === drag.elId ? { ...el, points: [...(el.points ?? []), pt] } : el
        ),
      }));
      return;
    }

    if (drag.kind === 'shape') {
      const { type } = drag.origEl;
      setPagesState(prev => ({
        ...prev,
        [currentPage]: (prev[currentPage] ?? []).map(el => {
          if (el.id !== drag.elId) return el;
          if (type === 'line' || type === 'arrow') {
            return { ...el, x2: pt.x, y2: pt.y };
          }
          return {
            ...el,
            x: Math.min(drag.startX, pt.x),
            y: Math.min(drag.startY, pt.y),
            w: Math.max(0.01, Math.abs(pt.x - drag.startX)),
            h: Math.max(0.01, Math.abs(pt.y - drag.startY)),
          };
        }),
      }));
      return;
    }

    const dx = pt.x - drag.startX;
    const dy = pt.y - drag.startY;
    if (drag.kind === 'move') {
      setPagesState(prev => ({
        ...prev,
        [currentPage]: (prev[currentPage] ?? []).map(el => {
          if (el.id !== drag.elId) return el;
          if (el.type === 'line' || el.type === 'arrow') {
            return {
              ...el,
              x: Math.max(0, Math.min(1, drag.origEl.x + dx)),
              y: Math.max(0, Math.min(1, drag.origEl.y + dy)),
              x2: Math.max(0, Math.min(1, (drag.origEl.x2 ?? drag.origEl.x) + dx)),
              y2: Math.max(0, Math.min(1, (drag.origEl.y2 ?? drag.origEl.y) + dy)),
            };
          }
          return {
            ...el,
            x: Math.max(0, Math.min(1 - el.w, drag.origEl.x + dx)),
            y: Math.max(0, Math.min(1 - el.h, drag.origEl.y + dy)),
          };
        }),
      }));
    } else if (drag.kind === 'resize') {
      setPagesState(prev => ({
        ...prev,
        [currentPage]: (prev[currentPage] ?? []).map(el =>
          el.id === drag.elId
            ? {
                ...el,
                w: Math.max(0.03, Math.min(1 - el.x, drag.origEl.w + dx)),
                h: Math.max(0.025, Math.min(1 - el.y, drag.origEl.h + dy)),
              }
            : el
        ),
      }));
    }
  }

  function handleOverlayPointerUp() {
    const drag = dragRef.current;
    if (!drag) return;
    setPast(prev => [...prev.slice(-29), drag.snapshot]);
    setFuture([]);
    if (drag.kind === 'shape') setTool('select');
    dragRef.current = null;
  }

  function startElDrag(e: React.PointerEvent, el: EditorElement, kind: 'move' | 'resize') {
    e.stopPropagation();
    setSelectedId(el.id);
    const stage = (e.currentTarget.closest('.ed-overlay') as HTMLDivElement | null);
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    stage.setPointerCapture(e.pointerId);
    dragRef.current = {
      kind,
      elId: el.id,
      startX: (e.clientX - rect.left) / Math.max(1, rect.width),
      startY: (e.clientY - rect.top) / Math.max(1, rect.height),
      origEl: { ...el },
      snapshot: pagesState,
    };
  }

  function insertImageFile(file?: File) {
    if (!file) return;
    const isPng = file.type === 'image/png';
    const isJpg = file.type === 'image/jpeg';
    if (!isPng && !isJpg) {
      setError(t('Only PNG and JPEG images can be added.', 'PNG र JPEG तस्बिर मात्र थप्न सकिन्छ।'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const img = new Image();
      img.onload = () => {
        const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
        const w = 0.28;
        const h = Math.min(0.6, (w * baseSize.w) / (aspect * baseSize.h));
        const el: EditorElement = {
          id: uid('img'),
          type: 'image',
          x: 0.36,
          y: 0.2,
          w,
          h,
          rotation: 0,
          opacity: 1,
          color: '#000000',
          dataUrl,
          mime: isJpg ? 'image/jpeg' : 'image/png',
        };
        updateCurrentPage(list => [...list, el]);
        setSelectedId(el.id);
        setTool('select');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  function insertSignature(dataUrl: string, mime: 'image/png' | 'image/jpeg', aspect: number) {
    const w = 0.26;
    const h = Math.min(0.25, (w * baseSize.w) / (aspect * baseSize.h));
    const el: EditorElement = {
      id: uid('sig'),
      type: 'signature',
      x: 0.6,
      y: 0.72,
      w,
      h,
      rotation: 0,
      opacity: 1,
      color: '#000000',
      dataUrl,
      mime,
    };
    updateCurrentPage(list => [...list, el]);
    setSelectedId(el.id);
    setShowSigModal(false);
    setTool('select');
  }

  function patchSelected(patch: Partial<EditorElement>) {
    if (!selectedId) return;
    updateCurrentPage(list => list.map(el => (el.id === selectedId ? { ...el, ...patch } : el)), false);
  }

  function duplicateSelected() {
    if (!selectedEl) return;
    const copy: EditorElement = {
      ...selectedEl,
      id: uid(selectedEl.type),
      x: Math.min(0.9, selectedEl.x + 0.03),
      y: Math.min(0.9, selectedEl.y + 0.03),
      x2: selectedEl.x2 !== undefined ? Math.min(0.98, selectedEl.x2 + 0.03) : undefined,
      y2: selectedEl.y2 !== undefined ? Math.min(0.98, selectedEl.y2 + 0.03) : undefined,
    };
    updateCurrentPage(list => [...list, copy]);
    setSelectedId(copy.id);
  }

  async function handleExport() {
    if (!originalBytes) return;
    setBusy(true);
    setError('');
    try {
      const outBytes = await exportEditedPdf(originalBytes, pagesState);
      resultUrls.current.forEach(URL.revokeObjectURL);
      resultUrls.current = [];
      const blob = new Blob([outBytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      resultUrls.current.push(url);
      const base = fileName.replace(/\.pdf$/i, '') || 'document';
      setResults([
        {
          id: `edited-${Date.now()}`,
          url,
          name: `${base}-edited.pdf`,
          size: outBytes.length,
          type: 'application/pdf',
          blob,
        },
      ]);
    } catch {
      setError(
        t(
          'Export failed. Check that all images are valid PNG/JPEG and try again.',
          'निर्यात असफल भयो। तस्बिरहरू मान्य PNG/JPEG भएको जाँच गरी पुनः प्रयास गर्नुहोस्।'
        )
      );
    } finally {
      setBusy(false);
    }
  }

  const totalEdits = Object.values(pagesState).reduce((sum, list) => sum + list.length, 0);

  return (
    <article className="pdf-workspace v2-workspace wrap ed-page" style={toolThemeVars('pdf-edit')}>
      <Link className="back" to="/">
        <ArrowLeft size={17} />
        {t('All tools', 'सबै उपकरण')}
      </Link>

      <div className="pdf-title v2-workspace-banner">
        <ToolIllustration id="pdf-edit" size={68} />
        <div>
          <h1>{t('Edit PDF', 'PDF सम्पादन')}</h1>
          <p>
            {t(
              'Add text, images, signatures, shapes, highlights, and freehand drawings locally — without rasterizing your PDF.',
              'PDF लाई तस्बिर नबनाई पाठ, तस्बिर, हस्ताक्षर, आकार र चित्रण स्थानीय रूपमा थप्नुहोस्।'
            )}
          </p>
        </div>
      </div>

      <div className="notice">
        {t(
          'Overlay editor: original PDF pages, vectors, and embedded fonts are preserved untouched. Added text is selectable and supports English & Nepali Unicode. Note: overlays do not edit existing native text streams or perform cryptographic redaction.',
          'ओभरले सम्पादक: मूल PDF पृष्ठ, भेक्टर र फन्ट सुरक्षित रहन्छन्। थपिएको पाठ चयनयोग्य हुन्छ र अङ्ग्रेजी/नेपाली युनिकोड समर्थित छ। यसले पहिल्यै भएको मूल पाठ बदल्दैन वा सुरक्षित रिड्याक्सन गर्दैन।'
        )}
      </div>

      {!originalBytes ? (
        <section className="pdf-panel">
          <div
            className="dropzone"
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.preventDefault();
              void loadPdfFile(e.dataTransfer.files[0]);
            }}
          >
            <Upload size={32} />
            <p>{t('Drop a PDF file here to open in the visual editor', 'दृश्य सम्पादकमा खोल्न PDF फाइल यहाँ छोड्नुहोस्')}</p>
            <input
              type="file"
              accept="application/pdf,.pdf"
              disabled={busy}
              onChange={e => {
                void loadPdfFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>
          {error && <p role="alert" className="v2-inline-error">{error}</p>}
        </section>
      ) : (
        <section className="ed-shell">
          {/* Top Toolbar */}
          <div className="ed-toolbar">
            <div className="ed-tool-group">
              <button type="button" aria-pressed={tool === 'select'} title={t('Select & Move', 'छान्नुहोस्')} onClick={() => setTool('select')}>
                <MousePointer2 size={16} />
              </button>
              <button type="button" aria-pressed={tool === 'text'} title={t('Add Text', 'पाठ थप्नुहोस्')} onClick={() => setTool('text')}>
                <Type size={16} />
              </button>
              <button type="button" title={t('Add Image', 'तस्बिर थप्नुहोस्')} onClick={() => imageInputRef.current?.click()}>
                <ImagePlus size={16} />
              </button>
              <button type="button" title={t('Add Signature', 'हस्ताक्षर थप्नुहोस्')} onClick={() => setShowSigModal(true)}>
                <PenTool size={16} />
              </button>
              <button type="button" aria-pressed={tool === 'pen'} title={t('Freehand Pen', 'कलम')} onClick={() => setTool('pen')}>
                <PenTool size={16} style={{ color: '#2563eb' }} />
              </button>
              <button type="button" aria-pressed={tool === 'highlight'} title={t('Highlighter', 'हाइलाइटर')} onClick={() => setTool('highlight')}>
                <Highlighter size={16} />
              </button>
              <button type="button" aria-pressed={tool === 'rect'} title={t('Rectangle', 'आयत')} onClick={() => setTool('rect')}>
                <Square size={16} />
              </button>
              <button type="button" aria-pressed={tool === 'circle'} title={t('Circle', 'वृत्त')} onClick={() => setTool('circle')}>
                <Circle size={16} />
              </button>
              <button type="button" aria-pressed={tool === 'line'} title={t('Line', 'रेखा')} onClick={() => setTool('line')}>
                <Minus size={16} />
              </button>
              <button type="button" aria-pressed={tool === 'arrow'} title={t('Arrow', 'तीर')} onClick={() => setTool('arrow')}>
                <MoveUpRight size={16} />
              </button>
              <input
                type="color"
                className="ed-color-picker"
                aria-label={t('Drawing color', 'रङ छान्नुहोस्')}
                value={strokeColor}
                onChange={e => setStrokeColor(e.target.value)}
              />
            </div>

            <div className="ed-tool-group">
              <button type="button" disabled={!past.length} title={t('Undo (Ctrl+Z)', 'पूर्ववत्')} onClick={undo}>
                <Undo2 size={16} />
              </button>
              <button type="button" disabled={!future.length} title={t('Redo (Ctrl+Y)', 'पुनः गर्नुहोस्')} onClick={redo}>
                <Redo2 size={16} />
              </button>
              <button type="button" title={t('Zoom Out', 'सानो बनाउनुहोस्')} onClick={() => setZoom(z => Math.max(0.4, Number((z - 0.15).toFixed(2))))}>
                <ZoomOut size={16} />
              </button>
              <span className="ed-zoom-label">{Math.round(zoom * 100)}%</span>
              <button type="button" title={t('Zoom In', 'ठूलो बनाउनुहोस्')} onClick={() => setZoom(z => Math.min(2.4, Number((z + 0.15).toFixed(2))))}>
                <ZoomIn size={16} />
              </button>
              <button type="button" title={t('Fit Width', 'चौडाइ मिलाउनुहोस्')} onClick={fitWidth}>
                <MoveHorizontal size={16} />
              </button>
              <button type="button" title={t('Fit Page', 'पृष्ठ मिलाउनुहोस्')} onClick={fitPage}>
                <Maximize2 size={16} />
              </button>
            </div>

            <div className="ed-tool-group">
              <button type="button" disabled={currentPage <= 0} onClick={() => { setCurrentPage(p => p - 1); setSelectedId(null); }}>
                <ChevronLeft size={16} />
              </button>
              <span className="ed-page-label">{currentPage + 1} / {numPages}</span>
              <button type="button" disabled={currentPage >= numPages - 1} onClick={() => { setCurrentPage(p => p + 1); setSelectedId(null); }}>
                <ChevronRight size={16} />
              </button>
              <button type="button" className="primary v2-btn-dl" disabled={busy} onClick={() => void handleExport()}>
                <Download size={15} />
                {busy ? t('Exporting…', 'निर्यात हुँदैछ…') : t('Export PDF', 'PDF निर्यात')}
              </button>
            </div>

            <input
              ref={imageInputRef}
              type="file"
              hidden
              accept="image/png,image/jpeg,.png,.jpg,.jpeg"
              onChange={e => {
                insertImageFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>

          {error && <p role="alert" className="v2-inline-error">{error}</p>}

          {/* 3-Column Editor Workspace */}
          <div className="ed-body">
            {/* Left Sidebar: Thumbnails */}
            <aside className="ed-sidebar" aria-label={t('Page thumbnails', 'पृष्ठ पूर्वावलोकन')}>
              {Array.from({ length: numPages }, (_, i) => {
                const count = pagesState[i]?.length ?? 0;
                return (
                  <button
                    key={i}
                    type="button"
                    className={`ed-thumb${currentPage === i ? ' is-active' : ''}`}
                    onClick={() => { setCurrentPage(i); setSelectedId(null); }}
                  >
                    {thumbs[i] ? (
                      <img src={thumbs[i]} alt={`Page ${i + 1}`} />
                    ) : (
                      <div className="ed-thumb-placeholder">{i + 1}</div>
                    )}
                    <span>
                      {t('Page', 'पृष्ठ')} {i + 1}
                      {count > 0 && <b className="ed-edit-badge">{count}</b>}
                    </span>
                  </button>
                );
              })}
            </aside>

            {/* Central PDF Canvas + Overlay */}
            <div className="ed-stage" ref={stageRef}>
              <div className="ed-canvas-wrap" style={{ width: displayW, height: displayH }}>
                <canvas ref={canvasRef} style={{ width: displayW, height: displayH, display: 'block' }} />
                <div
                  className={`ed-overlay tool-${tool}`}
                  onPointerDown={handleOverlayPointerDown}
                  onPointerMove={handleOverlayPointerMove}
                  onPointerUp={handleOverlayPointerUp}
                >
                  {/* SVG layer for lines, arrows, freehand strokes */}
                  <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="ed-svg-layer">
                    {elements.map(el => {
                      if (el.type === 'path' && el.points && el.points.length > 1) {
                        const d = el.points
                          .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x * 100} ${p.y * 100}`)
                          .join(' ');
                        return (
                          <path
                            key={el.id}
                            d={d}
                            fill="none"
                            stroke={el.color}
                            strokeOpacity={el.isHighlight ? 0.35 : el.opacity}
                            strokeWidth={(el.strokeWidth ?? 2.5) * 0.25}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        );
                      }
                      if (el.type === 'line' || el.type === 'arrow') {
                        const x1 = el.x * 100;
                        const y1 = el.y * 100;
                        const x2 = (el.x2 ?? el.x) * 100;
                        const y2 = (el.y2 ?? el.y) * 100;
                        const ang = Math.atan2(y2 - y1, x2 - x1);
                        const hl = 2.6;
                        const w1x = x2 - hl * Math.cos(ang - Math.PI / 6);
                        const w1y = y2 - hl * Math.sin(ang - Math.PI / 6);
                        const w2x = x2 - hl * Math.cos(ang + Math.PI / 6);
                        const w2y = y2 - hl * Math.sin(ang + Math.PI / 6);
                        return (
                          <g key={el.id} opacity={el.opacity}>
                            <line
                              x1={x1}
                              y1={y1}
                              x2={x2}
                              y2={y2}
                              stroke={el.color}
                              strokeWidth={(el.strokeWidth ?? 2.5) * 0.22}
                              strokeLinecap="round"
                            />
                            {el.type === 'arrow' && (
                              <polyline
                                points={`${w1x},${w1y} ${x2},${y2} ${w2x},${w2y}`}
                                fill="none"
                                stroke={el.color}
                                strokeWidth={(el.strokeWidth ?? 2.5) * 0.22}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            )}
                          </g>
                        );
                      }
                      return null;
                    })}
                  </svg>

                  {/* Interactive DOM overlay for text, images, signatures, rects, circles */}
                  {elements.map(el => {
                    if (el.type === 'path' || el.type === 'line' || el.type === 'arrow') return null;
                    const isSelected = el.id === selectedId;
                    const style: React.CSSProperties = {
                      left: `${el.x * 100}%`,
                      top: `${el.y * 100}%`,
                      width: `${el.w * 100}%`,
                      height: `${el.h * 100}%`,
                      opacity: el.opacity,
                      transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
                    };

                    return (
                      <div
                        key={el.id}
                        className={`ed-el${isSelected ? ' is-selected' : ''}`}
                        style={style}
                        onPointerDown={e => startElDrag(e, el, 'move')}
                      >
                        {el.type === 'text' && (
                          <div
                            className="ed-el-text"
                            style={{
                              color: el.color,
                              fontSize: `${(el.fontSize ?? 18) * zoom}px`,
                              fontWeight: el.bold ? 700 : 400,
                              textAlign: el.align ?? 'left',
                              fontFamily:
                                el.fontFamily === 'serif'
                                  ? 'Georgia, serif'
                                  : el.fontFamily === 'mono'
                                  ? 'ui-monospace, monospace'
                                  : '"Noto Sans Devanagari Local", "Plus Jakarta Sans", sans-serif',
                            }}
                          >
                            {el.text}
                          </div>
                        )}
                        {(el.type === 'image' || el.type === 'signature') && el.dataUrl && (
                          <img src={el.dataUrl} alt="" className="ed-el-img" draggable={false} />
                        )}
                        {el.type === 'rect' && (
                          <div
                            className="ed-el-rect"
                            style={{
                              borderColor: el.color,
                              borderWidth: `${el.strokeWidth ?? 2.5}px`,
                              background: el.fillColor && el.fillColor !== 'transparent' ? el.fillColor : 'transparent',
                            }}
                          />
                        )}
                        {el.type === 'circle' && (
                          <div
                            className="ed-el-circle"
                            style={{
                              borderColor: el.color,
                              borderWidth: `${el.strokeWidth ?? 2.5}px`,
                              background: el.fillColor && el.fillColor !== 'transparent' ? el.fillColor : 'transparent',
                            }}
                          />
                        )}
                        {isSelected && (
                          <div
                            className="ed-resize-handle"
                            onPointerDown={e => startElDrag(e, el, 'resize')}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Contextual Properties Panel */}
            <aside className="ed-props" aria-label={t('Element properties', 'तत्व गुण')}>
              <h3>{t('Properties', 'गुणहरू')}</h3>
              {!selectedEl ? (
                <div className="ed-props-empty">
                  <p>{t('Select an element on the page to customize it, or pick a tool above to add text, images, signatures, or shapes.', 'सम्पादन गर्न पृष्ठको तत्व छान्नुहोस् वा माथिबाट उपकरण रोज्नुहोस्।')}</p>
                  <p className="muted">
                    {fileName} · {numPages} {t('pages', 'पृष्ठ')} · {totalEdits} {t('edits', 'सम्पादन')}
                  </p>
                  <button
                    type="button"
                    className="v2-btn-secondary"
                    onClick={() => {
                      setOriginalBytes(null);
                      setResults([]);
                    }}
                  >
                    <Upload size={14} /> {t('Open another PDF', 'अर्को PDF खोल्नुहोस्')}
                  </button>
                </div>
              ) : (
                <div className="ed-props-form">
                  {selectedEl.type === 'text' && (
                    <>
                      <label>
                        {t('Text', 'पाठ')}
                        <textarea
                          rows={3}
                          value={selectedEl.text ?? ''}
                          onChange={e => patchSelected({ text: e.target.value })}
                        />
                      </label>
                      <label>
                        {t('Font size', 'फन्ट आकार')} ({selectedEl.fontSize ?? 18} pt)
                        <input
                          type="range"
                          min={8}
                          max={72}
                          value={selectedEl.fontSize ?? 18}
                          onChange={e => patchSelected({ fontSize: Number(e.target.value) })}
                        />
                      </label>
                      <label>
                        {t('Font', 'फन्ट')}
                        <select
                          value={selectedEl.fontFamily ?? 'sans'}
                          onChange={e => patchSelected({ fontFamily: e.target.value as FontChoice })}
                        >
                          <option value="sans">Sans / Devanagari</option>
                          <option value="serif">Serif (Times)</option>
                          <option value="mono">Monospace (Courier)</option>
                        </select>
                      </label>
                      <div className="ed-props-row">
                        <button
                          type="button"
                          aria-pressed={Boolean(selectedEl.bold)}
                          onClick={() => patchSelected({ bold: !selectedEl.bold })}
                        >
                          <Bold size={15} />
                        </button>
                        {(['left', 'center', 'right'] as TextAlign[]).map(a => (
                          <button
                            key={a}
                            type="button"
                            aria-pressed={(selectedEl.align ?? 'left') === a}
                            onClick={() => patchSelected({ align: a })}
                          >
                            {a === 'left' ? <AlignLeft size={15} /> : a === 'center' ? <AlignCenter size={15} /> : <AlignRight size={15} />}
                          </button>
                        ))}
                      </div>
                    </>
                  )}

                  {selectedEl.type !== 'image' && selectedEl.type !== 'signature' && (
                    <label>
                      {t('Color', 'रङ')}
                      <input
                        type="color"
                        value={selectedEl.color}
                        onChange={e => patchSelected({ color: e.target.value })}
                      />
                    </label>
                  )}

                  {(selectedEl.type === 'rect' || selectedEl.type === 'circle') && (
                    <>
                      <label>
                        {t('Fill color', 'भर्ने रङ')}
                        <select
                          value={selectedEl.fillColor === 'transparent' || !selectedEl.fillColor ? 'transparent' : selectedEl.fillColor}
                          onChange={e => patchSelected({ fillColor: e.target.value })}
                        >
                          <option value="transparent">{t('Transparent', 'पारदर्शी')}</option>
                          <option value="#fef08a">{t('Yellow highlight', 'पहेंलो')}</option>
                          <option value="#bfdbfe">{t('Light blue', 'हल्का निलो')}</option>
                          <option value="#fecaca">{t('Light red', 'हल्का रातो')}</option>
                          <option value="#ffffff">{t('White cover', 'सेतो')}</option>
                        </select>
                      </label>
                      <label>
                        {t('Border width', 'किनारा मोटाइ')} ({selectedEl.strokeWidth ?? 2.5}px)
                        <input
                          type="range"
                          min={1}
                          max={10}
                          step={0.5}
                          value={selectedEl.strokeWidth ?? 2.5}
                          onChange={e => patchSelected({ strokeWidth: Number(e.target.value) })}
                        />
                      </label>
                    </>
                  )}

                  <label>
                    {t('Opacity', 'पारदर्शिता')} ({Math.round(selectedEl.opacity * 100)}%)
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={selectedEl.opacity}
                      onChange={e => patchSelected({ opacity: Number(e.target.value) })}
                    />
                  </label>

                  {(selectedEl.type === 'image' || selectedEl.type === 'signature' || selectedEl.type === 'rect') && (
                    <label>
                      {t('Rotation', 'घुमाइ')} ({selectedEl.rotation ?? 0}°)
                      <input
                        type="range"
                        min={-180}
                        max={180}
                        step={5}
                        value={selectedEl.rotation ?? 0}
                        onChange={e => patchSelected({ rotation: Number(e.target.value) })}
                      />
                    </label>
                  )}

                  <div className="ed-props-actions">
                    <button type="button" className="v2-btn-secondary" onClick={duplicateSelected}>
                      <Copy size={14} /> {t('Duplicate', 'प्रतिलिपि')}
                    </button>
                    <button
                      type="button"
                      className="v2-btn-ghost ed-del-btn"
                      onClick={() => {
                        updateCurrentPage(list => list.filter(el => el.id !== selectedEl.id));
                        setSelectedId(null);
                      }}
                    >
                      <Trash2 size={14} /> {t('Delete', 'हटाउनुहोस्')}
                    </button>
                  </div>
                </div>
              )}
            </aside>
          </div>
        </section>
      )}

      {results.length > 0 && (
        <MultiOutputResults
          results={results}
          originalSize={originalBytes?.length ?? 0}
          zipBaseName={fileName.replace(/\.pdf$/i, '') || 'edited'}
          onClear={() => {
            resultUrls.current.forEach(URL.revokeObjectURL);
            resultUrls.current = [];
            setResults([]);
          }}
        />
      )}

      {showSigModal && (
        <SignatureModal
          onClose={() => setShowSigModal(false)}
          onInsert={insertSignature}
        />
      )}
    </article>
  );
}
