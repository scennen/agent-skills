#!/usr/bin/env node
/**
 * build-docx — zero-dep генератор .docx из строк (заголовок + абзацы, Unicode).
 *
 * Использование:
 *   node build-docx.mjs --out отчёт.docx [--title "Заголовок"] [--body "строка1\nстрока2"]  # или строки в stdin
 *   node build-docx.mjs --selftest
 *
 * Первая строка body с префиксом "# " → стиль заголовка; "## " → подзаголовок; "- " → маркер списка.
 * Коды выхода: 0 — ок; 2 — ошибка использования.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { makeZip, assertZip, xmlEscape } from './lib/zip.mjs';

export function buildDocx({ title = 'Документ', body }) {
  const lines = String(body ?? '').split('\n').filter(l => l.length > 0);
  const paragraph = line => {
    if (line.startsWith('# ')) return `<w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="48"/></w:rPr><w:t xml:space="preserve">${xmlEscape(line.slice(2))}</w:t></w:r></w:p>`;
    if (line.startsWith('## ')) return `<w:p><w:pPr><w:pStyle w:val="Heading2"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="32"/></w:rPr><w:t xml:space="preserve">${xmlEscape(line.slice(3))}</w:t></w:r></w:p>`;
    if (line.startsWith('- ')) return `<w:p><w:pPr><w:ind w:left="360"/></w:pPr><w:r><w:t xml:space="preserve">• ${xmlEscape(line.slice(2))}</w:t></w:r></w:p>`;
    return `<w:p><w:r><w:t xml:space="preserve">${xmlEscape(line)}</w:t></w:r></w:p>`;
  };
  const titlePar = `<w:p><w:pPr><w:pStyle w:val="Title"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="56"/></w:rPr><w:t xml:space="preserve">${xmlEscape(title)}</w:t></w:r></w:p>`;
  const bodyXml = lines.map(paragraph).join('');

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`;
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;
  const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/></w:style><w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/></w:style></w:styles>`;
  const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${titlePar}${bodyXml}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:bottom="1134" w:left="1134" w:right="1134"/></w:sectPr></w:body></w:document>`;

  return makeZip([
    { name: '[Content_Types].xml', data: contentTypes },
    { name: '_rels/.rels', data: rels },
    { name: 'word/document.xml', data: document },
    { name: 'word/styles.xml', data: styles }
  ]);
}

const args = process.argv.slice(2);
if (args.includes('--selftest')) {
  try {
    const buf = buildDocx({ title: 'Selftest', body: '# Раздел\nОбычный абзац с кириллицей.\n- Пункт списка' });
    assertZip(buf, ['word/document.xml', 'word/styles.xml']);
    const tmp = path.join(os.tmpdir(), `docx-selftest-${process.pid}.docx`);
    fs.writeFileSync(tmp, buf);
    console.log(`DOCX-SELFTEST ok: PK zip, документ ${buf.length} байт (${tmp})`);
    process.exit(0);
  } catch (e) { console.error(`DOCX-SELFTEST FAIL: ${e.message}`); process.exit(1); }
}
const get = f => { const i = args.indexOf(f); return i !== -1 ? args[i + 1] : undefined; };
const out = get('--out');
if (!out) { console.error('Использование: build-docx.mjs --out <file.docx> [--title T] [--body S]  (или строки в stdin)'); process.exit(2); }
let body = get('--body');
if (!body) body = fs.readFileSync(0, 'utf8');
try {
  const buf = buildDocx({ title: get('--title') || 'Документ', body });
  fs.writeFileSync(out, buf);
  console.log(`Готово: ${out} (${buf.length} байт)`);
} catch (e) { console.error(`build-docx: ${e.message}`); process.exit(1); }
