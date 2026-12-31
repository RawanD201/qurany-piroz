// Bytes made smaller by what every browser has (and node), and a .zip of them, which is what a Word file is.

async function through(pieces, how) {
  const stream = new Blob(pieces).stream().pipeThrough(new CompressionStream(how));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
export const deflated = (bytes) => through([bytes], 'deflate');

const CRC = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
export function crc(pieces) {
  let c = 0xffffffff;
  for (const bytes of pieces) for (let i = 0; i < bytes.length; i++) c = CRC[(c ^ bytes[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** files: [[name, text, or bytes, or a list of texts]] → the pieces of a .zip */
export async function zip(files, step = () => {}) {
  const out = [], list = [];
  const enc = new TextEncoder();
  let at = 0, size = 0;
  for (const [name, data] of files) {
    const pieces = (Array.isArray(data) ? data : [data]).map((x) => (typeof x === 'string' ? enc.encode(x) : x));
    const whole = pieces.reduce((n, x) => n + x.length, 0);
    const small = await through(pieces, 'deflate-raw');
    const title = enc.encode(name);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(8, 8, true);
    h.setUint16(10, 0, true); h.setUint16(12, 0x5d9f, true); // 31 December 2026
    h.setUint32(14, crc(pieces), true); h.setUint32(18, small.length, true); h.setUint32(22, whole, true); h.setUint16(26, title.length, true);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true);
    for (let i = 4; i < 30; i += 2) c.setUint16(i + 2, h.getUint16(i, true), true);
    c.setUint32(42, at, true);
    list.push(new Uint8Array(c.buffer), title); size += 46 + title.length;
    out.push(new Uint8Array(h.buffer), title, small); at += 30 + title.length + small.length;
    step();
  }
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  return [...out, ...list, new Uint8Array(e.buffer)];
}
