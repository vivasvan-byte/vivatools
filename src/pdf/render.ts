import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { MAX_RENDER_PIXELS, MAX_RENDER_SIDE } from './limits';

GlobalWorkerOptions.workerSrc = workerUrl;

export function openPdf(data: Uint8Array) {
  return getDocument({
    data: data.slice(),
    useSystemFonts: true,
    disableFontFace: false,
    cMapUrl: '/pdf-assets/cmaps/',
    cMapPacked: true,
    standardFontDataUrl: '/pdf-assets/standard_fonts/',
    wasmUrl: '/pdf-assets/wasm/',
  });
}

/**
 * Renders a PDF page directly at the exact requested scale (dpi / 72).
 * Never silently downscales — throws Error('memory') if browser/safety limits are exceeded.
 */
export async function renderPage(
  doc: Awaited<ReturnType<typeof openPdf>['promise']>,
  number: number,
  canvas: HTMLCanvasElement,
  scale: number
) {
  const page = await doc.getPage(number);
  const viewport = page.getViewport({ scale });
  const width = Math.ceil(viewport.width);
  const height = Math.ceil(viewport.height);

  if (width < 1 || height < 1 || width * height > MAX_RENDER_PIXELS || width > MAX_RENDER_SIDE || height > MAX_RENDER_SIDE) {
    page.cleanup();
    throw Error('memory');
  }

  canvas.width = width;
  canvas.height = height;
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = canvas.height = 0;
    page.cleanup();
    throw Error('memory');
  }

  const task = page.render({ canvas, viewport, background: 'rgb(255,255,255)' });
  return { task, page, width, height };
}
