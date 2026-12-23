import { openPdf } from '../pdf/render';
import { colIndexToLetter, escapeXml, parseNumericCell } from './ooxml';

export type DetectedSheet = {
  id: string;
  name: string;
  pageNumber: number;
  rows: string[][];
  include: boolean;
  uncertain: boolean;
};

type Span = { str: string; x: number; y: number; width: number; height: number };

function clusterPositions(xs: number[], tolerance = 14): number[] {
  const sorted = [...xs].sort((a, b) => a - b);
  const centers: number[] = [];
  for (const x of sorted) {
    const last = centers[centers.length - 1];
    if (last === undefined || x - last > tolerance) {
      centers.push(x);
    }
  }
  return centers;
}

/**
 * Detects table rows & columns from PDF text coordinates on each page.
 * Returns editable DetectedSheet[] so users can inspect & tweak before exporting XLSX.
 */
export async function detectPdfTables(
  pdfBytes: Uint8Array,
  onProgress?: (done: number, total: number) => void
): Promise<{ sheets: DetectedSheet[]; warnings: string[] }> {
  const task = openPdf(pdfBytes);
  const doc = await task.promise;
  const sheets: DetectedSheet[] = [];
  const warnings: string[] = [];

  try {
    for (let pageNo = 1; pageNo <= doc.numPages; pageNo++) {
      const page = await doc.getPage(pageNo);
      const txt = await page.getTextContent();
      const spans: Span[] = (txt.items as Array<{ str?: string; transform?: number[]; width?: number; height?: number }>)
        .filter(it => typeof it.str === 'string' && it.str.trim().length > 0)
        .map(it => {
          const tr = it.transform ?? [1, 0, 0, 1, 0, 0];
          return {
            str: it.str!.trim(),
            x: tr[4] ?? 0,
            y: tr[5] ?? 0,
            width: Math.max(0, it.width ?? 0),
            height: Math.max(Math.abs(it.height ?? 0), Math.abs(tr[3] ?? 0), 9),
          };
        });

      page.cleanup();
      onProgress?.(pageNo, doc.numPages);

      if (!spans.length) {
        sheets.push({
          id: `sheet-${pageNo}`,
          name: `Page_${pageNo}`,
          pageNumber: pageNo,
          rows: [['']],
          include: false,
          uncertain: true,
        });
        warnings.push(`Page ${pageNo}: no selectable text found (scanned PDF requires OCR).`);
        continue;
      }

      // Group spans into visual rows
      spans.sort((a, b) => {
        const tol = Math.max(a.height, b.height) * 0.45;
        if (Math.abs(b.y - a.y) > tol) return b.y - a.y;
        return a.x - b.x;
      });

      const groupedRows: Span[][] = [];
      for (const s of spans) {
        const prev = groupedRows[groupedRows.length - 1];
        if (!prev) {
          groupedRows.push([s]);
          continue;
        }
        const tol = Math.max(prev[0].height, s.height) * 0.48;
        if (Math.abs(prev[0].y - s.y) <= tol) prev.push(s);
        else groupedRows.push([s]);
      }

      // Cluster X-start coordinates across rows to infer column boundaries
      const allXs = groupedRows.flatMap(r => r.map(s => s.x));
      const colAnchors = clusterPositions(allXs, 18);
      const colCount = Math.min(Math.max(colAnchors.length, 1), 24);
      const anchors = colAnchors.slice(0, colCount);

      const rows: string[][] = groupedRows.map(row => {
        row.sort((a, b) => a.x - b.x);
        const cells = Array.from({ length: colCount }, () => '');
        for (const s of row) {
          let bestIdx = 0;
          let bestDist = Infinity;
          for (let ci = 0; ci < anchors.length; ci++) {
            const d = Math.abs(s.x - anchors[ci]);
            if (d < bestDist) {
              bestDist = d;
              bestIdx = ci;
            }
          }
          cells[bestIdx] = cells[bestIdx] ? `${cells[bestIdx]} ${s.str}` : s.str;
        }
        return cells;
      });

      // Flag uncertain table detection if single-column or inconsistent column fill
      const avgFilled =
        rows.reduce((sum, r) => sum + r.filter(c => c.trim()).length, 0) / Math.max(rows.length, 1);
      const uncertain = colCount <= 1 || avgFilled < 1.5;
      if (uncertain) {
        warnings.push(`Page ${pageNo}: table boundaries are uncertain — review and edit cells before exporting.`);
      }

      sheets.push({
        id: `sheet-${pageNo}`,
        name: `Page_${pageNo}`,
        pageNumber: pageNo,
        rows,
        include: true,
        uncertain,
      });
    }
  } finally {
    await task.destroy();
  }

  return { sheets, warnings };
}

