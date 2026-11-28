#!/usr/bin/env node
/**
 * build-xlsx — zero-dep .xlsx generator from CSV data (single sheet, values and formulas).
 *
 * Usage:
 *   node build-xlsx.mjs --out report.xlsx [--title "Report"] [--sheet "Sheet1"] [--data "h1,h2\n1,2"]   # or CSV via stdin
 *   node build-xlsx.mjs --selftest
 *
 * Cell strings starting with "=" are written as formulas, not text.
 * Numbers are written as numbers; everything else as inline strings (Unicode).
 * Exit codes: 0 — ok; 2 — usage error.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeZip, assertZip, xmlEscape } from './lib/zip.mjs';

export function csvToRows(csv) {
  const rows = [];
  let field = '', row = [], inQuotes = false;
  const pushField = () => { row.push(field); field = ''; };
  const pushRow = () => { pushField(); rows.push(row); row = []; };
  for (let i = 0; i < csv.length; i++) {
    const ch = csv[i];
    if (inQuotes) {
      if (ch === '"') { if (csv[i + 1] === '"') { field += '"'; i++; } else inQuotes = false; }
      else field += ch;
      continue;
    }
    if (ch === '"') inQuotes = true;
    else if (ch === ',') pushField();
    else if (ch === '\n') pushRow();
    else if (ch === '\r') { /* skip */ }
    else field += ch;
  }
  if (field.length || row.length) pushRow();
  return rows;
}

export function buildXlsx({ title = 'Report', sheetName = 'Sheet1', csv }) {
  const rows = csvToRows(csv);
  if (rows.length === 0) throw new Error('empty data');
  const colName = i => { let s = '', n = i; do { s = String.fromCharCode(65 + (n % 26)) + s; n = Math.floor(n / 26) - 1; } while (n >= 0); return s; };
  const cellXml = (cell, r, c) => {
    const ref = `${colName(c)}${r}`;
    const v = String(cell ?? '');
    if (v.startsWith('=')) return `<c r="${ref}"><f>${xmlEscape(v.slice(1))}</f></c>`;
    if (v !== '' && !isNaN(Number(v)) && /^-?\d+([.,]\d+)?$/.test(v.trim())) return `<c r="${ref}"><v>${v.replace(',', '.')}</v></c>`;
    return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(v)}</t></is></c>`;
  };
  const sheetData = rows.map((row, i) => `<row r="${i + 1}">${row.map((cell, j) => cellXml(cell, i + 1, j)).join('')}</row>`).join('');
  const maxCol = colName(rows[0].length - 1);
  const dim = `A1:${maxCol}${rows.length}`;

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`;
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`;
  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xmlEscape(sheetName.slice(0, 31))}" sheetId="1" r:id="rId1"/></sheets></workbook>`;
  const wbRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`;
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="${dim}"/><sheetData>${sheetData}</sheetData></worksheet>`;

  return makeZip([
    { name: '[Content_Types].xml', data: contentTypes },
    { name: '_rels/.rels', data: rels },
    { name: 'xl/workbook.xml', data: workbook },
    { name: 'xl/_rels/workbook.xml.rels', data: wbRels },
    { name: 'xl/worksheets/sheet1.xml', data: sheet }
  ]);
}

const args = process.argv.slice(2);
if (args.includes('--selftest')) {
  try {
    const buf = buildXlsx({ title: 'Selftest', csv: 'item,price,qty\nCoffee,250,3\nTea,180,2\nTotal,,=SUM(B2:B3)' });
    assertZip(buf, ['xl/workbook.xml', 'xl/worksheets/sheet1.xml']);
    const tmp = path.join(os.tmpdir(), `xlsx-selftest-${process.pid}.xlsx`);
    fs.writeFileSync(tmp, buf);
    console.log(`XLSX-SELFTEST ok: PK zip, 3 rows, ${buf.length} bytes (${tmp})`);
    process.exit(0);
  } catch (e) { console.error(`XLSX-SELFTEST FAIL: ${e.message}`); process.exit(1); }
}
const get = f => { const i = args.indexOf(f); return i !== -1 ? args[i + 1] : undefined; };
const out = get('--out');
if (!out) { console.error('Usage: build-xlsx.mjs --out <file.xlsx> [--title T] [--sheet S] [--data CSV]  (or CSV via stdin)'); process.exit(2); }
let csv = get('--data');
if (!csv) csv = fs.readFileSync(0, 'utf8');
try {
  const buf = buildXlsx({ title: get('--title') || 'Report', sheetName: get('--sheet') || 'Sheet1', csv });
  fs.writeFileSync(out, buf);
  console.log(`Done: ${out} (${buf.length} bytes)`);
} catch (e) { console.error(`build-xlsx: ${e.message}`); process.exit(1); }
