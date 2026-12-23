import { openPdf, renderPage } from '../pdf/render';
import { escapeXml } from './ooxml';

type RawSpan = {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

type DocLine = {
  y: number;
  height: number;
  spans: RawSpan[];
};

export type PdfToWordResult = {
  blob: Blob;
  pages: number;
  paragraphs: number;
  tables: number;
  images: number;
  scannedPages: number;
  warnings: string[];
};

function groupIntoLines(items: RawSpan[]): DocLine[] {
  const sorted = [...items].sort((a, b) => {
    const tol = Math.max(a.height, b.height) * 0.45;
    if (Math.abs(b.y - a.y) > tol) return b.y - a.y;
    return a.x - b.x;
  });

  const lines: DocLine[] = [];
  for (const span of sorted) {
    const prev = lines[lines.length - 1];
    if (!prev) {
      lines.push({ y: span.y, height: span.height, spans: [span] });
      continue;
    }
    const tol = Math.max(prev.height, span.height) * 0.48;
    if (Math.abs(prev.y - span.y) <= tol) {
      prev.spans.push(span);
      prev.height = Math.max(prev.height, span.height);
    } else {
      lines.push({ y: span.y, height: span.height, spans: [span] });
    }
  }
  for (const line of lines) line.spans.sort((a, b) => a.x - b.x);
  return lines;
}

function splitRowColumns(line: DocLine): string[] {
  const cells: string[] = [];
  let buf = '';
  let prevEnd: number | null = null;
  const colGap = Math.max(line.height * 1.6, 18);

  for (const s of line.spans) {
    if (!s.str.trim()) continue;
    if (prevEnd !== null && s.x - prevEnd > colGap) {
      cells.push(buf.trim());
      buf = s.str;
    } else {
      const needsSpace = buf && !buf.endsWith(' ') && !s.str.startsWith(' ') && prevEnd !== null && s.x - prevEnd > s.height * 0.14;
      buf += (needsSpace ? ' ' : '') + s.str;
    }
    prevEnd = s.x + s.width;
  }
  if (buf.trim()) cells.push(buf.trim());
  return cells;
}

function joinLineText(line: DocLine): string {
  let out = '';
  for (let i = 0; i < line.spans.length; i++) {
    const s = line.spans[i];
    if (!s.str) continue;
    if (out && i > 0) {
      const prev = line.spans[i - 1];
      const dx = s.x - (prev.x + prev.width);
      if (!out.endsWith(' ') && !s.str.startsWith(' ') && dx > Math.min(s.height, prev.height) * 0.15) {
        out += ' ';
      }
    }
    out += s.str;
  }
  return out.trim();
}

function makeParagraphXml(text: string, style: 'Normal' | 'Heading1' | 'Heading2', bold = false): string {
  const safe = escapeXml(text);
  const pStyle = style !== 'Normal' ? `<w:pStyle w:val="${style}"/>` : '';
  const rPr = bold || style !== 'Normal' ? '<w:rPr><w:b/></w:rPr>' : '';
  return `<w:p><w:pPr>${pStyle}<w:spacing w:after="120"/></w:pPr><w:r>${rPr}<w:t xml:space="preserve">${safe}</w:t></w:r></w:p>`;
}

function makeTableXml(rows: string[][]): string {
  const colCount = Math.max(...rows.map(r => r.length), 1);
  const tblPr =
    `<w:tblPr>` +
    `<w:tblW w:w="9000" w:type="dxa"/>` +
    `<w:tblBorders>` +
    `<w:top w:val="single" w:sz="4" w:color="CBD5E1"/>` +
    `<w:left w:val="single" w:sz="4" w:color="CBD5E1"/>` +
    `<w:bottom w:val="single" w:sz="4" w:color="CBD5E1"/>` +
    `<w:right w:val="single" w:sz="4" w:color="CBD5E1"/>` +
    `<w:insideH w:val="single" w:sz="4" w:color="CBD5E1"/>` +
    `<w:insideV w:val="single" w:sz="4" w:color="CBD5E1"/>` +
    `</w:tblBorders></w:tblPr>`;

  const trs = rows.map((row, ri) => {
    const padded = [...row];
    while (padded.length < colCount) padded.push('');
    const cells = padded.map(cell => {
      const shd = ri === 0 ? '<w:shd w:val="clear" w:fill="EEF2FF"/>' : '';
      const bold = ri === 0 ? '<w:rPr><w:b/></w:rPr>' : '';
      return `<w:tc><w:tcPr>${shd}<w:tcMar><w:top w:w="60" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tcMar></w:tcPr><w:p><w:r>${bold}<w:t xml:space="preserve">${escapeXml(cell)}</w:t></w:r></w:p></w:tc>`;
    });
    return `<w:tr>${cells.join('')}</w:tr>`;
  });

  return `<w:tbl>${tblPr}${trs.join('')}</w:tbl><w:p/>`;
}

function makeImageXml(rId: string, widthEmu: number, heightEmu: number, idx: number): string {
  return `<w:p><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${widthEmu}" cy="${heightEmu}"/><wp:docPr id="${idx}" name="PageImage${idx}"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${idx}" name="page-${idx}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${widthEmu}" cy="${heightEmu}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}

export async function convertPdfToWord(
  pdfBytes: Uint8Array,
  includePageImages = false,
  onProgress?: (done: number, total: number) => void
): Promise<PdfToWordResult> {
  const { default: JSZip } = await import('jszip');
  const task = openPdf(pdfBytes);
  const doc = await task.promise;
  const zip = new JSZip();

  const bodyParts: string[] = [];
  const relEntries: string[] = [
    `<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>`,
  ];

  let totalParagraphs = 0;
  let totalTables = 0;
  let totalImages = 0;
  let scannedPages = 0;

  try {
    for (let pageNo = 1; pageNo <= doc.numPages; pageNo++) {
      const page = await doc.getPage(pageNo);
      const txt = await page.getTextContent();
      const rawItems = (txt.items as Array<{ str?: string; transform?: number[]; width?: number; height?: number }>)
        .filter(it => typeof it.str === 'string' && it.str.length > 0)
        .map(it => {
          const tr = it.transform ?? [1, 0, 0, 1, 0, 0];
          return {
            str: it.str!,
            x: tr[4] ?? 0,
            y: tr[5] ?? 0,
            width: Math.max(0, it.width ?? 0),
            height: Math.max(Math.abs(it.height ?? 0), Math.abs(tr[3] ?? 0), 9),
          };
        });

      const lines = groupIntoLines(rawItems);
      const charCount = rawItems.reduce((n, it) => n + it.str.replace(/\s+/g, '').length, 0);

      if (charCount < 8) {
        scannedPages++;
        if (includePageImages) {
          const canvas = document.createElement('canvas');
          try {
            const rendered = await renderPage(doc, pageNo, canvas, 150 / 72);
            await rendered.task.promise;
            const blob = await new Promise<Blob | null>(r => canvas.toBlob(r, 'image/png'));
            if (blob) {
              totalImages++;
              const imgPath = `word/media/page-${pageNo}.png`;
              zip.file(imgPath, await blob.arrayBuffer());
              const rId = `rIdImg${pageNo}`;
              relEntries.push(
                `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/page-${pageNo}.png"/>`
              );
              const maxW = 5943600; // ~6.5 in in EMU
              const hEmu = Math.round(maxW * (rendered.height / Math.max(1, rendered.width)));
              bodyParts.push(makeImageXml(rId, maxW, hEmu, pageNo));
            }
            rendered.page.cleanup();
          } finally {
            canvas.width = canvas.height = 0;
          }
        } else {
          bodyParts.push(
            makeParagraphXml(
              `[Page ${pageNo}: No selectable text detected — likely a scanned image requiring OCR.]`,
              'Normal'
            )
          );
        }
      } else {
        // Estimate body median height for heading detection
        const heights = lines.map(l => l.height).sort((a, b) => a - b);
        const medianH = heights[Math.floor(heights.length / 2)] || 11;

        let tableBuf: string[][] = [];
        const flushTable = () => {
          if (tableBuf.length >= 2) {
            bodyParts.push(makeTableXml(tableBuf));
            totalTables++;
          } else if (tableBuf.length === 1) {
            bodyParts.push(makeParagraphXml(tableBuf[0].join('   '), 'Normal'));
            totalParagraphs++;
          }
          tableBuf = [];
        };

        for (const line of lines) {
          const cols = splitRowColumns(line);
          if (cols.length >= 2) {
            tableBuf.push(cols);
            continue;
          }
          flushTable();
          const text = joinLineText(line);
          if (!text) continue;

          if (line.height >= medianH * 1.45) {
            bodyParts.push(makeParagraphXml(text, 'Heading1', true));
          } else if (line.height >= medianH * 1.2) {
            bodyParts.push(makeParagraphXml(text, 'Heading2', true));
          } else {
            bodyParts.push(makeParagraphXml(text, 'Normal'));
          }
          totalParagraphs++;
        }
        flushTable();
      }

      if (pageNo < doc.numPages) {
        bodyParts.push(`<w:p><w:r><w:br w:type="page"/></w:r></w:p>`);
      }
      page.cleanup();
      onProgress?.(pageNo, doc.numPages);
    }
  } finally {
    await task.destroy();
  }

  const contentTypes =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
    `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
    `<Default Extension="xml" ContentType="application/xml"/>` +
    `<Default Extension="png" ContentType="image/png"/>` +
    `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +
    `<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>` +
    `</Types>`;

  const rootRels =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +
    `</Relationships>`;

  const docRels =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${relEntries.join('')}</Relationships>`;

  const stylesXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Noto Sans Devanagari"/><w:sz w:val="22"/></w:rPr></w:style>` +
    `<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:rPr><w:b/><w:sz w:val="36"/><w:color w:val="0F172A"/></w:rPr></w:style>` +
    `<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:rPr><w:b/><w:sz w:val="28"/><w:color w:val="1E293B"/></w:rPr></w:style>` +
    `</w:styles>`;

  const documentXml =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ` +
    `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ` +
    `xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">` +
    `<w:body>${bodyParts.join('')}` +
    `<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080"/></w:sectPr>` +
    `</w:body></w:document>`;

  zip.file('[Content_Types].xml', contentTypes);
  zip.file('_rels/.rels', rootRels);
  zip.file('word/_rels/document.xml.rels', docRels);
  zip.file('word/styles.xml', stylesXml);
  zip.file('word/document.xml', documentXml);

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });

  const warnings: string[] = [];
  if (scannedPages > 0) {
    warnings.push(`${scannedPages} page(s) appeared scanned or image-only (OCR is not bundled).`);
  }
  warnings.push('Complex multi-column layouts, vector shapes, and exact font spacing may simplify inside DOCX.');

  return {
    blob,
    pages: doc.numPages,
    paragraphs: totalParagraphs,
    tables: totalTables,
    images: totalImages,
    scannedPages,
    warnings,
  };
}
