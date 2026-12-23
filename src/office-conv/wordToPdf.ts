import { PDFDocument, rgb } from 'pdf-lib';
import {
  PAGE_SIZES,
  hasDevanagari,
  hasNonAscii,
  loadConvFonts,
  pickConvFont,
  safeDrawText,
  wrapTextLines,
} from './ooxml';

export type WordToPdfOptions = {
  pageSize: 'a4' | 'letter';
  margin: number; // points
};

type ParsedBlock =
  | { kind: 'paragraph'; text: string; size: number; bold: boolean; italic: boolean; align: 'left' | 'center' | 'right'; colorHex: string; pageBreakBefore?: boolean }
  | { kind: 'pageBreak' }
  | { kind: 'table'; rows: string[][] }
  | { kind: 'image'; bytes: Uint8Array; isPng: boolean };

function xmlChildrenByLocal(el: Element, localName: string): Element[] {
  const out: Element[] = [];
  for (let i = 0; i < el.children.length; i++) {
    if (el.children[i].localName === localName) out.push(el.children[i]);
  }
  return out;
}

function xmlFirstDescendant(el: Element, localName: string): Element | null {
  const all = el.getElementsByTagName('*');
  for (let i = 0; i < all.length; i++) {
    if (all[i].localName === localName) return all[i];
  }
  return null;
}

function xmlDescendants(el: Element, localName: string): Element[] {
  const out: Element[] = [];
  const all = el.getElementsByTagName('*');
  for (let i = 0; i < all.length; i++) {
    if (all[i].localName === localName) out.push(all[i]);
  }
  return out;
}

function attrLocal(el: Element, name: string): string | null {
  for (let i = 0; i < el.attributes.length; i++) {
    const a = el.attributes[i];
    if (a.localName === name || a.name === name || a.name.endsWith(`:${name}`)) return a.value;
  }
  return null;
}

function extractParagraphText(p: Element): {
  text: string;
  size: number;
  bold: boolean;
  italic: boolean;
  align: 'left' | 'center' | 'right';
  colorHex: string;
  hasPageBreak: boolean;
  embedIds: string[];
} {
  const pPr = xmlChildrenByLocal(p, 'pPr')[0];
  let size = 11;
  let bold = false;
  let italic = false;
  let align: 'left' | 'center' | 'right' = 'left';
  let colorHex = '#0f172a';
  let hasPageBreak = false;
  const embedIds: string[] = [];

  if (pPr) {
    const pStyle = xmlFirstDescendant(pPr, 'pStyle');
    const styleVal = pStyle ? attrLocal(pStyle, 'val') ?? '' : '';
    if (/Heading1|Title/i.test(styleVal)) {
      size = 18;
      bold = true;
    } else if (/Heading2|Subtitle/i.test(styleVal)) {
      size = 14.5;
      bold = true;
    } else if (/Heading3/i.test(styleVal)) {
      size = 12.5;
      bold = true;
    }
    const jc = xmlFirstDescendant(pPr, 'jc');
    const jcVal = jc ? attrLocal(jc, 'val') : null;
    if (jcVal === 'center' || jcVal === 'right') align = jcVal;
  }

  let text = '';
  const runs = xmlDescendants(p, 'r');
  for (const r of runs) {
    const rPr = xmlChildrenByLocal(r, 'rPr')[0];
    if (rPr) {
      if (xmlFirstDescendant(rPr, 'b')) bold = true;
      if (xmlFirstDescendant(rPr, 'i')) italic = true;
      const sz = xmlFirstDescendant(rPr, 'sz');
      if (sz) {
        const halfPts = Number(attrLocal(sz, 'val'));
        if (Number.isFinite(halfPts) && halfPts >= 12 && halfPts <= 144) size = halfPts / 2;
      }
      const clr = xmlFirstDescendant(rPr, 'color');
      const clrVal = clr ? attrLocal(clr, 'val') : null;
      if (clrVal && /^[0-9a-fA-F]{6}$/.test(clrVal)) colorHex = `#${clrVal}`;
    }

    for (let i = 0; i < r.children.length; i++) {
      const child = r.children[i];
      if (child.localName === 't') text += child.textContent ?? '';
      else if (child.localName === 'tab') text += '    ';
      else if (child.localName === 'br') {
        if (attrLocal(child, 'type') === 'page') hasPageBreak = true;
        else text += '\n';
      }
    }

    for (const blip of xmlDescendants(r, 'blip')) {
      const rid = attrLocal(blip, 'embed');
      if (rid) embedIds.push(rid);
    }
  }

  return { text, size, bold, italic, align, colorHex, hasPageBreak, embedIds };
}

