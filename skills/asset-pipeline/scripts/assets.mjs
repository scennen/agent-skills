#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const isCheck = args.includes('--check');
const allowMissing = args.includes('--allow-missing');
const licenseIdx = args.indexOf('--license');
const cliLicense = licenseIdx !== -1 ? args[licenseIdx + 1] : '';
const rawDirArg = args.find(a => !a.startsWith('--') && a !== cliLicense) ?? 'assets/raw';
const outDir = 'assets/optimized';
const manifestPath = 'assets/manifest.json';

const SIZES = [480, 960, 1600];
const BUDGETS = {
  hero: 150 * 1024,
  card: 60 * 1024,
  thumb: 30 * 1024
};

if (isCheck) {
  console.log('🔍 Checking media assets against manifest...');
  if (!fs.existsSync(manifestPath)) {
    console.log('ℹ️ No assets/manifest.json found (project has no local media assets).');
    process.exit(0);
  }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    console.error(`❌ Failed to read ${manifestPath}: ${err.message}`);
    process.exit(1);
  }

  let errors = 0;
  for (const [key, item] of Object.entries(manifest)) {
    if (!item.alt || item.alt.trim().length === 0) {
      console.error(`❌ [${key}] Missing required alt text`);
      errors++;
    }
    if (!item.license || item.license.trim().length === 0 || /(?:\[УТОЧНИТЬ|\[CLARIFY)/i.test(item.license)) {
      console.error(`❌ [${key}] Missing verified license (license: Unsplash / Pexels / CC0 / Own)`);
      errors++;
    }
    const checkPaths = [item.filePath, ...(Array.isArray(item.outputs) ? item.outputs : [])].filter(Boolean);
    for (const p of checkPaths) {
      if (fs.existsSync(p)) {
        const size = fs.statSync(p).size;
        const budget = BUDGETS[item.role] || BUDGETS.card;
        if (size > budget) {
          console.error(`❌ [${key}] Size of ${p} (${(size / 1024).toFixed(1)} KB) exceeds ${item.role || 'card'} budget (${budget / 1024} KB)`);
          errors++;
        }
      }
    }
  }

  if (errors > 0) {
    console.error(`💥 Found ${errors} media manifest violation(s).`);
    process.exit(1);
  }

  console.log(`✅ Manifest verified: ${Object.keys(manifest).length} media asset(s) comply with standards.`);
  process.exit(0);
}

async function processImages() {
  let sharp;
  try {
    const sharpModule = await import('sharp');
    sharp = sharpModule.default || sharpModule;
  } catch (err) {
    console.error('❌ Package sharp is not installed in the current environment.');
    console.error('Install dependencies to generate AVIF and WebP variants:');
    console.error('  cd skills/asset-pipeline && npm install\n');
    process.exit(allowMissing ? 0 : 1);
  }

  if (!fs.existsSync(rawDirArg)) {
    console.error(`❌ Source image directory not found: ${rawDirArg}`);
    process.exit(1);
  }

  fs.mkdirSync(outDir, { recursive: true });
  const files = fs.readdirSync(rawDirArg).filter(f => /\.(png|jpe?g|webp|tiff)$/i.test(f));
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};

  console.log(`🖼️ Processing ${files.length} image(s) into ${outDir}...`);

  for (const file of files) {
    const baseName = path.parse(file).name;
    const inputPath = path.join(rawDirArg, file);
    const meta = await sharp(inputPath).metadata();
    const outputs = [];

    for (const width of SIZES) {
      if (meta.width && meta.width < width) continue;

      const outAvif = path.join(outDir, `${baseName}-${width}.avif`);
      const outWebp = path.join(outDir, `${baseName}-${width}.webp`);

      await sharp(inputPath)
        .resize({ width, withoutEnlargement: true })
        .avif({ quality: 50 })
        .toFile(outAvif);

      await sharp(inputPath)
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 75 })
        .toFile(outWebp);

      outputs.push(outAvif, outWebp);
    }

    const defaultRole = baseName.includes('hero') ? 'hero' : (baseName.includes('thumb') ? 'thumb' : 'card');
    manifest[baseName] = manifest[baseName] || {
      role: defaultRole,
      width: meta.width,
      height: meta.height,
      alt: '',
      license: cliLicense || '',
      source: inputPath,
      filePath: outputs[0] || inputPath,
      outputs
    };
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`✅ Manifest saved: ${manifestPath}`);
}

processImages();
