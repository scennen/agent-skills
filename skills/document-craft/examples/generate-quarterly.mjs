#!/usr/bin/env node
/**
 * generate-quarterly — пример: единый источник данных → xlsx + docx + pptx + pdf.
 * Вымышленные данные; запуск: node examples/generate-quarterly.mjs <output-dir>
 */
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const scripts = p => path.join(here, '..', 'scripts', p);
const outDir = process.argv[2] || '/tmp/document-craft-demo';

const METRICS_CSV = 'показатель,квартал,значение\nвыручка,Q3,128400000\nотток,Q3,-3.1\nNPS,Q3,42\nвыручка,Q4,141900000\nотток,Q4,-2.4\nNPS,Q4,47';
const SLIDES = 'Итоги Q4|выручка +10.5% к Q3;отток улучшился на 0.7 п.п.\nРиски|зависимость от одного канала;найм 6 человек';
const DOC_BODY = '# Итоги Q4\nВыручка выросла на 10.5% к Q3.\n- Отток снизился до 2.4%\n- NPS вырос до 47';

execFileSync('mkdir', ['-p', outDir]);
execFileSync('node', [scripts('build-xlsx.mjs'), '--out', path.join(outDir, 'metrics.xlsx'), '--data', METRICS_CSV]);
execFileSync('node', [scripts('build-docx.mjs'), '--out', path.join(outDir, 'report.docx'), '--title', 'Итоги Q4', '--body', DOC_BODY]);
execFileSync('node', [scripts('build-pptx.mjs'), '--out', path.join(outDir, 'deck.pptx'), '--slides', SLIDES]);
execFileSync('node', [scripts('build-pdf.mjs'), '--out', path.join(outDir, 'report.pdf'), '--title', 'Quarterly report', '--body', 'Revenue 128.4M -> 141.9M\nChurn -3.1% -> -2.4%\nNPS 42 -> 47']);
console.log('Демо-документы в', outDir);
