export const MAX_BYTES = 40 * 1024 * 1024;
export const MAX_PIXELS = 12_000_000;
export const MAX_TOTAL_PIXELS = 24_000_000;
export const MAX_FILES = 20;
export type Format = 'image/png' | 'image/jpeg' | 'image/webp';
export type ImageInfo = { width: number; height: number; type: Format };
const ascii = (b: Uint8Array, start: number, length: number) => String.fromCharCode(...b.subarray(start, start + length));
export function dimensions(width: number, height: number) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > 8192 || height > 8192 || width * height > MAX_PIXELS) throw Error('dimensions');
}
export function pngChunks(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const chunks: { type: string; start: number; end: number }[] = [];
  let pos = 8;
  while (pos + 12 <= bytes.length) {
    const length = view.getUint32(pos); const end = pos + 12 + length;
    if (end > bytes.length) throw Error('invalid');
    const type = ascii(bytes, pos + 4, 4); chunks.push({ type, start: pos, end }); pos = end;
    if (type === 'IEND') { if (pos !== bytes.length) throw Error('invalid'); return chunks; }
  }
  throw Error('invalid');
}
export function inspectHeader(bytes: Uint8Array): ImageInfo {
  if (!bytes.length || bytes.length > MAX_BYTES) throw Error('size');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let width = 0, height = 0, type: Format;
  if (bytes.length >= 33 && bytes[0] === 137 && ascii(bytes, 1, 3) === 'PNG' && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10) {
    type = 'image/png'; const chunks = pngChunks(bytes);
    if (chunks[0]?.type !== 'IHDR' || view.getUint32(8) !== 13 || !chunks.some(c => c.type === 'IDAT')) throw Error('invalid');
    if (chunks.some(c => c.type === 'acTL')) throw Error('animated');
    width = view.getUint32(16); height = view.getUint32(20);
  } else if (bytes[0] === 255 && bytes[1] === 216) {
    type = 'image/jpeg'; let pos = 2;
    while (pos + 4 <= bytes.length) {
      if (bytes[pos++] !== 255) throw Error('invalid');
      while (bytes[pos] === 255) pos++;
      const marker = bytes[pos++]; if (marker === 218 || marker === 217) break;
      const length = view.getUint16(pos); if (length < 2 || pos + length > bytes.length) throw Error('invalid');
      if ([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker)) { if (length < 8) throw Error('invalid'); height = view.getUint16(pos + 3); width = view.getUint16(pos + 5); }
      pos += length;
    }
  } else if (bytes.length >= 30 && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') {
    type = 'image/webp'; if (view.getUint32(4, true) + 8 !== bytes.length) throw Error('invalid');
    for (let pos = 12; pos + 8 <= bytes.length;) {
      const chunk = ascii(bytes, pos, 4), length = view.getUint32(pos + 4, true), p = pos + 8;
      if (p + length > bytes.length) throw Error('invalid');
      if (chunk === 'ANIM' || chunk === 'ANMF') throw Error('animated');
      if (chunk === 'VP8X' && length >= 10) { if (bytes[p] & 2) throw Error('animated'); width = 1 + bytes[p+4] + (bytes[p+5]<<8) + (bytes[p+6]<<16); height = 1 + bytes[p+7] + (bytes[p+8]<<8) + (bytes[p+9]<<16); }
      if (!width && chunk === 'VP8 ' && length >= 10) { width = view.getUint16(p+6,true)&16383; height = view.getUint16(p+8,true)&16383; }
      if (!width && chunk === 'VP8L' && length >= 5 && bytes[p] === 47) { const bits = view.getUint32(p+1,true); width = (bits&16383)+1; height = ((bits>>>14)&16383)+1; }
      pos = p + length + (length % 2);
    }
  } else throw Error('format');
  dimensions(width, height); return { width, height, type };
}
/** Canvas PNG is RGB/RGBA. Retain only critical image chunks; reject unknown critical chunks. */
export function cleanPng(bytes: Uint8Array) {
  if (inspectHeader(bytes).type !== 'image/png') throw Error('metadata');
  const chunks = pngChunks(bytes); const keep = new Set(['IHDR','IDAT','IEND']);
  if (chunks.some(c => !keep.has(c.type) && c.type[0] === c.type[0].toUpperCase())) throw Error('metadata');
  const parts = [bytes.slice(0,8), ...chunks.filter(c => keep.has(c.type)).map(c => bytes.slice(c.start,c.end))];
  const result = new Uint8Array(parts.reduce((n,p) => n+p.length,0)); let offset = 0;
  for (const p of parts) { result.set(p,offset); offset += p.length; }
  if (pngChunks(result).some(c => !keep.has(c.type))) throw Error('metadata');
  return result;
}
export function safeName(value: string) {
  const result = value.trim().replace(/\.[a-z0-9]{2,5}$/i,'').replace(/[<>:"/\\|?*\x00-\x1f]/g,'-').replace(/[. ]+$/g,'').slice(0,80);
  if (!result || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(result)) return 'vivatools';
  return result;
}
