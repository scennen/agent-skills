#!/usr/bin/env node
/**
 * build-pdf — zero-dep generator for simple text PDFs (A4, Helvetica, Latin-1).
 *
 * Usage:
 *   node build-pdf.mjs --out report.pdf [--title "Title"] [--body "line1\nline2"]  # or lines via stdin
 *   node build-pdf.mjs --selftest
 *
 * EXPLICIT LIMITATION: built-in Helvetica without embedding supports Latin-1 only.
 * Non-Latin1 characters (including Cyrillic) are replaced with '?' and a warning is printed
 * (for Cyrillic PDFs, see references/04-pdf.md).
 * Exit codes: 0 — ok; 2 — usage error.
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

export function buildPdf({ title = 'Report', body }) {
  const rawLines = String(body ?? '').split('\n');
  const allLines = [`# ${title}`, '', ...rawLines];
  let replacedTotal = 0;
  const chunks = [];
  for (let i = 0; i < allLines.length; i += LINES_PER_PAGE) chunks.push(allLines.slice(i, i + LINES_PER_PAGE));

  const pageCount = chunks.length;
  const pageIds = chunks.map((_, i) => 3 + i * 2);
  const fontId = 3 + pageCount * 2;

  // Build objects: 1 Catalog, 2 Pages, then per-page (Page, Contents), then Font.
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

  // Assemble with byte offset tracking
  let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets = [];
  for (let id = 1; id <= fontId; id++) {
    if (!objects[id]) throw new Error(`missing object ${id}`);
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
    console.log(ok ? `PDF-SELFTEST ok: ${pageCount} pages, ${buffer.length} bytes (${tmp})` : 'PDF-SELFTEST FAIL');
    process.exit(ok ? 0 : 1);
  } catch (e) { console.error(`PDF-SELFTEST FAIL: ${e.message}`); process.exit(1); }
}
const get = f => { const i = args.indexOf(f); return i !== -1 ? args[i + 1] : undefined; };
const out = get('--out');
if (!out) { console.error('Usage: build-pdf.mjs --out <file.pdf> [--title T] [--body S]  (or lines via stdin)'); process.exit(2); }
let body = get('--body');
if (!body) body = fs.readFileSync(0, 'utf8');
try {
  const { buffer, replacedTotal, pageCount } = buildPdf({ title: get('--title') || 'Report', body });
  fs.writeFileSync(out, buffer);
  if (replacedTotal > 0) console.error(`warning: ${replacedTotal} non-Latin1 characters replaced with '?' (Cyrillic requires font embedding; see references/04-pdf.md)`);
  console.log(`Done: ${out} (${pageCount} pages, ${buffer.length} bytes)`);
} catch (e) { console.error(`build-pdf: ${e.message}`); process.exit(1); }
