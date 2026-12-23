export type ExtractedPage = {
  pageNumber: number;
  plain: string;
  layout: string;
  charCount: number;
  likelyScanned: boolean;
};

type RawItem = {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hasEOL: boolean;
};

/**
 * Reconstructs plain reading-order text and approximate layout-aware text
 * from PDF.js textContent items without fabricating missing characters.
 */
export function buildPageText(
  pageNumber: number,
  rawItems: Array<{ str?: string; transform?: number[]; width?: number; height?: number; hasEOL?: boolean }>
): ExtractedPage {
  const items: RawItem[] = [];
  for (const item of rawItems) {
    if (typeof item.str !== 'string') continue;
    const text = item.str;
    if (!text && !item.hasEOL) continue;
    const tr = item.transform ?? [1, 0, 0, 1, 0, 0];
    const x = Number.isFinite(tr[4]) ? tr[4] : 0;
    const y = Number.isFinite(tr[5]) ? tr[5] : 0;
    const height = Math.max(Math.abs(item.height ?? 0), Math.abs(tr[3] ?? 0), 8);
    const width = Number.isFinite(item.width) ? Math.max(0, item.width!) : 0;
    items.push({ str: text, x, y, width, height, hasEOL: Boolean(item.hasEOL) });
  }

  if (items.length === 0) {
    return { pageNumber, plain: '', layout: '', charCount: 0, likelyScanned: true };
  }

  // Sort top-to-bottom (higher Y first in PDF coordinates), then left-to-right (lower X first)
  const sorted = [...items].sort((a, b) => {
    const lineTol = Math.max(a.height, b.height) * 0.45;
    if (Math.abs(b.y - a.y) > lineTol) return b.y - a.y;
    return a.x - b.x;
  });

  // Group into visual lines
  const lines: RawItem[][] = [];
  for (const item of sorted) {
    const prevLine = lines[lines.length - 1];
    if (!prevLine) {
      lines.push([item]);
      continue;
    }
    const ref = prevLine[0];
    const tol = Math.max(ref.height, item.height) * 0.48;
    if (Math.abs(ref.y - item.y) <= tol) {
      prevLine.push(item);
    } else {
      lines.push([item]);
    }
  }

  const plainLines: string[] = [];
  const layoutLines: string[] = [];

  let minX = Infinity;
  for (const line of lines) {
    for (const it of line) {
      if (it.str.trim() && it.x < minX) minX = it.x;
    }
  }
  if (!Number.isFinite(minX)) minX = 0;

  let prevLineY: number | null = null;
  let prevLineHeight = 12;

  for (const line of lines) {
    line.sort((a, b) => a.x - b.x);
    const lineY = line[0].y;
    const lineH = Math.max(...line.map(it => it.height), 8);

    // Insert blank line on clear paragraph gap
    if (prevLineY !== null) {
      const gap = prevLineY - lineY;
      if (gap > Math.max(prevLineHeight, lineH) * 1.65) {
        plainLines.push('');
        layoutLines.push('');
      }
    }

    // Build plain reading-order line
    let pText = '';
    for (let i = 0; i < line.length; i++) {
      const cur = line[i];
      if (!cur.str) continue;
      if (pText && i > 0) {
        const prev = line[i - 1];
        const dx = cur.x - (prev.x + prev.width);
        const needsSpace =
          !pText.endsWith(' ') &&
          !cur.str.startsWith(' ') &&
          dx > Math.min(cur.height, prev.height) * 0.16;
        if (needsSpace) pText += ' ';
      }
      pText += cur.str;
    }
    plainLines.push(pText.replace(/[ \t]+$/g, ''));

    // Build layout-aware line using approximate horizontal spacing
    const charW = Math.max(lineH * 0.48, 4);
    let lText = '';
    const firstIndent = Math.max(0, Math.round((line[0].x - minX) / charW));
    if (firstIndent > 0 && line[0].str.trim()) {
      lText += ' '.repeat(Math.min(firstIndent, 40));
    }
    for (let i = 0; i < line.length; i++) {
      const cur = line[i];
      if (!cur.str) continue;
      if (i > 0) {
        const prev = line[i - 1];
        const dx = cur.x - (prev.x + prev.width);
        if (dx > charW * 0.8) {
          const spaces = Math.min(Math.round(dx / charW), 32);
          lText += ' '.repeat(Math.max(1, spaces));
        } else if (
          !lText.endsWith(' ') &&
          !cur.str.startsWith(' ') &&
          dx > Math.min(cur.height, prev.height) * 0.16
        ) {
          lText += ' ';
        }
      }
      lText += cur.str;
    }
    layoutLines.push(lText.replace(/[ \t]+$/g, ''));

    prevLineY = lineY;
    prevLineHeight = lineH;
  }

  const plain = plainLines.join('\n').trim();
  const layout = layoutLines.join('\n').replace(/\s+$/g, '');
  const charCount = plain.replace(/\s+/g, '').length;

  return {
    pageNumber,
    plain,
    layout: layout || plain,
    charCount,
    likelyScanned: charCount < 8,
  };
}

export function formatCombinedText(pages: ExtractedPage[], mode: 'plain' | 'layout'): string {
  return pages
    .map(p => `===== Page ${p.pageNumber} =====\n\n${mode === 'layout' ? p.layout : p.plain}`)
    .join('\n\n\n')
    .trim();
}
