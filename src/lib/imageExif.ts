// Dependency-free JPEG APP1 (EXIF) + PNG header parser. Runs entirely on-device.

export interface MetaEntry { label: string; value: string }
export interface ImageMeta { kind: string; width: number; height: number; entries: MetaEntry[]; hasGps: boolean }

const TAGS: Record<number, string> = {
  0x010f: 'Camera make', 0x0110: 'Camera model', 0x0112: 'Orientation', 0x0131: 'Software',
  0x0132: 'Modified', 0x013b: 'Artist', 0x8298: 'Copyright',
  0x829a: 'Exposure time', 0x829d: 'F-number', 0x8827: 'ISO', 0x9003: 'Taken at',
  0x9004: 'Digitised at', 0x920a: 'Focal length', 0xa002: 'Pixel width', 0xa003: 'Pixel height',
  0xa405: 'Focal length (35mm)', 0x9207: 'Metering mode', 0x9209: 'Flash',
  0x011a: 'X resolution', 0x011b: 'Y resolution', 0x8769: 'ExifIFD', 0x8825: 'GPS IFD',
};

export function parseImage(buf: ArrayBuffer): ImageMeta {
  const b = new Uint8Array(buf);
  if (b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return parsePng(b);
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) return parseJpeg(b);
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return { kind: 'GIF', width: b[6] | (b[7] << 8), height: b[8] | (b[9] << 8), entries: [], hasGps: false };
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46) return { kind: 'WEBP (RIFF)', width: 0, height: 0, entries: [{ label: 'Note', value: 'RIFF container detected; deep parsing not included.' }], hasGps: false };
  throw new Error('Not a recognised image file (JPEG / PNG / GIF supported).');
}

function parsePng(b: Uint8Array): ImageMeta {
  if (b.length < 29) throw new Error('PNG file truncated before IHDR header.');
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const width = dv.getUint32(16), height = dv.getUint32(20);
  const bitDepth = b[24], colorType = b[25];
  const ctName = ['Grayscale', '', 'RGB', 'Palette', 'Grayscale + alpha', '', 'RGBA'][colorType] ?? `type ${colorType}`;
  const entries: MetaEntry[] = [
    { label: 'Bit depth', value: `${bitDepth}-bit` },
    { label: 'Colour type', value: ctName },
    { label: 'Interlace', value: b[28] ? 'Adam7' : 'None' },
  ];
  let off = 8, chunks = 0;
  const texts: string[] = [];
  while (off + 8 <= b.length && chunks < 64) {
    const len = dv.getUint32(off);
    const type = String.fromCharCode(b[off + 4], b[off + 5], b[off + 6], b[off + 7]);
    chunks++;
    if (type === 'tEXt' && len < 8000) {
      const raw = new TextDecoder('latin1').decode(b.subarray(off + 8, off + 8 + Math.min(len, 300)));
      texts.push(raw.replace('\u0000', ': '));
    }
    if (type === 'pHYs' && len === 9) {
      const px = dv.getUint32(off + 8), py = dv.getUint32(off + 12);
      if (b[off + 16] === 1) entries.push({ label: 'Pixel density', value: `${Math.round(px * 0.0254)} × ${Math.round(py * 0.0254)} DPI` });
    }
    if (type === 'IEND') break;
    off += 12 + len;
  }
  entries.unshift({ label: 'Chunks', value: String(chunks) });
  for (const t of texts.slice(0, 8)) {
    const idx = t.indexOf(':');
    entries.push({ label: idx > 0 ? t.slice(0, idx) : 'Text', value: idx > 0 ? t.slice(idx + 1).trim() : t });
  }
  return { kind: 'PNG', width, height, entries, hasGps: false };
}

function parseJpeg(b: Uint8Array): ImageMeta {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let off = 2, width = 0, height = 0;
  const entries: MetaEntry[] = [];
  let hasGps = false;
  while (off + 4 < b.length) {
    if (b[off] !== 0xff) { off++; continue; }
    const marker = b[off + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { off += 2; continue; }
    const len = dv.getUint16(off + 2);
    if (len < 2 || off + 2 + len > b.length) break;
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc && off + 9 <= b.length) {
      height = dv.getUint16(off + 5); width = dv.getUint16(off + 7);
    }
    if (marker === 0xe1 && len > 8) {
      const sig = String.fromCharCode(b[off + 4], b[off + 5], b[off + 6], b[off + 7]);
      if (sig === 'Exif') {
        try {
          const res = parseTiff(dv, off + 10);
          entries.push(...res.entries); hasGps = res.hasGps;
        } catch { entries.push({ label: 'EXIF', value: 'Present but could not be parsed' }); }
      }
    }
    if (marker === 0xda) break; // start of scan
    off += 2 + len;
  }
  return { kind: 'JPEG', width, height, entries, hasGps };
}

