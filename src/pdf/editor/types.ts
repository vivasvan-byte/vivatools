export type EditorTool =
  | 'select'
  | 'text'
  | 'image'
  | 'signature'
  | 'pen'
  | 'highlight'
  | 'rect'
  | 'circle'
  | 'line'
  | 'arrow';

export type TextAlign = 'left' | 'center' | 'right';
export type FontChoice = 'sans' | 'serif' | 'mono';

export type Point = { x: number; y: number }; // normalized 0..1 of visual page

export type EditorElement = {
  id: string;
  type: 'text' | 'image' | 'signature' | 'rect' | 'circle' | 'line' | 'arrow' | 'path';
  // Normalized 0..1 bounding box relative to displayed (rotation-adjusted) page size
  x: number;
  y: number;
  w: number;
  h: number;
  rotation?: number; // degrees clockwise
  opacity: number; // 0..1
  color: string; // hex #rrggbb
  fillColor?: string; // hex or 'transparent'
  strokeWidth?: number; // px at 72dpi PDF base scale
  // Text specific
  text?: string;
  fontSize?: number; // PDF points (approximate)
  fontFamily?: FontChoice;
  bold?: boolean;
  align?: TextAlign;
  // Image / signature specific
  dataUrl?: string;
  mime?: 'image/png' | 'image/jpeg';
  // Freehand / highlighter specific
  points?: Point[];
  isHighlight?: boolean;
  // Line / arrow endpoints (normalized 0..1)
  x2?: number;
  y2?: number;
};

export type PagesState = Record<number, EditorElement[]>;

export function uid(prefix = 'el'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function hasDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

export function hexToRgbNorm(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean.split('').map(c => c + c).join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (!Number.isFinite(num)) return { r: 0.08, g: 0.1, b: 0.15 };
  return {
    r: ((num >> 16) & 255) / 255,
    g: ((num >> 8) & 255) / 255,
    b: (num & 255) / 255,
  };
}
