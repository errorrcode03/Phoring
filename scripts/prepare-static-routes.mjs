import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const dist = path.join(root, 'dist');
const menuDir = path.join(dist, 'menu');

// Keep these values in step with index.html and src/App.tsx.
const menuTitle = 'Winter Special Menu | Phoring Krishnanagar';
const menuDescription =
  'The Winter Special Menu at Phoring Krishnanagar: crispy cravings, burgers, sandwiches, pasta, momos, soups, Indian food, teas, coffees, mojitos, and shakes.';
const menuUrl = 'https://phoringcafe.in.net/menu/';

// The app routes /menu on the client. Writing the built shell into a real
// directory lets static hosts serve that URL directly, and gives the copied
// shell the menu page's metadata so a direct visit or refresh does not inherit
// the homepage metadata before the client renders. The WebSite structured data
// is homepage-only, as Google's site name guidance requires, so it is removed.
let menuHtml = await readFile(path.join(dist, 'index.html'), 'utf8');

const replaceOnce = (pattern, replacement, label) => {
  if (!pattern.test(menuHtml)) {
    throw new Error(`Could not update ${label} in the built homepage shell.`);
  }
  menuHtml = menuHtml.replace(pattern, () => replacement);
};

replaceOnce(/<title>[\s\S]*?<\/title>/, `<title>${menuTitle}</title>`, 'the page title');
replaceOnce(
  /<meta\s+name="description"[\s\S]*?\/>/,
  `<meta name="description" content="${menuDescription}" />`,
  'the meta description',
);
replaceOnce(
  /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
  `<link rel="canonical" href="${menuUrl}" />`,
  'the canonical link',
);
replaceOnce(
  /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
  `<meta property="og:title" content="${menuTitle}" />`,
  'og:title',
);
replaceOnce(
  /<meta\s+property="og:description"[\s\S]*?\/>/,
  `<meta property="og:description" content="${menuDescription}" />`,
  'og:description',
);
replaceOnce(
  /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
  `<meta property="og:url" content="${menuUrl}" />`,
  'og:url',
);

const structuredDataPattern =
  /\s*<script id="website-structured-data"[\s\S]*?<\/script>/;
if (!structuredDataPattern.test(menuHtml)) {
  throw new Error('Could not find the homepage WebSite structured data to remove.');
}
menuHtml = menuHtml.replace(structuredDataPattern, '');

if (menuHtml.includes('website-structured-data')) {
  throw new Error('The menu shell still contains the homepage WebSite structured data.');
}

await mkdir(menuDir, { recursive: true });
await writeFile(path.join(menuDir, 'index.html'), menuHtml);

console.log('Prepared dist/menu/index.html from the built homepage shell');
