/**
 * zip.mjs — минимальный zero-dep ZIP-писатель (deflate, UTF-8-имена, флаг 0x0800).
 * Используется генераторами документов (docx/xlsx/pptx = zip-контейнеры).
 */
import zlib from 'node:zlib';

const DOS_TIME = 0;
const DOS_DATE = (1 << 5) | 1; // 1980-01-01, 00:00:00 — детерминированный вывод

function u16(n) { const b = Buffer.alloc(2); b.writeUInt16LE(n, 0); return b; }
function u32(n) { const b = Buffer.alloc(4); b.writeUInt32LE(n >>> 0, 0); return b; }
function crc32(buf) { return zlib.crc32(buf) >>> 0; }

/**
 * @param {Array<{name: string, data: Buffer|string}>} entries
 * @returns {Buffer} содержимое .zip файла
 */
export function makeZip(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const raw = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data, 'utf8');
    const compressed = zlib.deflateRawSync(raw, { level: 9 });
    const crc = crc32(raw);

    const localHeader = Buffer.concat([
      u32(0x04034b50), u16(20), u16(0x0800), u16(8), u16(DOS_TIME), u16(DOS_DATE),
      u32(crc), u32(compressed.length), u32(raw.length), u16(nameBuf.length), u16(0),
      nameBuf
    ]);
    localParts.push(localHeader, compressed);

    const centralHeader = Buffer.concat([
      u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(8), u16(DOS_TIME), u16(DOS_DATE),
      u32(crc), u32(compressed.length), u32(raw.length), u16(nameBuf.length), u16(0), u16(0),
      u16(0), u16(0), u32(0), u32(offset),
      nameBuf
    ]);
    centralParts.push(centralHeader);

    offset += localHeader.length + compressed.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.concat([
    u32(0x06054b50), u16(0), u16(0), u16(entries.length), u16(entries.length),
    u32(centralDir.length), u32(offset), u16(0)
  ]);

  return Buffer.concat([...localParts, centralDir, eocd]);
}

/** Простая сверка: zip начинается с PK и содержит EOCD; именованные части присутствуют (поиск по сырым байтам). */
export function assertZip(buf, requiredNames) {
  if (buf.length < 22 || buf.readUInt32LE(0) !== 0x04034b50) throw new Error('не похоже на zip (нет локального заголовка PK)');
  const eocdSig = Buffer.from([0x50, 0x4b, 0x05, 0x06]);
  const idx = buf.lastIndexOf(eocdSig);
  if (idx === -1) throw new Error('нет EOCD — zip повреждён');
  for (const name of requiredNames) {
    if (!buf.includes(Buffer.from(name, 'utf8'))) throw new Error(`нет части ${name}`);
  }
}

export function xmlEscape(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}
