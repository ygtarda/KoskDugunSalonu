/**
 * Patches Next.js's compiled next/font Google loader so extensionless font URLs
 * (e.g. intermittent Google Fonts CSS responses) fall back to 'woff2' instead
 * of throwing `TypeError: Cannot read properties of null (reading '1')`.
 */
const fs = require('fs');
const path = require('path');

const loaderPath = path.join(
  __dirname,
  '..',
  'node_modules',
  'next',
  'dist',
  'compiled',
  '@next',
  'font',
  'dist',
  'google',
  'loader.js'
);

if (!fs.existsSync(loaderPath)) {
  process.exit(0);
}

const src = fs.readFileSync(loaderPath, 'utf8');
const OLD = 'const ext = /\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1];';
const NEW =
  "const match = /\\.(woff|woff2|eot|ttf|otf)($|\\?)/.exec(googleFontFileUrl);\n            const ext = match ? match[1] : 'woff2';";

if (src.includes("match ? match[1] : 'woff2'")) {
  console.log('patch-next-font: already patched');
} else if (src.includes(OLD)) {
  fs.writeFileSync(loaderPath, src.replace(OLD, NEW));
  console.log('patch-next-font: patched next/font google loader');
} else {
  console.log('patch-next-font: target pattern not found, skipping');
}
