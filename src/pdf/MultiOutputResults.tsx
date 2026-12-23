import { useEffect, useState } from 'react';
import {
  CheckSquare,
  Square,
  Download,
  FolderArchive,
  Eye,
  X,
  FileText,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { useText } from '../locale';

export type ResultFile = {
  id: string;
  url: string;
  name: string;
  size: number;
  type: string;
  unchanged?: boolean;
  width?: number;
  height?: number;
  blob: Blob;
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}

function triggerDownload(url: string, filename: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function MultiOutputResults({
  results,
  originalSize,
  zipBaseName = 'vivatools-outputs',
  onClear,
}: {
  results: ResultFile[];
  originalSize: number;
  zipBaseName?: string;
  onClear: () => void;
}) {
  const t = useText();
  const [selectedIds, setSelectedIds] = useState<string[]>(() => results.map(r => r.id));
  const [previewItem, setPreviewItem] = useState<ResultFile | null>(null);
  const [zipBusy, setZipBusy] = useState(false);
  const [zipProgress, setZipProgress] = useState<number>(0);
  const [zipError, setZipError] = useState('');

  // Reset selection to ALL selected whenever a new batch of results arrives
  useEffect(() => {
    setSelectedIds(results.map(r => r.id));
    setPreviewItem(null);
    setZipError('');
    setZipProgress(0);
  }, [results]);

  // Close modal with Escape key
  useEffect(() => {
    if (!previewItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewItem]);

  if (!results.length) return null;

  const isMulti = results.length > 1;
  const selectedFiles = results.filter(r => selectedIds.includes(r.id));
  const selectedSize = selectedFiles.reduce((n, r) => n + r.size, 0);
  const totalOutputSize = results.reduce((n, r) => n + r.size, 0);
  const allSelected = selectedFiles.length === results.length;

  function toggleOne(id: string) {
    setSelectedIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  }

  function selectAll() {
    setSelectedIds(results.map(r => r.id));
  }

  function deselectAll() {
    setSelectedIds([]);
  }

  async function downloadZip(items: ResultFile[], suffix: string) {
    if (!items.length || zipBusy) return;
    setZipBusy(true);
    setZipError('');
    setZipProgress(0);
    let zipUrl = '';
    try {
      const { default: JSZip } = await import('jszip');
      const archive = new JSZip();

      // Deduplicate filenames safely without altering bytes
      const usedNames = new Map<string, number>();
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        const count = usedNames.get(item.name) ?? 0;
        usedNames.set(item.name, count + 1);
        let entryName = item.name;
        if (count > 0) {
          const dot = item.name.lastIndexOf('.');
          entryName =
            dot > 0
              ? `${item.name.slice(0, dot)}-${count + 1}${item.name.slice(dot)}`
              : `${item.name}-${count + 1}`;
        }
        const buffer = await item.blob.arrayBuffer();
        archive.file(entryName, buffer);
        setZipProgress(Math.round(((i + 1) / items.length) * 50));
      }

      // STORE preserves original output quality/bytes with zero recompression
      const zipBlob = await archive.generateAsync(
        { type: 'blob', compression: 'STORE', streamFiles: true },
        meta => {
          setZipProgress(50 + Math.round((meta.percent / 100) * 50));
        }
      );

      zipUrl = URL.createObjectURL(zipBlob);
      triggerDownload(zipUrl, `${zipBaseName}-${suffix}.zip`);
      // Revoke after browser initiates download
      window.setTimeout(() => {
        if (zipUrl) URL.revokeObjectURL(zipUrl);
      }, 2500);
    } catch {
      if (zipUrl) URL.revokeObjectURL(zipUrl);
      setZipError(
        t(
          'Could not create the ZIP archive. Try downloading files individually.',
          'ZIP फाइल बनाउन सकिएन। कृपया फाइल छुट्टाछुट्टै डाउनलोड गर्नुहोस्।'
        )
      );
    } finally {
      setZipBusy(false);
    }
  }

  return (
    <section className="pdf-panel v2-results-panel" aria-label={t('Results', 'नतिजा')}>
      <div className="v2-results-head">
        <div>
          <h2>{t('Ready to download', 'डाउनलोडका लागि तयार')}</h2>
          <p className="muted" role="status">
            {t('Original total', 'मूल जम्मा')}: <strong>{formatSize(originalSize)}</strong> ·{' '}
            {t('Output total', 'नतिजा जम्मा')}: <strong>{formatSize(totalOutputSize)}</strong>
          </p>
        </div>
        <button type="button" className="v2-btn-ghost" onClick={onClear} disabled={zipBusy}>
          <Trash2 size={15} />
          {t('Clear results', 'नतिजा हटाउनुहोस्')}
        </button>
      </div>

      {results.some(r => r.unchanged) && (
        <p className="notice">
          {t(
            'No size reduction was achieved. Download returns the unchanged original file.',
            'आकार घटेन। डाउनलोडमा अपरिवर्तित मूल फाइल पाइन्छ।'
          )}
        </p>
      )}

      {isMulti && (
        <div className="v2-bulk-toolbar">
          <div className="v2-bulk-left">
            <button
              type="button"
              className="v2-btn-secondary"
              disabled={zipBusy || allSelected}
              onClick={selectAll}
            >
              <CheckSquare size={15} />
              {t('Select all', 'सबै छान्नुहोस्')}
            </button>
            <button
              type="button"
              className="v2-btn-secondary"
              disabled={zipBusy || selectedFiles.length === 0}
              onClick={deselectAll}
            >
              <Square size={15} />
              {t('Deselect all', 'सबै हटाउनुहोस्')}
            </button>
            <span className="v2-selection-summary" role="status">
              <strong>{selectedFiles.length}</strong> / {results.length}{' '}
              {t('selected', 'छानिएको')} · {formatSize(selectedSize)}
            </span>
          </div>
          <div className="v2-bulk-right">
            <button
              type="button"
              className="primary v2-btn-zip"
              disabled={zipBusy || selectedFiles.length === 0}
              onClick={() => void downloadZip(selectedFiles, 'selected')}
            >
              <FolderArchive size={16} />
              {t('Download Selected ZIP', 'छानिएका ZIP डाउनलोड')}
            </button>
            <button
              type="button"
              className="v2-btn-secondary"
              disabled={zipBusy}
              onClick={() => void downloadZip(results, 'all')}
            >
              <FolderArchive size={16} />
              {t('Download All ZIP', 'सबै ZIP डाउनलोड')}
            </button>
          </div>
        </div>
      )}

      {zipBusy && (
        <div className="v2-zip-progress" role="status">
          <div className="v2-zip-progress-row">
            <span>{t('Creating ZIP archive (original quality preserved)…', 'ZIP बन्दैछ (मूल गुणस्तर कायम)…')}</span>
            <strong>{zipProgress}%</strong>
          </div>
          <progress value={zipProgress} max={100} />
        </div>
      )}

      {zipError && (
        <p className="v2-inline-error" role="alert">
          <AlertCircle size={16} />
          {zipError}
        </p>
      )}

      <div className={`v2-output-grid${isMulti ? '' : ' is-single'}`}>
        {results.map(item => {
          const isImage = item.type.startsWith('image/');
          const isSelected = selectedIds.includes(item.id);
          return (
            <div
              key={item.id}
              className={`v2-output-card${isMulti && isSelected ? ' is-selected' : ''}`}
            >
              {isMulti && (
                <label className="v2-output-check" aria-label={`${t('Select', 'छान्नुहोस्')} ${item.name}`}>
                  <input
                    type="checkbox"
                    checked={isSelected}
                    disabled={zipBusy}
                    onChange={() => toggleOne(item.id)}
                  />
                </label>
              )}

              <div className="v2-output-preview">
                {isImage ? (
                  <button
                    type="button"
                    className="v2-thumb-btn"
                    onClick={() => setPreviewItem(item)}
                    aria-label={`${t('Preview', 'पूर्वावलोकन')} ${item.name}`}
                  >
                    <img src={item.url} alt={item.name} loading="lazy" />
                    <span className="v2-thumb-zoom">
                      <Eye size={16} />
                    </span>
                  </button>
                ) : (
                  <div className="v2-pdf-thumb">
                    <FileText size={34} />
                    <span>PDF</span>
                  </div>
                )}
              </div>

              <div className="v2-output-info">
                <strong title={item.name}>{item.name}</strong>
                <small>
                  {formatSize(item.size)}
                  {item.width && item.height ? ` · ${item.width} × ${item.height} px` : ''}
                </small>
              </div>

              <div className="v2-output-actions">
                {isImage && (
                  <button
                    type="button"
                    className="v2-btn-secondary"
                    onClick={() => setPreviewItem(item)}
                  >
                    <Eye size={15} />
                    {t('Preview', 'हेर्नुहोस्')}
                  </button>
                )}
                <button
                  type="button"
                  className={isMulti ? 'v2-btn-dl' : 'primary v2-btn-dl'}
                  onClick={() => triggerDownload(item.url, item.name)}
                >
                  <Download size={15} />
                  {t('Download', 'डाउनलोड')}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {previewItem && (
        <div
          className="v2-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.name}
          onClick={() => setPreviewItem(null)}
        >
          <div className="v2-modal-box" onClick={e => e.stopPropagation()}>
            <div className="v2-modal-head">
              <div>
                <strong>{previewItem.name}</strong>
                <small>
                  {formatSize(previewItem.size)}
                  {previewItem.width && previewItem.height
                    ? ` · ${previewItem.width} × ${previewItem.height} px`
                    : ''}
                </small>
              </div>
              <div className="v2-modal-actions">
                <button
                  type="button"
                  className="primary v2-btn-dl"
                  onClick={() => triggerDownload(previewItem.url, previewItem.name)}
                >
                  <Download size={15} />
                  {t('Download', 'डाउनलोड')}
                </button>
                <button
                  type="button"
                  className="v2-btn-secondary"
                  aria-label={t('Close preview', 'पूर्वावलोकन बन्द गर्नुहोस्')}
                  onClick={() => setPreviewItem(null)}
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="v2-modal-img-wrap">
              <img src={previewItem.url} alt={previewItem.name} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
