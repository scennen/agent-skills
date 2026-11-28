#!/usr/bin/env node
/**
 * generate-quarterly — example: single data source -> xlsx + docx + pptx + pdf.
 * Fictional data; run: node examples/generate-quarterly.mjs <output-dir>
 */
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const scripts = p => path.join(here, '..', 'scripts', p);
const outDir = process.argv[2] || '/tmp/document-craft-demo';

const METRICS_CSV = 'metric,quarter,value\nrevenue,Q3,128400000\nchurn,Q3,-3.1\nNPS,Q3,42\nrevenue,Q4,141900000\nchurn,Q4,-2.4\nNPS,Q4,47';
const SLIDES = 'Q4 Results|revenue +10.5% vs Q3;churn improved by 0.7 pp\nRisks|single-channel dependency;hiring 6 engineers';
const DOC_BODY = '# Q4 Results\nRevenue grew 10.5% vs Q3.\n- Churn dropped to 2.4%\n- NPS rose to 47';

execFileSync('mkdir', ['-p', outDir]);
execFileSync('node', [scripts('build-xlsx.mjs'), '--out', path.join(outDir, 'metrics.xlsx'), '--data', METRICS_CSV]);
execFileSync('node', [scripts('build-docx.mjs'), '--out', path.join(outDir, 'report.docx'), '--title', 'Q4 Results', '--body', DOC_BODY]);
execFileSync('node', [scripts('build-pptx.mjs'), '--out', path.join(outDir, 'deck.pptx'), '--slides', SLIDES]);
execFileSync('node', [scripts('build-pdf.mjs'), '--out', path.join(outDir, 'report.pdf'), '--title', 'Quarterly report', '--body', 'Revenue 128.4M -> 141.9M\nChurn -3.1% -> -2.4%\nNPS 42 -> 47']);
console.log('Demo documents in', outDir);