function hexColor(hex: string) {
  const c = hex.replace('#', '');
  const n = parseInt(c, 16);
  if (!Number.isFinite(n)) return rgb(0.06, 0.09, 0.16);
  return rgb(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
}

export async function convertWordToPdf(
  docxBytes: Uint8Array,
  options: WordToPdfOptions = { pageSize: 'a4', margin: 48 },
  onProgress?: (done: number, total: number) => void
): Promise<{ blob: Blob; pages: number; warnings: string[] }> {
  const { default: JSZip } = await import('jszip');
  let zip;
  try {
    zip = await JSZip.loadAsync(docxBytes);
  } catch {
    throw Error('invalid-docx');
  }

  const docEntry = zip.file('word/document.xml');
  if (!docEntry) throw Error('invalid-docx');

  const parser = new DOMParser();
  const docXml = parser.parseFromString(await docEntry.async('text'), 'application/xml');
  if (docXml.getElementsByTagName('parsererror').length) throw Error('invalid-docx');

  // Parse image relationships
  const relMap: Record<string, string> = {};
  const relsEntry = zip.file('word/_rels/document.xml.rels');
  if (relsEntry) {
    const relsXml = parser.parseFromString(await relsEntry.async('text'), 'application/xml');
    for (const rel of Array.from(relsXml.getElementsByTagName('*'))) {
      if (rel.localName !== 'Relationship') continue;
      const id = rel.getAttribute('Id');
      const target = rel.getAttribute('Target');
      if (id && target) relMap[id] = target.startsWith('/') ? target.slice(1) : `word/${target.replace(/^\.\//, '')}`;
    }
  }

  // Extract optional header/footer plain text
  const readSimpleXmlText = async (prefix: string) => {
    const entry = Object.keys(zip.files).find(k => k.startsWith(`word/${prefix}`) && k.endsWith('.xml'));
    if (!entry) return '';
    const x = parser.parseFromString(await zip.file(entry)!.async('text'), 'application/xml');
    return Array.from(x.getElementsByTagName('*'))
      .filter(n => n.localName === 't')
      .map(n => n.textContent ?? '')
      .join(' ')
      .trim()
      .slice(0, 120);
  };
  const headerText = await readSimpleXmlText('header');
  const footerText = await readSimpleXmlText('footer');

  const body = xmlFirstDescendant(docXml.documentElement, 'body');
  if (!body) throw Error('invalid-docx');

  const blocks: ParsedBlock[] = [];
  for (let i = 0; i < body.children.length; i++) {
    const node = body.children[i];
    if (node.localName === 'p') {
      const p = extractParagraphText(node);
      for (const rid of p.embedIds) {
        const path = relMap[rid];
        const file = path ? zip.file(path) : null;
        if (file) {
          const bytes = new Uint8Array(await file.async('uint8array'));
          const isPng = bytes[0] === 0x89 && bytes[1] === 0x50;
          const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8;
          if (isPng || isJpg) blocks.push({ kind: 'image', bytes, isPng });
        }
      }
      if (p.text.trim()) {
        blocks.push({
          kind: 'paragraph',
          text: p.text,
          size: p.size,
          bold: p.bold,
          italic: p.italic,
          align: p.align,
          colorHex: p.colorHex,
        });
      }
      if (p.hasPageBreak) blocks.push({ kind: 'pageBreak' });
    } else if (node.localName === 'tbl') {
      const rows: string[][] = [];
      for (const tr of xmlChildrenByLocal(node, 'tr')) {
        const row: string[] = [];
        for (const tc of xmlChildrenByLocal(tr, 'tc')) {
          const cellText = xmlChildrenByLocal(tc, 'p')
            .map(cp => extractParagraphText(cp).text.trim())
            .filter(Boolean)
            .join(' ');
          row.push(cellText);
        }
        if (row.length) rows.push(row);
      }
      if (rows.length) blocks.push({ kind: 'table', rows });
    }
  }

  const allText =
    headerText +
    footerText +
    blocks
      .map(b =>
        b.kind === 'paragraph'
          ? b.text
          : b.kind === 'table'
          ? b.rows.flat().join(' ')
          : ''
      )
      .join(' ');

  const pdfDoc = await PDFDocument.create();
  const fonts = await loadConvFonts(pdfDoc, hasNonAscii(allText), hasDevanagari(allText));

  const [pageW, pageH] = PAGE_SIZES[options.pageSize] ?? PAGE_SIZES.a4;
  const margin = Math.max(24, Math.min(96, options.margin));
  const contentW = pageW - margin * 2;
  const bottomLimit = margin + (footerText ? 18 : 0);

  let page = pdfDoc.addPage([pageW, pageH]);
  let y = pageH - margin;

  const drawHeaderFooter = (p: ReturnType<PDFDocument['addPage']>) => {
    if (headerText) {
      const f = pickConvFont(fonts, headerText);
      safeDrawText(p, headerText, margin, pageH - Math.max(18, margin - 18), 8.5, f, fonts.regular, rgb(0.42, 0.48, 0.56));
    }
    if (footerText) {
      const f = pickConvFont(fonts, footerText);
      safeDrawText(p, footerText, margin, Math.max(14, margin - 20), 8.5, f, fonts.regular, rgb(0.42, 0.48, 0.56));
    }
  };

  drawHeaderFooter(page);

  const newPage = () => {
    page = pdfDoc.addPage([pageW, pageH]);
    y = pageH - margin;
    drawHeaderFooter(page);
  };

  for (let bi = 0; bi < blocks.length; bi++) {
    const b = blocks[bi];
    if (b.kind === 'pageBreak') {
      newPage();
      continue;
    }

    if (b.kind === 'image') {
      try {
        const img = b.isPng ? await pdfDoc.embedPng(b.bytes) : await pdfDoc.embedJpg(b.bytes);
        const scale = Math.min(1, contentW / img.width, (pageH - margin * 2) * 0.65 / img.height);
        const drawW = img.width * scale;
        const drawH = img.height * scale;
        if (y - drawH < bottomLimit) newPage();
        page.drawImage(img, { x: margin, y: y - drawH, width: drawW, height: drawH });
        y -= drawH + 12;
      } catch {
        // Skip unsupported embedded image format
      }
      continue;
    }

    if (b.kind === 'paragraph') {
      const subLines = b.text.split('\n');
      const lineH = b.size * 1.42;
      const color = hexColor(b.colorHex);

      for (const rawLine of subLines) {
        if (!rawLine.trim()) {
          y -= lineH * 0.6;
          continue;
        }
        const font = pickConvFont(fonts, rawLine, b.bold, b.italic);
        const wrapped = wrapTextLines(rawLine, font, b.size, contentW);
        for (const wl of wrapped) {
          if (y - lineH < bottomLimit) newPage();
          let x = margin;
          if (b.align !== 'left') {
            let tw = 0;
            try {
              tw = font.widthOfTextAtSize(wl, b.size);
            } catch {
              tw = wl.length * b.size * 0.5;
            }
            if (b.align === 'center') x = margin + Math.max(0, (contentW - tw) / 2);
            else if (b.align === 'right') x = margin + Math.max(0, contentW - tw);
          }
          safeDrawText(page, wl, x, y - b.size, b.size, font, fonts.regular, color);
          y -= lineH;
        }
      }
      y -= b.size * 0.45;
      continue;
    }

    if (b.kind === 'table') {
      const colCount = Math.max(...b.rows.map(r => r.length), 1);
      const colW = contentW / colCount;
      const fontSize = Math.max(7.5, Math.min(9.5, 420 / Math.max(colCount * 5, 40)));
      const lineH = fontSize * 1.35;

      for (let ri = 0; ri < b.rows.length; ri++) {
        const row = b.rows[ri];
        const cellWrapped = Array.from({ length: colCount }, (_, ci) => {
          const cellText = row[ci] ?? '';
          const font = pickConvFont(fonts, cellText, ri === 0);
          return wrapTextLines(cellText, font, fontSize, colW - 8);
        });
        const maxLines = Math.max(...cellWrapped.map(l => l.length), 1);
        const rowH = maxLines * lineH + 8;

        if (y - rowH < bottomLimit) newPage();

        if (ri === 0) {
          page.drawRectangle({
            x: margin,
            y: y - rowH,
            width: contentW,
            height: rowH,
            color: rgb(0.93, 0.95, 0.99),
          });
        }

        for (let ci = 0; ci < colCount; ci++) {
          const cx = margin + ci * colW;
          page.drawRectangle({
            x: cx,
            y: y - rowH,
            width: colW,
            height: rowH,
            borderColor: rgb(0.76, 0.81, 0.88),
            borderWidth: 0.6,
          });
          const cellText = row[ci] ?? '';
          const font = pickConvFont(fonts, cellText, ri === 0);
          cellWrapped[ci].forEach((wl, li) => {
            safeDrawText(
              page,
              wl,
              cx + 4,
              y - 4 - fontSize - li * lineH,
              fontSize,
              font,
              fonts.regular,
              rgb(0.06, 0.09, 0.16)
            );
          });
        }
        y -= rowH;
      }
      y -= 10;
    }

    onProgress?.(bi + 1, blocks.length);
  }

  const outBytes = await pdfDoc.save({ useObjectStreams: true, addDefaultPage: false });
  return {
    blob: new Blob([outBytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' }),
    pages: pdfDoc.getPageCount(),
    warnings: [
      'Genuine vector PDF generated locally. Complex Word layouts (SmartArt, charts, text boxes, custom fonts, exact Word pagination) may differ from Microsoft Word.',
    ],
  };
}