function parseTiff(dv: DataView, tiff: number): { entries: MetaEntry[]; hasGps: boolean } {
  const little = dv.getUint16(tiff) === 0x4949;
  const g16 = (o: number) => dv.getUint16(tiff + o, little);
  const g32 = (o: number) => dv.getUint32(tiff + o, little);
  if (g16(2) !== 42) throw new Error('bad tiff');
  const entries: MetaEntry[] = [];
  let hasGps = false;
  let gpsLat = '', gpsLon = '';

  const readIfd = (offset: number, isGps: boolean, depth: number) => {
    if (depth > 3 || offset <= 0 || tiff + offset + 2 > dv.byteLength) return;
    const count = g16(offset);
    for (let i = 0; i < Math.min(count, 128); i++) {
      const e = offset + 2 + i * 12;
      const tag = g16(e), type = g16(e + 2), num = g32(e + 4);
      const valOff = num * typeSize(type) > 4 ? g32(e + 8) : e + 8;
      if (!isGps && (tag === 0x8769)) { readIfd(g32(e + 8), false, depth + 1); continue; }
      if (!isGps && tag === 0x8825) { readIfd(g32(e + 8), true, depth + 1); hasGps = true; continue; }
      const value = readValue(dv, tiff, valOff, type, num, little);
      if (value == null) continue;
      if (isGps) {
        if (tag === 2) gpsLat = value + ' ' + readValue(dv, tiff, valOff, 2, 2, little);
        if (tag === 1 || tag === 3) { if (tag === 1) gpsLat = value; }
        if (tag === 4) gpsLon = value;
        if (tag === 2 || tag === 4) {
          const refEntryOff = e; void refEntryOff;
        }
        const name = tag === 1 ? 'GPS lat ref' : tag === 2 ? 'GPS latitude' : tag === 3 ? 'GPS lon ref' : tag === 4 ? 'GPS longitude' : tag === 6 ? 'GPS altitude' : null;
        if (name) entries.push({ label: name, value });
      } else if (TAGS[tag]) {
        entries.push({ label: TAGS[tag], value });
      }
    }
  };
  readIfd(g32(4), false, 0);
  void gpsLat; void gpsLon;
  return { entries, hasGps };
}

function typeSize(t: number): number {
  return t === 1 || t === 2 || t === 7 ? 1 : t === 3 ? 2 : t === 4 || t === 9 ? 4 : t === 5 || t === 10 ? 8 : 1;
}
function readValue(dv: DataView, tiff: number, off: number, type: number, num: number, little: boolean): string | null {
  try {
    if (tiff + off >= dv.byteLength) return null;
    if (type === 2) {
      let s = '';
      for (let i = 0; i < Math.min(num, 120); i++) {
        const c = dv.getUint8(tiff + off + i);
        if (c === 0) break;
        s += String.fromCharCode(c);
      }
      return s.trim() || null;
    }
    if (type === 3) {
      const vals: number[] = [];
      for (let i = 0; i < Math.min(num, 4); i++) vals.push(dv.getUint16(tiff + off + i * 2, little));
      return vals.join(', ');
    }
    if (type === 4) {
      const vals: number[] = [];
      for (let i = 0; i < Math.min(num, 4); i++) vals.push(dv.getUint32(tiff + off + i * 4, little));
      return vals.join(', ');
    }
    if (type === 5 || type === 10) {
      const vals: string[] = [];
      for (let i = 0; i < Math.min(num, 3); i++) {
        const n = type === 5 ? dv.getUint32(tiff + off + i * 8, little) : dv.getInt32(tiff + off + i * 8, little);
        const d = type === 5 ? dv.getUint32(tiff + off + i * 8 + 4, little) : dv.getInt32(tiff + off + i * 8 + 4, little);
        if (d === 0) { vals.push('0'); continue; }
        const v = n / d;
        vals.push(d > n && n === 1 ? `1/${d}` : (Math.round(v * 1000) / 1000).toString());
      }
      return vals.join(', ');
    }
    return null;
  } catch { return null; }
}