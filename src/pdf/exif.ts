/**
 * Zero-dependency JPEG EXIF Orientation reader (APP1 TIFF tag 0x0112).
 * Returns values 1..8 (1 = normal). Never modifies or recompresses JPEG bytes.
 */
export function readJpegExifOrientation(bytes: Uint8Array): number {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return 1;
  let offset = 2;
  while (offset + 4 < bytes.length) {
    if (bytes[offset] !== 0xff) break;
    const marker = bytes[offset + 1];
    offset += 2;
    if (marker === 0xd9 || marker === 0xda) break; // EOI or SOS
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    const length = (bytes[offset] << 8) | bytes[offset + 1];
    if (length < 2 || offset + length > bytes.length) break;

    if (
      marker === 0xe1 &&
      length >= 16 &&
      bytes[offset + 2] === 0x45 && // E
      bytes[offset + 3] === 0x78 && // x
      bytes[offset + 4] === 0x69 && // i
      bytes[offset + 5] === 0x66 && // f
      bytes[offset + 6] === 0x00 &&
      bytes[offset + 7] === 0x00
    ) {
      const tiffStart = offset + 8;
      const little = bytes[tiffStart] === 0x49 && bytes[tiffStart + 1] === 0x49;
      const big = bytes[tiffStart] === 0x4d && bytes[tiffStart + 1] === 0x4d;
      if (!little && !big) return 1;

      const u16 = (pos: number) =>
        little ? bytes[pos] | (bytes[pos + 1] << 8) : (bytes[pos] << 8) | bytes[pos + 1];
      const u32 = (pos: number) =>
        little
          ? (bytes[pos] |
              (bytes[pos + 1] << 8) |
              (bytes[pos + 2] << 16) |
              (bytes[pos + 3] << 24)) >>> 0
          : ((bytes[pos] << 24) |
              (bytes[pos + 1] << 16) |
              (bytes[pos + 2] << 8) |
              bytes[pos + 3]) >>> 0;

      if (u16(tiffStart + 2) !== 0x002a) return 1;
      const ifdOffset = u32(tiffStart + 4);
      const dirStart = tiffStart + ifdOffset;
      if (dirStart + 2 > bytes.length) return 1;
      const entries = u16(dirStart);
      for (let i = 0; i < entries; i++) {
        const entry = dirStart + 2 + i * 12;
        if (entry + 12 > bytes.length) break;
        if (u16(entry) === 0x0112) {
          const val = u16(entry + 8);
          return val >= 1 && val <= 8 ? val : 1;
        }
      }
      return 1;
    }
    offset += length;
  }
  return 1;
}
