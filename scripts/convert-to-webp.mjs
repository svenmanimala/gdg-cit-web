import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const SCAN_DIRS = ['public/assets/aistudio', 'src/assets/images'];
const IMAGE_RE = /\.(jpe?g|png|webp)$/i;
const LOGO_PREFIXES = ['blearn_', 'infoavana_', 'bg_thub_', 'magj_', 'ieee_'];
const EVENT_PREFIXES = ['event_'];

const PORTRAIT_MAX_DIM = 720;
const EVENT_MAX_DIM = 1280;
const WEBP_QUALITY = 80;

async function collectImages(dir) {
  const results = [];
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch (err) {
    if (err && err.code === 'ENOENT') return results;
    throw err;
  }

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectImages(fullPath)));
    } else if (entry.isFile() && IMAGE_RE.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

async function run() {
  const files = [];
  for (const rel of SCAN_DIRS) {
    files.push(...(await collectImages(path.join(ROOT, rel))));
  }

  if (files.length === 0) {
    console.log('No image files found.');
    return;
  }

  let totalBefore = 0;
  let totalAfter = 0;
  let processed = 0;

  for (const inputPath of files.sort()) {
    const baseName = path.basename(inputPath);
    const isSponsorLogo = LOGO_PREFIXES.some((p) => baseName.startsWith(p));
    if (isSponsorLogo) {
      continue;
    }

    const isEventImg = EVENT_PREFIXES.some((p) => baseName.startsWith(p));
    const maxDim = isEventImg ? EVENT_MAX_DIM : PORTRAIT_MAX_DIM;
    const outputPath = inputPath.replace(IMAGE_RE, '.webp');
    const tempPath = `${outputPath}.tmp.webp`;

    const beforeStat = await fs.stat(inputPath);
    const meta = await sharp(inputPath).metadata();
    const needsResize =
      (meta.width ?? 0) > maxDim || (meta.height ?? 0) > maxDim;
    const isAlreadyWebp = /\.webp$/i.test(inputPath);

    // Skip already-compact WebP files that are within dimension bounds
    if (isAlreadyWebp && !needsResize && beforeStat.size < 90 * 1024) {
      totalBefore += beforeStat.size;
      totalAfter += beforeStat.size;
      continue;
    }

    let pipeline = sharp(inputPath).rotate();
    if (needsResize) {
      pipeline = pipeline.resize({
        width: maxDim,
        height: maxDim,
        fit: 'inside',
        withoutEnlargement: true,
      });
    }

    await pipeline.webp({ quality: WEBP_QUALITY, effort: 6 }).toFile(tempPath);

    const afterStat = await fs.stat(tempPath);
    if (afterStat.size <= 0) {
      await fs.unlink(tempPath).catch(() => {});
      throw new Error(`Generated empty WebP file: ${outputPath}`);
    }

    // If re-encoding an existing WebP didn't resize and didn't save bytes, keep original
    if (isAlreadyWebp && !needsResize && afterStat.size >= beforeStat.size) {
      await fs.unlink(tempPath);
      totalBefore += beforeStat.size;
      totalAfter += beforeStat.size;
      continue;
    }

    await fs.rename(tempPath, outputPath);
    if (inputPath !== outputPath) {
      await fs.unlink(inputPath);
    }

    totalBefore += beforeStat.size;
    totalAfter += afterStat.size;
    processed += 1;

    const relIn = path.relative(ROOT, inputPath);
    const relOut = path.relative(ROOT, outputPath);
    console.log(
      `Optimized: ${relIn} (${(beforeStat.size / 1024).toFixed(1)} KB, ${meta.width}x${meta.height}) -> ${relOut} (${(afterStat.size / 1024).toFixed(1)} KB)`
    );
  }

  const savedPct =
    totalBefore > 0
      ? (((totalBefore - totalAfter) / totalBefore) * 100).toFixed(1)
      : '0.0';
  console.log(
    `\nDone: ${processed} images optimized to WebP (max ${PORTRAIT_MAX_DIM}px portraits, ${WEBP_QUALITY}% quality). Total tracked: ${(totalBefore / 1024).toFixed(1)} KB -> ${(totalAfter / 1024).toFixed(1)} KB (-${savedPct}%).`
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
