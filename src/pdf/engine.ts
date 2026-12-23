import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import { MAX_BYTES, MAX_PAGES, MAX_FILES } from './limits';
import { readJpegExifOrientation } from './exif';

export type Input = { name: string; data: Uint8Array };

export type JpgMode = 'combine' | 'separate';
export type JpgPageSize = 'fit' | 'a4' | 'letter';
export type JpgOrientation = 'auto' | 'portrait' | 'landscape';
export type CompressLevel = 'low' | 'balanced' | 'high';

export type Options = {
  pages?: number[];
  angle?: number;
  text?: string;
  start?: number;
  jpgMode?: JpgMode;
  pageSize?: JpgPageSize;
  orientation?: JpgOrientation;
  margin?: number;
  compressLevel?: CompressLevel;
};

export type Output = { name: string; data: Uint8Array; type: string; unchanged?: boolean; width?: number; height?: number };

const PAGE_DIMS: Record<'a4' | 'letter', [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

function sanitizeStem(fileName: string, fallback: string): string {
  const stem = fileName.replace(/\.(jpe?g|pdf)$/i, '').replace(/[^\w\-]+/g, '-').replace(/^-+|-+$/g, '');
  return stem.slice(0, 60) || fallback;
}

function drawJpgOnPage(
  doc: PDFDocument,
  image: Awaited<ReturnType<PDFDocument['embedJpg']>>,
  pageSize: JpgPageSize,
  orientation: JpgOrientation,
  margin: number,
  exifOrientation = 1
) {
  const safeMargin = Number.isFinite(margin) ? Math.max(0, Math.min(72, margin)) : 0;
  // EXIF orientations 6 (90° CW), 8 (270° CW), 3 (180°) applied without recompressing JPEG pixels
  const rot = exifOrientation === 6 ? 270 : exifOrientation === 8 ? 90 : exifOrientation === 3 ? 180 : 0;
  const swapped = rot === 90 || rot === 270;
  const effW = swapped ? image.height : image.width;
  const effH = swapped ? image.width : image.height;

  const drawRotated = (page: ReturnType<PDFDocument['addPage']>, x: number, y: number, drawW: number, drawH: number) => {
    if (rot === 0) {
      page.drawImage(image, { x, y, width: drawW, height: drawH });
    } else if (rot === 270) {
      page.drawImage(image, { x, y: y + drawH, width: drawH, height: drawW, rotate: degrees(-90) });
    } else if (rot === 90) {
      page.drawImage(image, { x: x + drawW, y, width: drawH, height: drawW, rotate: degrees(90) });
    } else if (rot === 180) {
      page.drawImage(image, { x: x + drawW, y: y + drawH, width: drawW, height: drawH, rotate: degrees(180) });
    }
  };

  if (pageSize === 'fit') {
    const scale = Math.min(1, 14400 / effW, 14400 / effH);
    const imgW = effW * scale;
    const imgH = effH * scale;
    const page = doc.addPage([imgW + safeMargin * 2, imgH + safeMargin * 2]);
    drawRotated(page, safeMargin, safeMargin, imgW, imgH);
    return;
  }

  const [baseW, baseH] = PAGE_DIMS[pageSize] ?? PAGE_DIMS.a4;
  let pageW = baseW;
  let pageH = baseH;
  const isLandscape =
    orientation === 'landscape' || (orientation === 'auto' && effW > effH);
  if (isLandscape) {
    pageW = baseH;
    pageH = baseW;
  }

  const maxW = Math.max(10, pageW - safeMargin * 2);
  const maxH = Math.max(10, pageH - safeMargin * 2);
  const scale = Math.min(maxW / effW, maxH / effH);
  const drawW = effW * scale;
  const drawH = effH * scale;
  const x = (pageW - drawW) / 2;
  const y = (pageH - drawH) / 2;

  const page = doc.addPage([pageW, pageH]);
  drawRotated(page, x, y, drawW, drawH);
}

export function selected(pages: number[] | undefined, count: number) {
  const list = pages ?? Array.from({ length: count }, (_, i) => i);
  if (
    !list.length ||
    list.length > MAX_PAGES ||
    new Set(list).size !== list.length ||
    list.some(p => !Number.isInteger(p) || p < 0 || p >= count)
  ) {
    throw Error('selection');
  }
  return list;
}

export async function load(data: Uint8Array) {
  if (data.length > MAX_BYTES) throw Error('size');
  if (!new TextDecoder().decode(data.slice(0, 1024)).includes('%PDF-')) throw Error('invalid');
  try {
    const doc = await PDFDocument.load(data, { updateMetadata: false, throwOnInvalidObject: true });
    if (doc.getPageCount() < 1 || doc.getPageCount() > MAX_PAGES) throw Error('pages');
    return doc;
  } catch (e) {
    if (String(e).toLowerCase().includes('encrypt')) throw Error('encrypted');
    if (e instanceof Error && e.message === 'pages') throw e;
    throw Error('invalid');
  }
}

export async function processPdf(
  id: string,
  inputs: Input[],
  options: Options = {},
  progress: (done: number, total: number) => void = () => {}
): Promise<Output[]> {
  if (!inputs.length || inputs.length > MAX_FILES || inputs.reduce((n, f) => n + f.data.length, 0) > MAX_BYTES) {
    throw Error('size');
  }
  const output = (data: Uint8Array, name = 'vivatools.pdf', unchanged = false): Output => ({
    data,
    name,
    type: 'application/pdf',
    unchanged,
  });

  if (id === 'pdf-jpg-to-pdf') {
    const mode: JpgMode = options.jpgMode === 'separate' ? 'separate' : 'combine';
    const pageSize: JpgPageSize = options.pageSize ?? 'fit';
    const orientation: JpgOrientation = options.orientation ?? 'auto';
    const margin = options.margin ?? 0;

    if (mode === 'separate') {
      const results: Output[] = [];
      for (let i = 0; i < inputs.length; i++) {
        const bytes = inputs[i].data;
        if (bytes[0] !== 255 || bytes[1] !== 216) throw Error('jpeg');
        const doc = await PDFDocument.create();
        let image;
        try {
          image = await doc.embedJpg(bytes);
        } catch {
          throw Error('jpeg');
        }
        if (image.width * image.height > 24000000) throw Error('size');
        const exif = readJpegExifOrientation(bytes);
        drawJpgOnPage(doc, image, pageSize, orientation, margin, exif);
        const name = `${String(i + 1).padStart(2, '0')}-${sanitizeStem(inputs[i].name, `image-${i + 1}`)}.pdf`;
        results.push(output(await doc.save(), name));
        progress(i + 1, inputs.length);
      }
      return results;
    }

    const doc = await PDFDocument.create();
    for (let i = 0; i < inputs.length; i++) {
      const bytes = inputs[i].data;
      if (bytes[0] !== 255 || bytes[1] !== 216) throw Error('jpeg');
      let image;
      try {
        image = await doc.embedJpg(bytes);
      } catch {
        throw Error('jpeg');
      }
      if (image.width * image.height > 24000000) throw Error('size');
      const exif = readJpegExifOrientation(bytes);
      drawJpgOnPage(doc, image, pageSize, orientation, margin, exif);
      progress(i + 1, inputs.length);
    }
    return [output(await doc.save(), 'images.pdf')];
  }

  const docs = [];
  for (const f of inputs) docs.push(await load(f.data));
  if (docs.reduce((n, d) => n + d.getPageCount(), 0) > MAX_PAGES) throw Error('pages');

  if (id === 'pdf-merge') {
    if (docs.length < 2) throw Error('multiple');
    const result = await PDFDocument.create();
    for (let i = 0; i < docs.length; i++) {
      for (const page of await result.copyPages(docs[i], docs[i].getPageIndices())) {
        result.addPage(page);
      }
      progress(i + 1, docs.length);
    }
    return [output(await result.save(), 'merged.pdf')];
  }

  if (inputs.length !== 1) throw Error('single');
  const doc = docs[0];
  const pages = selected(options.pages, doc.getPageCount());

  if (id === 'pdf-compress-basic') {
    const level: CompressLevel = options.compressLevel ?? 'low';
    if (level === 'balanced') {
      doc.setTitle('');
      doc.setAuthor('');
      doc.setSubject('');
      doc.setKeywords([]);
      doc.setCreator('');
      doc.setProducer('');
    }
    const optimized = await doc.save({
      useObjectStreams: true,
      addDefaultPage: false,
      updateFieldAppearances: false,
    });
    progress(1, 1);
    return [
      optimized.length < inputs[0].data.length
        ? output(optimized, 'optimized.pdf')
        : output(inputs[0].data.slice(), 'original.pdf', true),
    ];
  }

  if (id === 'pdf-split') {
    const results = [];
    for (let i = 0; i < pages.length; i++) {
      const result = await PDFDocument.create();
      const [page] = await result.copyPages(doc, [pages[i]]);
      result.addPage(page);
      results.push(output(await result.save(), `page-${pages[i] + 1}.pdf`));
      progress(i + 1, pages.length);
    }
    return results;
  }

  if (['pdf-organize', 'pdf-extract-pages', 'pdf-delete-pages'].includes(id)) {
    const indices =
      id === 'pdf-delete-pages' ? doc.getPageIndices().filter(i => !pages.includes(i)) : pages;
    if (!indices.length) throw Error('empty');
    const result = await PDFDocument.create();
    for (const page of await result.copyPages(doc, indices)) result.addPage(page);
    progress(indices.length, indices.length);
    return [output(await result.save(), `${id.slice(4)}.pdf`)];
  }

  if (id === 'pdf-rotate') {
    if (![90, 180, 270].includes(options.angle ?? 90)) throw Error('options');
    for (const i of pages) {
      doc.getPage(i).setRotation(degrees((doc.getPage(i).getRotation().angle + (options.angle ?? 90)) % 360));
    }
  } else if (id === 'pdf-watermark' || id === 'pdf-page-numbers') {
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const text = options.text?.trim() || '';
    if (id === 'pdf-watermark' && (!text || text.length > 100 || /[^\x20-\x7e]/.test(text))) {
      throw Error('text');
    }
    if (
      id === 'pdf-page-numbers' &&
      (!Number.isInteger(options.start ?? 1) || (options.start ?? 1) < 1 || (options.start ?? 1) > 999999)
    ) {
      throw Error('options');
    }
    for (let n = 0; n < pages.length; n++) {
      const page = doc.getPage(pages[n]);
      const { x, y, width, height } = page.getCropBox();
      const rotation = ((page.getRotation().angle % 360) + 360) % 360;
      const w = rotation % 180 ? height : width;
      const h = rotation % 180 ? width : height;
      const value = id === 'pdf-watermark' ? text : String((options.start ?? 1) + n);
      const size = Math.min(
        id === 'pdf-watermark' ? 36 : 12,
        (w * 0.8) / Math.max(font.widthOfTextAtSize(value, 1), 1),
        h / 5
      );
      const dx = (w - font.widthOfTextAtSize(value, size)) / 2;
      const dy = id === 'pdf-watermark' ? h / 2 : Math.min(20, h / 10);
      let px = x + dx;
      let py = y + dy;
      if (rotation === 90) {
        px = x + width - dy;
        py = y + dx;
      } else if (rotation === 180) {
        px = x + width - dx;
        py = y + height - dy;
      } else if (rotation === 270) {
        px = x + dy;
        py = y + height - dx;
      }
      page.drawText(value, {
        x: px,
        y: py,
        font,
        size,
        rotate: degrees(rotation),
        color: rgb(0.25, 0.3, 0.4),
        opacity: id === 'pdf-watermark' ? 0.3 : 1,
      });
      progress(n + 1, pages.length);
    }
  } else {
    throw Error('unsupported');
  }

  progress(pages.length, pages.length);
  return [output(await doc.save(), `${id.slice(4)}.pdf`)];
}
