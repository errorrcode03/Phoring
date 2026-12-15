import sharp from 'sharp';
import { access, copyFile, mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const source = (name) => path.join(root, name);
const output = path.join(root, 'public', 'images');
await mkdir(output, { recursive: true });

const exists = async (file) => {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
};

const logo = source('WhatsApp Image 2026-12-04 at 10.42.08 PM.jpeg');
const room = source('WhatsApp Image 2026-12-04 at 10.41.22 PM.jpeg');

// Keep the supplied logo itself as the full loading-screen asset.
if (await exists(logo)) {
  await copyFile(logo, path.join(output, 'phoring-logo.jpeg'));

  // Square brand mark cropped from the supplied logo for the header and favicon.
  const mark = sharp(logo).extract({ left: 328, top: 0, width: 844, height: 844 });
  await mark.clone().resize(320, 320).webp({ quality: 90 }).toFile(path.join(output, 'phoring-mark.webp'));
  await mark.clone().resize(180, 180).png().toFile(path.join(root, 'public', 'apple-touch-icon.png'));
  // A 192px square export gives search engines a larger, crisper favicon source.
  await mark.clone().resize(192, 192).png().toFile(path.join(root, 'public', 'favicon.png'));
} else {
  console.warn('Skipping logo derivatives: source image not found.');
}

// Responsive interior crops for the full-bleed hero and the visit panel.
if (await exists(room)) {
  for (const width of [800, 1200, 1773]) {
    await sharp(room)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 82, effort: 5 })
      .toFile(path.join(output, `phoring-room-${width}.webp`));
  }
} else {
  console.warn('Skipping room derivatives: source image not found.');
}

// Visit slideshow photos. The supplied JPEGs stay untouched; these WebP copies
// are the responsive assets the carousel loads.
const visitPhotos = [
  ['mug', 'WhatsApp Image 2026-12-04 at 11.51.27 PM.jpeg'],
  ['mural', 'WhatsApp Image 2026-12-04 at 11.51.27 PM (1).jpeg'],
  ['sunflowers', 'WhatsApp Image 2026-12-04 at 11.51.28 PM.jpeg'],
  ['pav-bhaji', 'WhatsApp Image 2026-12-04 at 11.51.28 PM (1).jpeg'],
  ['pasta', 'WhatsApp Image 2026-12-06 at 10.40.40 PM.jpeg'],
  ['blue-drink', 'WhatsApp Image 2026-12-04 at 11.51.29 PM.jpeg'],
  ['buddha-drink', 'WhatsApp Image 2026-12-04 at 11.51.29 PM (1).jpeg'],
];

for (const [name, file] of visitPhotos) {
  const input = source(file);

  if (!(await exists(input))) {
    console.warn(`Skipping ${name}: source image not found.`);
    continue;
  }

  const image = sharp(input);
  const { width = 0 } = await image.metadata();
  const widths = [...new Set([640, Math.min(width, 1080)])].filter(
    (size) => size > 0 && size <= width,
  );

  for (const size of widths) {
    await image
      .clone()
      .resize({ width: size, withoutEnlargement: true })
      .webp({ quality: 82, effort: 5 })
      .toFile(path.join(output, `phoring-visit-${name}-${size}.webp`));
  }
}

// Official Google brand assets, downloaded unchanged from Google's own static
// asset host (https://www.gstatic.com/images/branding/). The files in
// scripts/google-assets are the originals, so this step needs no network access;
// it only writes the PNG copies the site serves. Do not redraw or recolour them.
const googleAssets = [
  ['googleg_standard_color_128dp.png', 'google-g.png'],
  ['googlelogo_color_272x92dp.png', 'google-logo.png'],
];

for (const [original, served] of googleAssets) {
  const source = path.join(root, 'scripts', 'google-assets', original);

  if (!(await exists(source))) {
    console.warn(`Skipping ${served}: original Google asset not found.`);
    continue;
  }

  await copyFile(source, path.join(output, served));
}

for (const name of ['google-g', 'google-logo']) {
  const input = path.join(output, `${name}.png`);

  if (!(await exists(input))) {
    console.warn(`Skipping ${name}.webp: PNG not found.`);
    continue;
  }

  // Lossless keeps the logo edges and brand colours exact.
  await sharp(await readFile(input)).webp({ lossless: true, effort: 6 }).toFile(
    path.join(output, `${name}.webp`),
  );
}

console.log('Prepared web images in public/images');
