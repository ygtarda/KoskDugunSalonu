// Inspect the server HTML crawlers receive, including pages omitted from the sitemap.
const fs = require('node:fs');
const { gzipSync } = require('node:zlib');
const { parse } = require('next/dist/compiled/node-html-parser');
const root = '.next/server/app';
const read = file => fs.readFileSync(root + '/' + file, 'utf8');
const origin = 'https://koskdugunsalonu.com';
const sitemap = [...read('sitemap.xml.body').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const pages = new Map();
const titles = new Set();
const descriptions = new Set();
const errors = new Set();
const check = (ok, message) => { if (!ok) errors.add(message); };
check(sitemap.length && new Set(sitemap).size === sitemap.length, 'Site haritası boş veya tekrarlı');
check(read('robots.txt.body').includes('Allow: /api/og'), 'Paylaşım görselleri engellenmiş');
for (const file of fs.readdirSync(root, { recursive: true })) {
  if (!file.endsWith('.html') || file.startsWith('_')) continue;
  const route = file === 'index.html' ? '/' : '/' + file.slice(0,-5);
  pages.set(route, parse(read(file)));
}
for (const url of sitemap) check(pages.has(new URL(url).pathname) && new URL(url).origin === origin, url);
for (const [route, doc] of pages) {
  const meta = name => doc.querySelector('meta[name="' + name + '"]')?.getAttribute('content');
  const indexed = !meta('robots')?.includes('noindex');
  check(indexed === sitemap.includes(origin + route), route + ' robots / sitemap');
  if (indexed) {
    check(doc.querySelector('link[rel=canonical]')?.getAttribute('href') === origin + (route === '/' ? '' : route), route + ' canonical');
    for (const [value, seen, label] of [[doc.querySelector('title')?.text, titles, 'title'], [meta('description'), descriptions, 'description']]) {
      check(value && !seen.has(value), route + ' eksik veya tekrarlı ' + label);
      seen.add(value);
    }
    check(doc.querySelectorAll('h1').length === 1, route + ' h1');
    const schema = doc.querySelectorAll('script[type="application/ld+json"]').map(node => JSON.parse(node.rawText));
    check(schema.some(s => s['@type']?.includes('LocalBusiness') && s.telephone === '+905382969079' && s.address?.postalCode === '06960'), route + ' işletme bilgileri');
  }
  for (const link of doc.querySelectorAll('a[href], img[src]')) {
    const image = link.tagName === 'IMG';
    if (image) check(link.hasAttribute('alt'), route + ' eksik alt');
    const url = new URL(link.getAttribute(image ? 'src' : 'href'), origin + route);
    if (url.origin !== origin) continue;
    const path = decodeURIComponent(url.searchParams.get('url') || url.pathname);
    if (/^https?:/.test(path)) continue;
    check(pages.has(path) || fs.existsSync(path.startsWith('/_next/') ? '.next/' + path.slice(7) : 'public' + path), route + ' → ' + path);
  }
  const scripts = new Set(doc.querySelectorAll('script[src^="/_next/static/"]').filter(n => !n.hasAttribute('nomodule')).map(n => n.getAttribute('src')));
  let bytes = 0;
  for (const src of scripts) bytes += gzipSync(fs.readFileSync('.next/' + src.slice(7))).length;
  check(bytes > 0 && bytes <= 150 * 1024, route + ' JS ' + Math.round(bytes / 1024) + ' KiB');
}
console.log(pages.size, 'sayfa,', sitemap.length, 'site haritası kaydı,', errors.size, 'hata');
if (errors.size) { console.error([...errors]); process.exitCode = 1; }
