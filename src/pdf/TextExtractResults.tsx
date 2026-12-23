import { useEffect, useRef, useState } from 'react';
import {
  Copy,
  Check,
  Download,
  AlertTriangle,
  AlignLeft,
  Columns2,
  ZoomIn,
  ZoomOut,
  Trash2,
} from 'lucide-react';
import { useText } from '../locale';
import { formatCombinedText, type ExtractedPage } from './textExtract';

export default function TextExtractResults({
  pages,
  fileName,
  onClear,
}: {
  pages: ExtractedPage[];
  fileName?: string;
  onClear: () => void;
}) {
  const t = useText();
  const [mode, setMode] = useState<'plain' | 'layout'>('plain');
  const [fontSize, setFontSize] = useState(14);
  const [status, setStatus] = useState('');
  const [copiedId, setCopiedId] = useState<string>('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const statusTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (statusTimer.current) window.clearTimeout(statusTimer.current);
    };
  }, []);

  if (!pages.length) return null;

  const totalChars = pages.reduce((n, p) => n + p.charCount, 0);
  const scannedCount = pages.filter(p => p.likelyScanned).length;
  const allEmpty = totalChars === 0;
  const combinedText = formatCombinedText(pages, mode);

  function flash(msg: string, id = '') {
    setStatus(msg);
    setCopiedId(id);
    if (statusTimer.current) window.clearTimeout(statusTimer.current);
    statusTimer.current = window.setTimeout(() => {
      setStatus('');
      setCopiedId('');
    }, 2600);
  }

  async function copyText(text: string, label: string, id: string) {
    if (!text.trim()) {
      flash(t('Nothing to copy.', 'प्रतिलिपि गर्न पाठ छैन।'));
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      flash(label, id);
    } catch {
      flash(
        t(
          'Clipboard unavailable. Select the text manually and press Ctrl+C.',
          'क्लिपबोर्ड उपलब्ध छैन। पाठ छानेर Ctrl+C थिच्नुहोस्।'
        )
      );
    }
  }

  async function copySelected() {
    const sel = window.getSelection();
    const selectedText = sel?.toString() ?? '';
    if (!selectedText.trim()) {
      flash(
        t(
          'Select some text in the preview first, then click Copy Selected.',
          'पहिले पूर्वावलोकनमा पाठ छान्नुहोस्, अनि छानिएको प्रतिलिपि थिच्नुहोस्।'
        )
      );
      return;
    }
    await copyText(
      selectedText,
      t('Selected text copied to clipboard.', 'छानिएको पाठ प्रतिलिपि भयो।'),
      'selected'
    );
  }

  function downloadTxt() {
    const blob = new Blob([combinedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const base = (fileName ?? 'extracted-text').replace(/\.pdf$/i, '');
    link.href = url;
    link.download = `${base}-text.txt`;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 2500);
  }

  return (
    <section className="pdf-panel v2-text-results" aria-label={t('Extracted text', 'निकालिएको पाठ')}>
      <div className="v2-results-head">
        <div>
          <h2>{t('Extracted Text Preview', 'निकालिएको पाठ पूर्वावलोकन')}</h2>
          <p className="muted">
            {pages.length} {t('pages', 'पृष्ठ')} · {totalChars.toLocaleString()}{' '}
            {t('characters extracted', 'अक्षर निकालियो')}
          </p>
        </div>
        <button type="button" className="v2-btn-ghost" onClick={onClear}>
          <Trash2 size={15} />
          {t('Clear', 'हटाउनुहोस्')}
        </button>
      </div>

      {(allEmpty || scannedCount > 0) && (
        <div className="v2-ocr-warning" role="alert">
          <AlertTriangle size={18} />
          <div>
            <strong>
              {allEmpty
                ? t('No selectable text found (likely a scanned PDF).', 'कुनै चयनयोग्य पाठ भेटिएन (स्क्यान PDF हुन सक्छ)।')
                : t(
                    `${scannedCount} of ${pages.length} page(s) contain little or no text.`,
                    `${pages.length} मध्ये ${scannedCount} पृष्ठमा पाठ निकै कम वा छैन।`
                  )}
            </strong>
            <p>
              {t(
                'Image-only/scanned PDFs require OCR (Optical Character Recognition), which is not bundled in this browser-local extractor. No missing text has been fabricated.',
                'तस्बिरमात्र भएका स्क्यान PDF बाट पाठ निकाल्न OCR आवश्यक हुन्छ, जुन यस स्थानीय उपकरणमा समावेश छैन। छुटेको पाठ अनुमान गरेर थपिँदैन।'
              )}
            </p>
          </div>
        </div>
      )}

      <div className="v2-text-toolbar">
        <div className="v2-text-toolbar-group">
          <button
            type="button"
            className="primary v2-btn-dl"
            disabled={allEmpty}
            onClick={() =>
              void copyText(
                combinedText,
                t('All extracted text copied!', 'सबै पाठ प्रतिलिपि भयो!'),
                'all'
              )
            }
          >
            {copiedId === 'all' ? <Check size={15} /> : <Copy size={15} />}
            {t('Copy All', 'सबै प्रतिलिपि')}
          </button>
          <button
            type="button"
            className="v2-btn-secondary"
            disabled={allEmpty}
            onClick={() => void copySelected()}
          >
            {copiedId === 'selected' ? <Check size={15} /> : <Copy size={15} />}
            {t('Copy Selected', 'छानिएको प्रतिलिपि')}
          </button>
          <button
            type="button"
            className="v2-btn-secondary"
            disabled={allEmpty}
            onClick={downloadTxt}
          >
            <Download size={15} />
            {t('Download TXT', 'TXT डाउनलोड')}
          </button>
        </div>

        <div className="v2-text-toolbar-group">
          <div className="v2-mode-toggle" role="group" aria-label={t('Preview mode', 'पूर्वावलोकन मोड')}>
            <button
              type="button"
              aria-pressed={mode === 'plain'}
              onClick={() => setMode('plain')}
            >
              <AlignLeft size={14} />
              {t('Plain', 'साधारण')}
            </button>
            <button
              type="button"
              aria-pressed={mode === 'layout'}
              onClick={() => setMode('layout')}
            >
              <Columns2 size={14} />
              {t('Layout', 'लेआउट')}
            </button>
          </div>

          <div className="v2-font-controls" aria-label={t('Text size', 'पाठ आकार')}>
            <button
              type="button"
              aria-label={t('Decrease text size', 'पाठ सानो बनाउनुहोस्')}
              onClick={() => setFontSize(s => Math.max(11, s - 1))}
            >
              <ZoomOut size={14} />
            </button>
            <span>{fontSize}px</span>
            <button
              type="button"
              aria-label={t('Increase text size', 'पाठ ठूलो बनाउनुहोस्')}
              onClick={() => setFontSize(s => Math.min(22, s + 1))}
            >
              <ZoomIn size={14} />
            </button>
          </div>
        </div>
      </div>

      {status && (
        <p className="v2-copy-status" role="status">
          <Check size={15} />
          {status}
        </p>
      )}

      <p className="v2-extract-note">
        {t(
          'Complex multi-column layouts, tables, or custom font encodings may affect reading order or spacing. Layout mode approximates horizontal column gaps from PDF coordinates.',
          'जटिल स्तम्भ, तालिका वा विशेष फन्ट एन्कोडिङले पाठको क्रम र खाली ठाउँ फरक पार्न सक्छ। लेआउट मोडले PDF स्थानबाट अनुमानित दूरी देखाउँछ।'
        )}
      </p>

      <div className="v2-text-pages" ref={containerRef}>
        {pages.map(page => {
          const text = mode === 'layout' ? page.layout : page.plain;
          return (
            <article key={page.pageNumber} className="v2-text-page-card">
              <header className="v2-text-page-head">
                <span className="v2-page-pill">
                  {t('Page', 'पृष्ठ')} {page.pageNumber}
                </span>
                <span className="muted">
                  {page.charCount} {t('chars', 'अक्षर')}
                  {page.likelyScanned && ` · ${t('OCR needed', 'OCR आवश्यक')}`}
                </span>
                <button
                  type="button"
                  className="v2-btn-mini"
                  disabled={!text.trim()}
                  onClick={() =>
                    void copyText(
                      text,
                      t(`Page ${page.pageNumber} copied!`, `पृष्ठ ${page.pageNumber} प्रतिलिपि भयो!`),
                      `p-${page.pageNumber}`
                    )
                  }
                >
                  {copiedId === `p-${page.pageNumber}` ? <Check size={13} /> : <Copy size={13} />}
                  {t('Copy page', 'पृष्ठ प्रतिलिपि')}
                </button>
              </header>
              <pre
                className={`v2-text-pre${mode === 'layout' ? ' is-layout' : ''}`}
                style={{ fontSize: `${fontSize}px` }}
              >
                {text || t('[No selectable text on this page — OCR required]', '[यस पृष्ठमा चयनयोग्य पाठ छैन — OCR आवश्यक]')}
              </pre>
            </article>
          );
        })}
      </div>
    </section>
  );
}
