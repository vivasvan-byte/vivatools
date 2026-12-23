import { PDFDocument, StandardFonts, type PDFFont, type RGB } from 'pdf-lib';

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
    // Strip illegal XML 1.0 control chars
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
}

export function colIndexToLetter(index: number): string {
  let n = index;
  let s = '';
  while (n >= 0) {
    s = String.fromCharCode((n % 26) + 65) + s;
    n = Math.floor(n / 26) - 1;
  }
  return s;
}

export function colLetterToIndex(ref: string): number {
  const letters = ref.replace(/[0-9$]/g, '').toUpperCase();
  let idx = 0;
  for (let i = 0; i < letters.length; i++) {
    idx = idx * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, idx - 1);
}

export function hasDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

export function hasNonAscii(text: string): boolean {
  return /[^\x20-\x7E]/.test(text);
}

export function parseNumericCell(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Match standard numbers with optional commas and leading minus/plus
  if (!/^[+-]?\d{1,3}(?:,\d{3})*(?:\.\d+)?$/.test(trimmed) && !/^[+-]?\d+(?:\.\d+)?$/.test(trimmed)) {
    return null;
  }
  const n = Number(trimmed.replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
}

export type ConvFonts = {
  regular: PDFFont;
  bold: PDFFont;
  italic: PDFFont;
  unicodeLatin?: PDFFont;
  unicodeDeva?: PDFFont;
};

async function fetchFont(path: string): Promise<Uint8Array> {
  const res = await fetch(path);
  if (!res.ok) throw Error(`Missing local font: ${path}`);
  return new Uint8Array(await res.arrayBuffer());
}

export async function loadConvFonts(
  doc: PDFDocument,
  needLatinUnicode: boolean,
  needDeva: boolean
): Promise<ConvFonts> {
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const italic = await doc.embedFont(StandardFonts.HelveticaOblique);

  let unicodeLatin: PDFFont | undefined;
  let unicodeDeva: PDFFont | undefined;

  if (needLatinUnicode || needDeva) {
    const fontkitMod = await import('@pdf-lib/fontkit');
    await import('regenerator-runtime/runtime');
    const fontkit = (fontkitMod as { default?: unknown }).default ?? fontkitMod;
    doc.registerFontkit(fontkit as Parameters<PDFDocument['registerFontkit']>[0]);
  }
  if (needLatinUnicode) {
    unicodeLatin = await doc.embedFont(await fetchFont('/office-fonts/NotoSans-Regular.ttf'), { subset: true });
  }
  if (needDeva) {
    unicodeDeva = await doc.embedFont(await fetchFont('/office-fonts/NotoSansDevanagari-Regular.ttf'), { subset: true });
  }

  return { regular, bold, italic, unicodeLatin, unicodeDeva };
}

export function pickConvFont(
  fonts: ConvFonts,
  text: string,
  bold = false,
  italic = false
): PDFFont {
  if (hasDevanagari(text) && fonts.unicodeDeva) return fonts.unicodeDeva;
  if (hasNonAscii(text) && fonts.unicodeLatin) return fonts.unicodeLatin;
  if (bold) return fonts.bold;
  if (italic) return fonts.italic;
  return fonts.regular;
}

export function wrapTextLines(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return [''];
  const lines: string[] = [];
  let current = '';

  const widthOf = (s: string) => {
    try {
      return font.widthOfTextAtSize(s, fontSize);
    } catch {
      return s.length * fontSize * 0.55;
    }
  };

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (widthOf(candidate) <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function safeDrawText(
  page: ReturnType<PDFDocument['addPage']>,
  text: string,
  x: number,
  y: number,
  size: number,
  font: PDFFont,
  fallbackFont: PDFFont,
  color: RGB
) {
  try {
    page.drawText(text, { x, y, size, font, color });
  } catch {
    page.drawText(text.replace(/[^\x20-\x7E]/g, '?'), { x, y, size, font: fallbackFont, color });
  }
}

export const PAGE_SIZES: Record<'a4' | 'letter', [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

const MAX_ZIP_ENTRIES = 500;
const MAX_ZIP_UNCOMPRESSED_BYTES = 100 * 1024 * 1024;

/**
 * Safely loads an OOXML (.docx/.xlsx) ZIP archive with entry-count,
 * uncompressed-size (ZIP-bomb), and path-traversal guards.
 */
export async function safeLoadOoxmlZip(bytes: Uint8Array, errorCode: string) {
  const { default: JSZip } = await import('jszip');
  let zip;
  try {
    zip = await JSZip.loadAsync(bytes);
  } catch {
    throw Error(errorCode);
  }
  const names = Object.keys(zip.files);
  if (names.length > MAX_ZIP_ENTRIES) throw Error(errorCode);

  let totalUncompressed = 0;
  for (const name of names) {
    if (name.includes('..') || name.startsWith('/') || name.includes('\\')) {
      throw Error(errorCode);
    }
    const entry = zip.files[name] as { _data?: { uncompressedSize?: number } };
    const size = entry._data?.uncompressedSize;
    if (typeof size === 'number' && Number.isFinite(size)) {
      totalUncompressed += size;
      if (totalUncompressed > MAX_ZIP_UNCOMPRESSED_BYTES) throw Error(errorCode);
    }
  }
  return zip;
}
