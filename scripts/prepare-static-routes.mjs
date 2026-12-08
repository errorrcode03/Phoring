import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, 'dist');
const menuDir = path.join(dist, 'menu');

const menuTitle = 'Winter Special Menu | Phoring Café, Krishnanagar';

// The app routes /menu on the client. Writing the built shell into a real
// directory lets static hosts serve that URL directly, and gives the copied
// shell the menu page's title so a direct visit or refresh does not inherit
// the homepage title before the client renders.
await mkdir(menuDir, { recursive: true });
const shell = await readFile(path.join(dist, 'index.html'), 'utf8');
const menuHtml = shell.replace(/<title>.*?<\/title>/, `<title>${menuTitle}</title>`);
await writeFile(path.join(menuDir, 'index.html'), menuHtml);

console.log('Prepared dist/menu/index.html for /menu');
