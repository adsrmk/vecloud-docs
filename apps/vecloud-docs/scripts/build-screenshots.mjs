import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import dimensions from '../lib/screenshot-dimensions.json' with { type: 'json' };
import {
  optimizedScreenshotRoot,
  screenshotWebpQuality,
  screenshotWidths,
} from '../lib/screenshot-variants.mjs';

const publicRoot = new URL('../public/', import.meta.url);
const output = new URL(optimizedScreenshotRoot.slice(1) + '/', publicRoot);
await mkdir(output, { recursive: true });
sharp.cache(false);
let count = 0;
let bytes = 0;
for (const [name, { width, height }] of Object.entries(dimensions)) {
  for (const theme of ['light', 'dark']) {
    const source = new URL(`screenshots/${name}-${theme}.jpg`, publicRoot);
    const image = sharp(fileURLToPath(source));
    const metadata = await image.metadata();
    if (metadata.width !== width || metadata.height !== height)
      throw new Error(`Unexpected screenshot dimensions: ${name}-${theme}`);
    for (const targetWidth of screenshotWidths(width)) {
      const path = new URL(`${name}-${theme}-${targetWidth}.webp`, output);
      const result = await image.clone().rotate()
        .resize({ width: targetWidth, withoutEnlargement: true })
        .webp({ quality: screenshotWebpQuality }).toFile(fileURLToPath(path));
      if (result.width !== targetWidth)
        throw new Error(`Unexpected WebP width: ${path.pathname}`);
      count++;
      bytes += result.size;
    }
  }
}
console.log(JSON.stringify({ screenshotVariants: count, bytes }));
