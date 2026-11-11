#!/usr/bin/env node
/**
 * build-pdf — zero-dep генератор простого текстового PDF (A4, Helvetica, Latin-1).
 *
 * Использование:
 *   node build-pdf.mjs --out отчёт.pdf [--title "Заголовок"] [--body "строка1\nстрока2"]  # или строки в stdin
 *   node build-pdf.mjs --selftest
 *
 * ЧЕСТНОЕ ОГРАНИЧЕНИЕ: встроенный шрифт Helvetica без встраивания → только Latin-1.
 * Не-Latin1 символы (включая кириллицу) заменяются на '?', выводится предупреждение
 * (для русскоязычных PDF — см. references/04-pdf.md, раздел «Кириллица»).
 * Коды выхода: 0 — ок; 2 — ошибка использования.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const A4 = { w: 595, h: 842 };
const MARGIN = 72, FONT_SIZE = 12, LEADING = 16;
const LINES_PER_PAGE = Math.floor((A4.h - 2 * MARGIN) / LEADING);

function toLatin1(s) {
  let replaced = 0;
  const out = [...String(s)].map(ch => {
    const code = ch.codePointAt(0);
    if (code <= 0xFF) return ch;
    replaced++;
    return '?';
  }).join('');
  return { text: out, replaced };
}
const pdfEscape = s => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

export function buildPdf({ title = 'Отчёт', body }) {
  const rawLines = String(body ?? '').split('\n');
  const allLines = [`# ${title}`, '', ...rawLines];
  let replacedTotal = 0;
  const chunks = [];
  for (let i = 0; i < allLines.length; i += LINES_PER_PAGE) chunks.push(allLines.slice(i, i + LINES_PER_PAGE));

  const pageCount = chunks.length;
  const pageIds = chunks.map((_, i) => 3 + i * 2);
  const fontId = 3 + pageCount * 2;

  // Собираем объекты: 1 Catalog, 2 Pages, затем на каждую страницу (Page, Contents), затем Font.
  const objects = [];
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>`;
  chunks.forEach((lines, i) => {
    const pid = pageIds[i], cid = pid + 1;
    const contentLines = lines.map(l => {
      const t = l.startsWith('# ') ? l.slice(2).toUpperCase() : l;
      const { text, replaced } = toLatin1(t);
      replacedTotal += replaced;
      return pdfEscape(text);
    });
    const stream = `BT /F1 ${FONT_SIZE} Tf ${MARGIN} ${A4.h - MARGIN} Td ${LEADING} TL\n${contentLines.map(l => `(${l}) Tj\nT*`).join('\n')}\nET`;
    objects[pid] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4.w} ${A4.h}] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${cid} 0 R >>`;
    objects[cid] = `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`;
  });
  objects[fontId] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';

  // Сборка с подсчётом байтовых смещений
  let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets = [];
  for (let id = 1; id <= fontId; id++) {
    if (!objects[id]) throw new Error(`пропущен объект ${id}`);
    offsets[id] = Buffer.byteLength(out, 'latin1');
    out += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xrefStart = Buffer.byteLength(out, 'latin1');
  out += `xref\n0 ${fontId + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= fontId; id++) out += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  out += `trailer\n<< /Size ${fontId + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return { buffer: Buffer.from(out, 'latin1'), replacedTotal, pageCount };
}

const args = process.argv.slice(2);
if (args.includes('--selftest')) {
  try {
    const { buffer, replacedTotal, pageCount } = buildPdf({ title: 'Selftest', body: 'Alpha line\nBeta line' });
    const head = buffer.subarray(0, 8).toString('latin1');
    const ok = head.startsWith('%PDF-1.4') && buffer.includes('startxref') && buffer.includes('/Type /Catalog');
    const tmp = path.join(os.tmpdir(), `pdf-selftest-${process.pid}.pdf`);
    fs.writeFileSync(tmp, buffer);
    console.log(ok ? `PDF-SELFTEST ok: ${pageCount} стр., ${buffer.length} байт (${tmp})` : 'PDF-SELFTEST FAIL');
    process.exit(ok ? 0 : 1);
  } catch (e) { console.error(`PDF-SELFTEST FAIL: ${e.message}`); process.exit(1); }
}
const get = f => { const i = args.indexOf(f); return i !== -1 ? args[i + 1] : undefined; };
const out = get('--out');
if (!out) { console.error('Использование: build-pdf.mjs --out <file.pdf> [--title T] [--body S]  (или строки в stdin)'); process.exit(2); }
let body = get('--body');
if (!body) body = fs.readFileSync(0, 'utf8');
try {
  const { buffer, replacedTotal, pageCount } = buildPdf({ title: get('--title') || 'Отчёт', body });
  fs.writeFileSync(out, buffer);
  if (replacedTotal > 0) console.error(`предупреждение: ${replacedTotal} не-Latin1 символов заменено на «?» (кириллица без встраивания шрифта; см. references/04-pdf.md)`);
  console.log(`Готово: ${out} (${pageCount} стр., ${buffer.length} байт)`);
} catch (e) { console.error(`build-pdf: ${e.message}`); process.exit(1); }
