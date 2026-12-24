import sharp from 'sharp';
import path from 'node:path';

const src = path.resolve('public/resources/images/lyfestyle-logo.jpeg');
const dest = path.resolve('public/resources/images/lyfestyle-logo.png');

const { data, info } = await sharp(src).removeAlpha().raw().toBuffer({
  resolveWithObject: true,
});

const out = Buffer.alloc((info.width * info.height * 4) | 0);
const floor = 48;
const count = info.width * info.height;
const alpha = new Uint8Array(count);

for (let p = 0, i = 0; p < count; p += 1, i += info.channels) {
  const y = Math.max(data[i], data[i + 1], data[i + 2]);
  if (y <= floor) {
    alpha[p] = 0;
    continue;
  }
  const t = (y - floor) / (255 - floor);
  alpha[p] = Math.min(255, Math.round(t ** 2.2 * 255));
}

const choked = new Uint8Array(count);
for (let y = 0; y < info.height; y += 1) {
  for (let x = 0; x < info.width; x += 1) {
    const p = y * info.width + x;
    if (alpha[p] === 0) {
      choked[p] = 0;
      continue;
    }
    let min = alpha[p];
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= info.width || ny >= info.height) continue;
        min = Math.min(min, alpha[ny * info.width + nx]);
      }
    }
    choked[p] = min;
  }
}

for (let p = 0, o = 0; p < count; p += 1, o += 4) {
  out[o] = 255;
  out[o + 1] = 255;
  out[o + 2] = 255;
  out[o + 3] = choked[p];
}

await sharp(out, {
  raw: { width: info.width, height: info.height, channels: 4 },
})
  .resize(info.width * 2, info.height * 2, { kernel: 'lanczos3' })
  .png({ compressionLevel: 9 })
  .toFile(dest);

console.log(`Wrote ${dest} at ${info.width * 2}×${info.height * 2}`);
