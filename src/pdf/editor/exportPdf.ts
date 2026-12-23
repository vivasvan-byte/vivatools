import {
  PDFDocument,
  StandardFonts,
  LineCapStyle,
  degrees,
  rgb,
  type PDFFont,
  type PDFPage,
} from 'pdf-lib';
import { hasDevanagari, hexToRgbNorm, type EditorElement, type PagesState } from './types';

type EmbeddedFonts = {
  sans: PDFFont;
  sansBold: PDFFont;
  serif: PDFFont;
  serifBold: PDFFont;
  mono: PDFFont;
  monoBold: PDFFont;
  unicodeLatin?: PDFFont;
  unicodeDeva?: PDFFont;
};

async function fetchFontBytes(path: string): Promise<Uint8Array> {
  const res = await fetch(path);
  if (!res.ok) throw Error(`Failed to load local font: ${path}`);
  return new Uint8Array(await res.arrayBuffer());
}

/**
 * Maps a visual normalized point (nx, ny) where (0,0) is top-left of the displayed
 * (rotation-adjusted) page onto raw PDF page coordinates respecting CropBox & rotation.
 */
function visualToPdfPoint(
  page: PDFPage,
  nx: number,
  ny: number
): { x: number; y: number; visualW: number; visualH: number; rotation: number } {
  const box = page.getCropBox();
  const rotation = ((page.getRotation().angle % 360) + 360) % 360;
  const visualW = rotation % 180 ? box.height : box.width;
  const visualH = rotation % 180 ? box.width : box.height;

  const vx = nx * visualW;
  const vy = ny * visualH; // top-down

  let px = box.x + vx;
  let py = box.y + (box.height - vy);

  if (rotation === 90) {
    px = box.x + (box.width - vy);
    py = box.y + (box.height - vx);
  } else if (rotation === 180) {
    px = box.x + (box.width - vx);
    py = box.y + vy;
  } else if (rotation === 270) {
    px = box.x + vy;
    py = box.y + vx;
  }

  return { x: px, y: py, visualW, visualH, rotation };
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const comma = dataUrl.indexOf(',');
  const b64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function ensureUnicodeFonts(
  doc: PDFDocument,
  fonts: EmbeddedFonts,
  needsLatin: boolean,
  needsDeva: boolean
) {
  if (!needsLatin && !needsDeva) return;
  const fontkitMod = await import('@pdf-lib/fontkit');
  await import('regenerator-runtime/runtime');
  const fontkit = (fontkitMod as { default?: unknown }).default ?? fontkitMod;
  doc.registerFontkit(fontkit as Parameters<PDFDocument['registerFontkit']>[0]);

  if (needsLatin && !fonts.unicodeLatin) {
    const bytes = await fetchFontBytes('/office-fonts/NotoSans-Regular.ttf');
    fonts.unicodeLatin = await doc.embedFont(bytes, { subset: true });
  }
  if (needsDeva && !fonts.unicodeDeva) {
    const bytes = await fetchFontBytes('/office-fonts/NotoSansDevanagari-Regular.ttf');
    fonts.unicodeDeva = await doc.embedFont(bytes, { subset: true });
  }
}

function pickFont(fonts: EmbeddedFonts, el: EditorElement, lineText: string): PDFFont {
  if (hasDevanagari(lineText) && fonts.unicodeDeva) return fonts.unicodeDeva;
  if (/[^\x20-\x7e]/.test(lineText) && fonts.unicodeLatin) return fonts.unicodeLatin;
  if (el.fontFamily === 'serif') return el.bold ? fonts.serifBold : fonts.serif;
  if (el.fontFamily === 'mono') return el.bold ? fonts.monoBold : fonts.mono;
  return el.bold ? fonts.sansBold : fonts.sans;
}

/**
 * Exports the edited PDF WITHOUT rasterizing original pages.
 * Original vector text, fonts, embedded images, page dimensions, and rotation are preserved.
 */
export async function exportEditedPdf(
  originalBytes: Uint8Array,
  pagesState: PagesState,
  onProgress?: (done: number, total: number) => void
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(originalBytes, {
    updateMetadata: false,
    throwOnInvalidObject: true,
  });

  const allElements = Object.values(pagesState).flat();
  const textElements = allElements.filter(el => el.type === 'text' && (el.text ?? '').trim());
  const needsDeva = textElements.some(el => hasDevanagari(el.text ?? ''));
  const needsUnicodeLatin = textElements.some(el => /[^\x20-\x7e]/.test(el.text ?? '') && !hasDevanagari(el.text ?? ''));

  const fonts: EmbeddedFonts = {
    sans: await doc.embedFont(StandardFonts.Helvetica),
    sansBold: await doc.embedFont(StandardFonts.HelveticaBold),
    serif: await doc.embedFont(StandardFonts.TimesRoman),
    serifBold: await doc.embedFont(StandardFonts.TimesRomanBold),
    mono: await doc.embedFont(StandardFonts.Courier),
    monoBold: await doc.embedFont(StandardFonts.CourierBold),
  };

  await ensureUnicodeFonts(doc, fonts, needsUnicodeLatin, needsDeva);

  const pageIndices = Object.keys(pagesState)
    .map(Number)
    .filter(idx => Number.isInteger(idx) && idx >= 0 && idx < doc.getPageCount() && (pagesState[idx]?.length ?? 0) > 0);

  for (let p = 0; p < pageIndices.length; p++) {
    const pageIndex = pageIndices[p];
    const page = doc.getPage(pageIndex);
    const elements = pagesState[pageIndex] ?? [];

    for (const el of elements) {
      const c = hexToRgbNorm(el.color || '#0f172a');
      const color = rgb(c.r, c.g, c.b);
      const opacity = Math.max(0, Math.min(1, el.opacity ?? 1));
      const strokeW = Math.max(0.5, el.strokeWidth ?? 2);

      if (el.type === 'text' && (el.text ?? '').trim()) {
        const lines = (el.text ?? '').replace(/\r\n/g, '\n').split('\n');
        const fontSize = Math.max(6, Math.min(144, el.fontSize ?? 16));
        const lineHeight = fontSize * 1.25;
        const { visualW, visualH, rotation } = visualToPdfPoint(page, el.x, el.y);
        const boxW = Math.max(10, el.w * visualW);

        for (let li = 0; li < lines.length; li++) {
          const line = lines[li];
          if (!line) continue;
          const font = pickFont(fonts, el, line);
          let textWidth = 0;
          try {
            textWidth = font.widthOfTextAtSize(line, fontSize);
          } catch {
            // Skip glyph measurement failure gracefully
          }
          let offsetX = 0;
          if (el.align === 'center') offsetX = Math.max(0, (boxW - textWidth) / 2);
          else if (el.align === 'right') offsetX = Math.max(0, boxW - textWidth);

          const nx = el.x + offsetX / visualW;
          const ny = el.y + ((li + 0.85) * lineHeight) / visualH;
          const pt = visualToPdfPoint(page, nx, ny);

          try {
            page.drawText(line, {
              x: pt.x,
              y: pt.y,
              size: fontSize,
              font,
              color,
              opacity,
              rotate: degrees(rotation),
            });
          } catch {
            // Fallback to ASCII-safe draw if a font cannot encode a rare symbol
            const safeLine = line.replace(/[^\x20-\x7e]/g, '?');
            page.drawText(safeLine, {
              x: pt.x,
              y: pt.y,
              size: fontSize,
              font: fonts.sans,
              color,
              opacity,
              rotate: degrees(rotation),
            });
          }
        }
        continue;
      }

      if ((el.type === 'image' || el.type === 'signature') && el.dataUrl) {
        const bytes = dataUrlToBytes(el.dataUrl);
        const isJpg = el.mime === 'image/jpeg' || (bytes[0] === 0xff && bytes[1] === 0xd8);
        const embedded = isJpg ? await doc.embedJpg(bytes) : await doc.embedPng(bytes);
        const topLeft = visualToPdfPoint(page, el.x, el.y);
        const drawW = Math.max(2, el.w * topLeft.visualW);
        const drawH = Math.max(2, el.h * topLeft.visualH);
        const bottomLeft = visualToPdfPoint(page, el.x, el.y + el.h);

        page.drawImage(embedded, {
          x: bottomLeft.x,
          y: bottomLeft.y,
          width: drawW,
          height: drawH,
          opacity,
          rotate: degrees(topLeft.rotation + (el.rotation ?? 0)),
        });
        continue;
      }

      if (el.type === 'rect') {
        const bl = visualToPdfPoint(page, el.x, el.y + el.h);
        const drawW = Math.max(1, el.w * bl.visualW);
        const drawH = Math.max(1, el.h * bl.visualH);
        const hasFill = Boolean(el.fillColor && el.fillColor !== 'transparent');
        const fill = hasFill ? hexToRgbNorm(el.fillColor!) : undefined;
        page.drawRectangle({
          x: bl.x,
          y: bl.y,
          width: drawW,
          height: drawH,
          borderColor: color,
          borderWidth: strokeW,
          borderOpacity: opacity,
          color: fill ? rgb(fill.r, fill.g, fill.b) : undefined,
          opacity: hasFill ? opacity * 0.45 : undefined,
          rotate: degrees(bl.rotation + (el.rotation ?? 0)),
        });
        continue;
      }

      if (el.type === 'circle') {
        const center = visualToPdfPoint(page, el.x + el.w / 2, el.y + el.h / 2);
        const rx = Math.max(1, (el.w * center.visualW) / 2);
        const ry = Math.max(1, (el.h * center.visualH) / 2);
        const hasFill = Boolean(el.fillColor && el.fillColor !== 'transparent');
        const fill = hasFill ? hexToRgbNorm(el.fillColor!) : undefined;
        page.drawEllipse({
          x: center.x,
          y: center.y,
          xScale: rx,
          yScale: ry,
          borderColor: color,
          borderWidth: strokeW,
          borderOpacity: opacity,
          color: fill ? rgb(fill.r, fill.g, fill.b) : undefined,
          opacity: hasFill ? opacity * 0.45 : undefined,
        });
        continue;
      }

      if (el.type === 'line' || el.type === 'arrow') {
        const p1 = visualToPdfPoint(page, el.x, el.y);
        const p2 = visualToPdfPoint(page, el.x2 ?? el.x + el.w, el.y2 ?? el.y + el.h);
        page.drawLine({
          start: { x: p1.x, y: p1.y },
          end: { x: p2.x, y: p2.y },
          thickness: strokeW,
          color,
          opacity,
          lineCap: LineCapStyle.Round,
        });
        if (el.type === 'arrow') {
          const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
          const headLen = Math.max(8, strokeW * 4);
          const wing1 = {
            x: p2.x - headLen * Math.cos(angle - Math.PI / 6),
            y: p2.y - headLen * Math.sin(angle - Math.PI / 6),
          };
          const wing2 = {
            x: p2.x - headLen * Math.cos(angle + Math.PI / 6),
            y: p2.y - headLen * Math.sin(angle + Math.PI / 6),
          };
          page.drawLine({ start: { x: p2.x, y: p2.y }, end: wing1, thickness: strokeW, color, opacity, lineCap: LineCapStyle.Round });
          page.drawLine({ start: { x: p2.x, y: p2.y }, end: wing2, thickness: strokeW, color, opacity, lineCap: LineCapStyle.Round });
        }
        continue;
      }

      if (el.type === 'path' && el.points && el.points.length > 1) {
        const strokeOpacity = el.isHighlight ? Math.min(opacity, 0.35) : opacity;
        const pts = el.points.map(pt => visualToPdfPoint(page, pt.x, pt.y));
        for (let i = 1; i < pts.length; i++) {
          page.drawLine({
            start: { x: pts[i - 1].x, y: pts[i - 1].y },
            end: { x: pts[i].x, y: pts[i].y },
            thickness: strokeW,
            color,
            opacity: strokeOpacity,
            lineCap: LineCapStyle.Round,
          });
        }
      }
    }

    onProgress?.(p + 1, pageIndices.length);
  }

  return doc.save({ useObjectStreams: true, addDefaultPage: false, updateFieldAppearances: false });
}
