import sharp from 'sharp';
import path from 'node:path';
import { writeFileSync } from 'node:fs';

const src = path.resolve('public/resources/images/tampa-hero.jpg');
const outDir = path.resolve('public/resources/images');
const WIDTHS = [640, 1024, 1600, 2000];
const MAX_BYTES = 110 * 1024;
const MIN_BYTES = 40 * 1024;

const image = sharp(src);
const meta = await image.metadata();
const cropTop = Math.round((meta.height || 1600) * 0.16);
const cropped = sharp(src).extract({
  left: 0,
  top: cropTop,
  width: meta.width,
  height: (meta.height || 0) - cropTop,
});
const cropMeta = await cropped.metadata();
console.log(
  `Source ${meta.width}x${meta.height}; crop top ${cropTop}px -> ${cropMeta.width}x${cropMeta.height}`
);

async function encodeAtWidth(width, format) {
  const base = cropped.clone().resize({ width, withoutEnlargement: true });
  let quality = format === 'webp' ? 72 : 68;
  let buf;
  for (; quality >= 38; quality -= 4) {
    buf =
      format === 'webp'
        ? await base.clone().webp({ quality, effort: 6 }).toBuffer()
        : await base.clone().jpeg({ quality, mozjpeg: true }).toBuffer();
    if (buf.length <= MAX_BYTES) break;
  }
  if (buf.length < MIN_BYTES && quality < 80) {
    const bump = Math.min(82, quality + 8);
    buf =
      format === 'webp'
        ? await base.clone().webp({ quality: bump, effort: 6 }).toBuffer()
        : await base.clone().jpeg({ quality: bump, mozjpeg: true }).toBuffer();
    quality = bump;
  }
  const name = `tampa-hero-${width}.${format}`;
  writeFileSync(path.join(outDir, name), buf);
  console.log(`${name}  q=${quality}  ${(buf.length / 1024).toFixed(1)}KB`);
}

for (const width of WIDTHS) {
  await encodeAtWidth(width, 'webp');
  await encodeAtWidth(width, 'jpeg');
}
