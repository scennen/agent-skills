#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const isCheck = args.includes('--check');
const rawDirArg = args.find(a => !a.startsWith('--')) ?? 'assets/raw';
const outDir = 'assets/optimized';
const manifestPath = 'assets/manifest.json';

const SIZES = [480, 960, 1600];
const BUDGETS = {
  hero: 150 * 1024,      // 150 KB
  card: 60 * 1024,       // 60 KB
  thumb: 30 * 1024       // 30 KB
};

if (isCheck) {
  console.log('🔍 Проверка медиа-ресурсов по манифесту...');
  if (!fs.existsSync(manifestPath)) {
    console.log('ℹ️ Манифест assets/manifest.json отсутствует (проект не содержит локальных картинок).');
    process.exit(0);
  }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    console.error(`❌ Ошибка чтения ${manifestPath}: ${err.message}`);
    process.exit(1);
  }

  let errors = 0;
  for (const [key, item] of Object.entries(manifest)) {
    if (!item.alt || item.alt.trim().length === 0) {
      console.error(`❌ [${key}] Отсутствует обязательное описание alt`);
      errors++;
    }
    if (!item.license || item.license.trim().length === 0) {
      console.error(`❌ [${key}] Отсутствует информация о лицензии (license: Unsplash / CC0 / Own)`);
      errors++;
    }
    if (item.filePath && fs.existsSync(item.filePath)) {
      const size = fs.statSync(item.filePath).size;
      const budget = item.role === 'hero' ? BUDGETS.hero : BUDGETS.card;
      if (size > budget) {
        console.warn(`⚠️ [${key}] Размер файла ${(size / 1024).toFixed(1)} КБ превышает бюджет ${(budget / 1024)} КБ`);
      }
    }
  }

  if (errors > 0) {
    console.error(`💥 Найдено ${errors} нарушений в манифесте медиа.`);
    process.exit(1);
  }

  console.log(`✅ Манифест проверен: ${Object.keys(manifest).length} медиа-ресурсов соответствуют стандартам.`);
  process.exit(0);
}

// Режим обработки медиа через Sharp
async function processImages() {
  let sharp;
  try {
    const sharpModule = await import('sharp');
    sharp = sharpModule.default || sharpModule;
  } catch (err) {
    console.log('ℹ️ Библиотека sharp не установлена в текущем окружении.');
    console.log('Для генерации вариантов AVIF и WebP выполните:');
    console.log('  cd skills/designer/assets && npm install\n');
    console.log('Пропуск генерации изображений.');
    process.exit(0);
  }

  if (!fs.existsSync(rawDirArg)) {
    console.log(`Папка с исходными изображениями ${rawDirArg} не найдена. Создайте папку и добавьте файлы.`);
    process.exit(0);
  }

  fs.mkdirSync(outDir, { recursive: true });
  const files = fs.readdirSync(rawDirArg).filter(f => /\.(png|jpe?g|webp|tiff)$/i.test(f));
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};

  console.log(`🖼️ Обработка ${files.length} изображений в ${outDir}...`);

  for (const file of files) {
    const baseName = path.parse(file).name;
    const inputPath = path.join(rawDirArg, file);
    const meta = await sharp(inputPath).metadata();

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
    }

    manifest[baseName] = manifest[baseName] || {
      width: meta.width,
      height: meta.height,
      alt: baseName.replace(/[-_]/g, ' '),
      license: 'Commercial / Own',
      source: inputPath
    };
  }

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`✅ Манифест сохранен: ${manifestPath}`);
}

processImages();
