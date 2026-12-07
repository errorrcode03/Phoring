import { copyFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, 'dist');
const menuDir = path.join(dist, 'menu');

// The app routes /menu on the client. Copying the built shell into a real
// directory lets static hosts serve that URL directly, without server rewrites.
await mkdir(menuDir, { recursive: true });
await copyFile(path.join(dist, 'index.html'), path.join(menuDir, 'index.html'));

console.log('Prepared dist/menu/index.html for /menu');
