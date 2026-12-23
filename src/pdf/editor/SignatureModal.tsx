import { useEffect, useRef, useState } from 'react';
import { X, Eraser, Check, Upload, PenTool, Type } from 'lucide-react';
import { useText } from '../../locale';

export default function SignatureModal({
  onClose,
  onInsert,
}: {
  onClose: () => void;
  onInsert: (dataUrl: string, mime: 'image/png' | 'image/jpeg', aspect: number) => void;
}) {
  const t = useText();
  const [tab, setTab] = useState<'draw' | 'type' | 'upload'>('draw');
  const [color, setColor] = useState('#0f172a');
  const [typedName, setTypedName] = useState('');
  const [hasStroke, setHasStroke] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function getPos(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function startDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawing.current = true;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setHasStroke(true);
  }

  function moveDraw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  function endDraw() {
    drawing.current = false;
  }

  function clearPad() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
  }

  function insertDrawn() {
    const canvas = canvasRef.current;
    if (!canvas || !hasStroke) return;
    onInsert(canvas.toDataURL('image/png'), 'image/png', canvas.width / canvas.height);
  }

  function insertTyped() {
    const text = typedName.trim();
    if (!text) return;
    const canvas = document.createElement('canvas');
    canvas.width = 560;
    canvas.height = 160;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = color;
    ctx.font = 'italic 64px "Georgia", "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2, canvas.width - 40);
    onInsert(canvas.toDataURL('image/png'), 'image/png', canvas.width / canvas.height);
  }

  function handleUpload(file?: File) {
    if (!file) return;
    const isPng = file.type === 'image/png';
    const isJpg = file.type === 'image/jpeg';
    if (!isPng && !isJpg) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const img = new Image();
      img.onload = () => {
        onInsert(dataUrl, isJpg ? 'image/jpeg' : 'image/png', img.naturalWidth / Math.max(1, img.naturalHeight));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="v2-modal-backdrop" role="dialog" aria-modal="true" aria-label={t('Add Signature', 'हस्ताक्षर थप्नुहोस्')} onClick={onClose}>
      <div className="v2-modal-box ed-sig-modal" onClick={e => e.stopPropagation()}>
        <div className="v2-modal-head">
          <strong>{t('Add Signature', 'हस्ताक्षर थप्नुहोस्')}</strong>
          <button type="button" className="v2-btn-secondary" onClick={onClose} aria-label={t('Close', 'बन्द गर्नुहोस्')}>
            <X size={16} />
          </button>
        </div>

        <div className="ed-sig-tabs">
          <button type="button" aria-pressed={tab === 'draw'} onClick={() => setTab('draw')}>
            <PenTool size={15} /> {t('Draw', 'कोर्नुहोस्')}
          </button>
          <button type="button" aria-pressed={tab === 'type'} onClick={() => setTab('type')}>
            <Type size={15} /> {t('Type', 'टाइप गर्नुहोस्')}
          </button>
          <button type="button" aria-pressed={tab === 'upload'} onClick={() => setTab('upload')}>
            <Upload size={15} /> {t('Upload', 'अपलोड')}
          </button>
        </div>

        <div className="ed-sig-body">
          {tab !== 'upload' && (
            <div className="ed-sig-colors">
              <span>{t('Ink color:', 'मसी रङ:')}</span>
              {['#0f172a', '#1d4ed8', '#dc2626', '#047857'].map(c => (
                <button
                  key={c}
                  type="button"
                  className={`ed-color-dot${color === c ? ' is-active' : ''}`}
                  style={{ background: c }}
                  aria-label={c}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          )}

          {tab === 'draw' && (
            <>
              <canvas
                ref={canvasRef}
                width={520}
                height={180}
                className="ed-sig-canvas"
                onPointerDown={startDraw}
                onPointerMove={moveDraw}
                onPointerUp={endDraw}
                onPointerLeave={endDraw}
              />
              <div className="ed-sig-actions">
                <button type="button" className="v2-btn-secondary" onClick={clearPad}>
                  <Eraser size={15} /> {t('Clear', 'सफा गर्नुहोस्')}
                </button>
                <button type="button" className="primary v2-btn-dl" disabled={!hasStroke} onClick={insertDrawn}>
                  <Check size={15} /> {t('Insert Signature', 'हस्ताक्षर राख्नुहोस्')}
                </button>
              </div>
            </>
          )}

          {tab === 'type' && (
            <>
              <input
                type="text"
                className="ed-sig-input"
                placeholder={t('Type your name…', 'आफ्नो नाम टाइप गर्नुहोस्…')}
                value={typedName}
                onChange={e => setTypedName(e.target.value)}
                maxLength={60}
              />
              <div className="ed-sig-preview" style={{ color }}>
                {typedName.trim() || t('Signature Preview', 'हस्ताक्षर पूर्वावलोकन')}
              </div>
              <div className="ed-sig-actions">
                <button type="button" className="primary v2-btn-dl" disabled={!typedName.trim()} onClick={insertTyped}>
                  <Check size={15} /> {t('Insert Signature', 'हस्ताक्षर राख्नुहोस्')}
                </button>
              </div>
            </>
          )}

          {tab === 'upload' && (
            <label className="ed-sig-upload">
              <Upload size={26} />
              <span>{t('Choose a PNG or JPEG signature image', 'PNG वा JPEG हस्ताक्षर तस्बिर छान्नुहोस्')}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                onChange={e => {
                  handleUpload(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