function sanitizeSheetName(name: string, index: number): string {
  const clean = name.replace(/[\\/?*[\]:]/g, '_').trim().slice(0, 31);
  return clean || `Sheet_${index + 1}`;
}

export async function exportSheetsToXlsx(sheets: DetectedSheet[]): Promise<Blob> {
  const active = sheets.filter(s => s.include);
  if (!active.length) throw Error('no-sheets');

  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();

  const sheetMeta = active.map((s, i) => ({
    sheet: s,
    name: sanitizeSheetName(s.name, i),
    id: i + 1,
  }));

  const contentTypes =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
    `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
    sheetMeta
      .map(
        m =>
          `<Override PartName="/xl/worksheets/sheet${m.id}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
      )
      .join('') +
    `</Types>`;

  const rootRels =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
    `</Relationships>`;

  const wbRels =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
    sheetMeta
      .map(
        m =>
          `<Relationship Id="rId${m.id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${m.id}.xml"/>`
      )
      .join('') +
    `</Relationships>`;

  const workbookXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ` +
    `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
    `<sheets>` +
    sheetMeta
      .map(m => `<sheet name="${escapeXml(m.name)}" sheetId="${m.id}" r:id="rId${m.id}"/>`)
      .join('') +
    `</sheets></workbook>`;

  const stylesXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<fonts count="2">` +
    `<font><sz val="11"/><name val="Calibri"/></font>` +
    `<font><b/><sz val="11"/><name val="Calibri"/></font>` +
    `</fonts>` +
    `<fills count="3">` +
    `<fill><patternFill patternType="none"/></fill>` +
    `<fill><patternFill patternType="gray125"/></fill>` +
    `<fill><patternFill patternType="solid"><fgColor rgb="FFE0F2FE"/></patternFill></fill>` +
    `</fills>` +
    `<borders count="2">` +
    `<border><left/><right/><top/><bottom/><diagonal/></border>` +
    `<border><left style="thin"><color rgb="FFCBD5E1"/></left><right style="thin"><color rgb="FFCBD5E1"/></right><top style="thin"><color rgb="FFCBD5E1"/></top><bottom style="thin"><color rgb="FFCBD5E1"/></bottom><diagonal/></border>` +
    `</borders>` +
    `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
    `<cellXfs count="2">` +
    `<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>` +
    `<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>` +
    `</cellXfs>` +
    `</styleSheet>`;

  zip.file('[Content_Types].xml', contentTypes);
  zip.file('_rels/.rels', rootRels);
  zip.file('xl/_rels/workbook.xml.rels', wbRels);
  zip.file('xl/workbook.xml', workbookXml);
  zip.file('xl/styles.xml', stylesXml);

  for (const m of sheetMeta) {
    const rowXml = m.sheet.rows
      .map((row, ri) => {
        const styleIdx = ri === 0 ? 1 : 0;
        const cellsXml = row
          .map((raw, ci) => {
            const ref = `${colIndexToLetter(ci)}${ri + 1}`;
            const num = ri > 0 ? parseNumericCell(raw) : null;
            if (num !== null) {
              return `<c r="${ref}" s="${styleIdx}"><v>${num}</v></c>`;
            }
            return `<c r="${ref}" s="${styleIdx}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(raw)}</t></is></c>`;
          })
          .join('');
        return `<row r="${ri + 1}">${cellsXml}</row>`;
      })
      .join('');

    const colWidths = Math.max(...m.sheet.rows.map(r => r.length), 1);
    const colsXml =
      `<cols>` +
      Array.from({ length: colWidths }, (_, ci) => {
        const maxLen = Math.max(...m.sheet.rows.map(r => (r[ci] ?? '').length), 8);
        const w = Math.min(Math.max(maxLen + 3, 12), 45);
        return `<col min="${ci + 1}" max="${ci + 1}" width="${w}" customWidth="1"/>`;
      }).join('') +
      `</cols>`;

    const wsXml =
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
      colsXml +
      `<sheetData>${rowXml}</sheetData>` +
      `</worksheet>`;

    zip.file(`xl/worksheets/sheet${m.id}.xml`, wsXml);
  }

  return zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}
