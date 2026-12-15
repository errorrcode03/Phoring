import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import QRCode from 'qrcode';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const output = path.join(root, 'public', 'images', 'phoring-google-qr.png');
const source = path.join(root, 'src', 'data', 'google-listing.json');
const { url } = JSON.parse(await readFile(source, 'utf8'));

if (typeof url !== 'string' || !url.startsWith('https://www.google.com/maps/place/')) {
  throw new Error('src/data/google-listing.json does not contain the verified Maps listing URL.');
}

await mkdir(path.dirname(output), { recursive: true });

// Black modules on an off-white surface give the strongest contrast, so the
// code stays scannable from a phone even at its on-page size. The margin is a
// four-module quiet zone with no logo or artwork over the code, and the same
// JSON value backs the navigation RATE US link and the direct link.
await QRCode.toFile(output, url, {
  type: 'png',
  width: 800,
  margin: 4,
  errorCorrectionLevel: 'M',
  color: {
    dark: '#000000',
    light: '#FBFAF8',
  },
});

console.log(`Prepared Google review QR code for ${url}`);
