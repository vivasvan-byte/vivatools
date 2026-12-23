import { PDFDocument, rgb } from 'pdf-lib';
import {
  PAGE_SIZES,
  colLetterToIndex,
  hasDevanagari,
  hasNonAscii,
  loadConvFonts,
  pickConvFont,
  safeDrawText,
  wrapTextLines,
} from './ooxml';

export type ParsedWorksheet = {
  id: string;
  name: string;
  rows: string[][];
};

export type ExcelToPdfOptions = {
  pageSize: 'a4' | 'letter';
  orientation: 'portrait' | 'landscape';
  margin: number; // points
  fitToWidth: boolean;
  pageBreakPerSheet: boolean;
  selectedSheetIds: string[];
};

export async function parseXlsxFile(xlsxBytes: Uint8Array): Promise<ParsedWorksheet[]> {
  const { default: JSZip } = await import('jszip');
  let zip;
  try {
    zip = await JSZip.loadAsync(xlsxBytes);
  } catch {
    throw Error('invalid-xlsx');
  }

  const wbEntry = zip.file('xl/workbook.xml');
  if (!wbEntry) throw Error('invalid-xlsx');

  const parser = new DOMParser();

  // Shared strings table
  const sharedStrings: string[] = [];
  const ssEntry = zip.file('xl/sharedStrings.xml');
  if (ssEntry) {
    const ssXml = parser.parseFromString(await ssEntry.async('text'), 'application/xml');
    for (const si of Array.from(ssXml.getElementsByTagName('*'))) {
      if (si.localName !== 'si') continue;
      const text = Array.from(si.getElementsByTagName('*'))
        .filter(n => n.localName === 't')
        .map(n => n.textContent ?? '')
        .join('');
      sharedStrings.push(text);
    }
  }

  // Workbook relationships (rId -> worksheet path)
  const relMap: Record<string, string> = {};
  const relsEntry = zip.file('xl/_rels/workbook.xml.rels');
  if (relsEntry) {
    const relsXml = parser.parseFromString(await relsEntry.async('text'), 'application/xml');
    for (const rel of Array.from(relsXml.getElementsByTagName('*'))) {
      if (rel.localName !== 'Relationship') continue;
      const id = rel.getAttribute('Id');
      const target = rel.getAttribute('Target');
      if (id && target) {
        const normalized = target.startsWith('/') ? target.slice(1) : `xl/${target.replace(/^\.\//, '')}`;
        relMap[id] = normalized;
      }
    }
  }

  const wbXml = parser.parseFromString(await wbEntry.async('text'), 'application/xml');
  const worksheets: ParsedWorksheet[] = [];

  for (const sh of Array.from(wbXml.getElementsByTagName('*'))) {
    if (sh.localName !== 'sheet') continue;
    const name = sh.getAttribute('name') ?? 'Sheet';
    const rId = sh.getAttribute('r:id') ?? sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') ?? '';
    const sheetPath = relMap[rId];
    const sheetFile = sheetPath ? zip.file(sheetPath) : null;
    if (!sheetFile) continue;

    const wsXml = parser.parseFromString(await sheetFile.async('text'), 'application/xml');
    const rowNodes = Array.from(wsXml.getElementsByTagName('*')).filter(n => n.localName === 'row');
    const rows: string[][] = [];
    let maxCols = 1;

    for (const rNode of rowNodes) {
      const rowCells: string[] = [];
      for (const cNode of Array.from(rNode.children)) {
        if (cNode.localName !== 'c') continue;
        const ref = cNode.getAttribute('r') ?? '';
        const colIdx = ref ? colLetterToIndex(ref) : rowCells.length;
        const type = cNode.getAttribute('t') ?? '';
        let val = '';

        if (type === 's') {
          const vNode = Array.from(cNode.children).find(n => n.localName === 'v');
          const idx = Number(vNode?.textContent ?? NaN);
          val = Number.isInteger(idx) && sharedStrings[idx] !== undefined ? sharedStrings[idx] : '';
        } else if (type === 'inlineStr') {
          val = Array.from(cNode.getElementsByTagName('*'))
            .filter(n => n.localName === 't')
            .map(n => n.textContent ?? '')
            .join('');
        } else if (type === 'b') {
          const vNode = Array.from(cNode.children).find(n => n.localName === 'v');
          val = vNode?.textContent === '1' ? 'TRUE' : 'FALSE';
        } else {
          const vNode = Array.from(cNode.children).find(n => n.localName === 'v');
          val = vNode?.textContent ?? '';
        }

        while (rowCells.length <= colIdx) rowCells.push('');
        rowCells[colIdx] = val;
        if (colIdx + 1 > maxCols) maxCols = colIdx + 1;
      }
      rows.push(rowCells);
    }

    const padded = rows.map(r => {
      const copy = [...r];
      while (copy.length < maxCols) copy.push('');
      return copy;
    });

    worksheets.push({
      id: rId || `ws-${worksheets.length + 1}`,
      name,
      rows: padded.length ? padded : [['']],
    });
  }

  if (!worksheets.length) throw Error('invalid-xlsx');
  return worksheets;
}

export async function convertExcelToPdf(
  worksheets: ParsedWorksheet[],
  options: ExcelToPdfOptions,
  onProgress?: (done: number, total: number) => void
): Promise<{ blob: Blob; pages: number; warnings: string[] }> {
  const active = worksheets.filter(ws => options.selectedSheetIds.includes(ws.id));
  if (!active.length) throw Error('no-sheets');

  const allText = active.map(ws => ws.name + ' ' + ws.rows.flat().join(' ')).join(' ');
  const pdfDoc = await PDFDocument.create();
  const fonts = await loadConvFonts(pdfDoc, hasNonAscii(allText), hasDevanagari(allText));

  const [baseW, baseH] = PAGE_SIZES[options.pageSize] ?? PAGE_SIZES.a4;
  const pageW = options.orientation === 'landscape' ? baseH : baseW;
  const pageH = options.orientation === 'landscape' ? baseW : baseH;
  const margin = Math.max(18, Math.min(84, options.margin));
  const contentW = pageW - margin * 2;
  const bottomLimit = margin + 16;

  let page = pdfDoc.addPage([pageW, pageH]);
  let y = pageH - margin;

  const newPage = () => {
    page = pdfDoc.addPage([pageW, pageH]);
    y = pageH - margin;
  };

  for (let si = 0; si < active.length; si++) {
    const ws = active[si];
    if (si > 0 && options.pageBreakPerSheet) newPage();

    const colCount = Math.max(...ws.rows.map(r => r.length), 1);
    const colW = options.fitToWidth
      ? contentW / colCount
      : Math.max(54, Math.min(130, contentW / Math.min(colCount, 8)));
    const visibleCols = options.fitToWidth ? colCount : Math.max(1, Math.floor(contentW / colW));
    const fontSize = Math.max(6.5, Math.min(9.5, colW / 9.2));
    const lineH = fontSize * 1.35;

    // Sheet title
    const titleFont = pickConvFont(fonts, ws.name, true);
    if (y - 26 < bottomLimit) newPage();
    safeDrawText(page, ws.name, margin, y - 13, 13, titleFont, fonts.bold, rgb(0.06, 0.09, 0.16));
    y -= 24;

    const headerRow = ws.rows[0] ?? [];

    const drawRow = (row: string[], isHeader: boolean) => {
      const wrapped = Array.from({ length: visibleCols }, (_, ci) => {
        const text = row[ci] ?? '';
        const f = pickConvFont(fonts, text, isHeader);
        return wrapTextLines(text, f, fontSize, Math.max(16, colW - 6));
      });
      const maxLines = Math.min(6, Math.max(...wrapped.map(w => w.length), 1));
      const rowH = maxLines * lineH + 7;
      if (y - rowH < bottomLimit) {
        newPage();
        if (!isHeader && headerRow.length) {
          drawRow(headerRow, true);
        }
      }

      if (isHeader) {
        page.drawRectangle({
          x: margin,
          y: y - rowH,
          width: colW * visibleCols,
          height: rowH,
          color: rgb(0.88, 0.95, 0.99),
        });
      }

      for (let ci = 0; ci < visibleCols; ci++) {
        const cx = margin + ci * colW;
        page.drawRectangle({
          x: cx,
          y: y - rowH,
          width: colW,
          height: rowH,
          borderColor: rgb(0.76, 0.81, 0.88),
          borderWidth: 0.5,
        });
        const text = row[ci] ?? '';
        const f = pickConvFont(fonts, text, isHeader);
        wrapped[ci].slice(0, maxLines).forEach((wl, li) => {
          safeDrawText(
            page,
            wl,
            cx + 3,
            y - 3.5 - fontSize - li * lineH,
            fontSize,
            f,
            fonts.regular,
            rgb(0.06, 0.09, 0.16)
          );
        });
      }
      y -= rowH;
    };

    for (let ri = 0; ri < ws.rows.length; ri++) {
      drawRow(ws.rows[ri], ri === 0);
    }

    y -= 16;
    onProgress?.(si + 1, active.length);
  }

  const outBytes = await pdfDoc.save({ useObjectStreams: true, addDefaultPage: false });
  const warnings = [
    'Genuine vector PDF generated locally. Charts, pivot tables, conditional formatting, and formulas without cached values are not rendered.',
  ];
  if (!options.fitToWidth && active.some(ws => (ws.rows[0]?.length ?? 0) > 8)) {
    warnings.push('Some wide columns were truncated; enable Fit to Width or switch to Landscape orientation.');
  }

  return {
    blob: new Blob([outBytes.slice().buffer as ArrayBuffer], { type: 'application/pdf' }),
    pages: pdfDoc.getPageCount(),
    warnings,
  };
}
