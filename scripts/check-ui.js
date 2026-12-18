const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { once } = require('node:events');
const next = require('next');

async function run() {
  const app = next({ dev: false });
  await app.prepare();
  const server = createServer(app.getRequestHandler()).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const baseURL = 'http://127.0.0.1:' + server.address().port;
  let browser;
  try {
    browser = await chromium.launch();
    const page = await browser.newPage({ baseURL });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    async function visit(path, width) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal((await page.goto(path)).status(), 200);
      await page.evaluate(() => document.fonts.ready);
      assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth), path + ' taşma ' + width);
    }
    await visit('/iletisim', 390);
    await page.getByText('Yalnızca zorunlular', { exact: true }).click();
    await page.locator('#contact-map-external-link').waitFor();
    await visit('/salon', 390);
    await page.locator('#misafir-karti a[download]').waitFor();
    await page.locator('#misafir-karti a[href^="https://wa.me/"]').waitFor();
    await page.locator('#misafir-karti a[href="/ulasim"]').click();
    await page.waitForURL('**/ulasim');
    for (const width of [320,375,390,430,768,1024,1440,1920]) {
      await visit('/ulasim', width);
      const article = page.locator('article');
      await article.locator('img').last().scrollIntoViewIfNeeded();
      await article.evaluate(node => Promise.all([...node.querySelectorAll('img')].map(i => i.decode())));
      assert(await article.evaluate(node => node.scrollWidth <= node.clientWidth), 'Kart taşması ' + width);
    }
    for (const host of ['www.google.com', 'maps.apple.com', 'wa.me']) {
      const href = await page.locator('article a[href^="https://' + host + '/"]').getAttribute('href');
      if (host === 'wa.me') assert(new URL(href).searchParams.get('text').includes('https://koskdugunsalonu.com/ulasim'));
    }
    const qr = await page.locator('article a[download]').getAttribute('href');
    const download = await page.request.get(qr);
    assert.equal(download.headers()['content-type'], 'image/png');
    const { data, info } = await require('sharp')(await download.body()).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const code = require('jsqr')(new Uint8ClampedArray(data), info.width, info.height);
    assert.equal(code?.data, 'https://koskdugunsalonu.com/ulasim');
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    const preview = await page.request.get(og.replace('https://koskdugunsalonu.com', baseURL));
    assert.equal(preview.headers()['content-type'], 'image/png');
    await visit('/', 1440);
    const option = page.locator('#salon-turu button[aria-pressed=false]:visible').first();
    const label = await option.innerText();
    await option.click();
    await page.locator('#salon-turu button[aria-pressed=true]:visible').filter({ hasText: label }).first().waitFor();
    await page.locator('#salon-turu [aria-busy=false]').first().waitFor();
    await visit('/hizmetler', 1440);
    const service = page.locator('nav[aria-label="Davet türü"] a').nth(1);
    await service.click();
    await page.locator('nav[aria-label="Davet türü"] a[aria-current=true]').nth(0).waitFor();
    assert.equal(await service.getAttribute('aria-current'), 'true');
    // Direct grid links must never mount the Polaroid view, even during hydration.
    await page.addInitScript(() => {
      if (location.pathname !== '/galeri') return;
      window.sawCarousel = false;
      const observer = new MutationObserver(() => {
        if (document.querySelector('.pl-root')) {
          window.sawCarousel = true;
          observer.disconnect();
        }
      });
      observer.observe(document, { childList: true, subtree: true });
    });
    for (const width of [390, 1440]) {
      await visit('/galeri?gorunum=klasik', width);
      const grid = page.getByRole('region', { name: 'Fotoğraf ızgarası' });
      await grid.waitFor();
      assert.equal(await page.evaluate(() => window.sawCarousel), false);
      const photo = grid.locator('button[aria-label$="fotoğrafını büyüt"]').first();
      await photo.click();
      const dialog = page.getByRole('dialog', { name: 'Fotoğraf görüntüleyici' });
      await dialog.waitFor();
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      await page.getByRole('button', { name: 'Polaroid vitrin' }).click();
      await page.getByRole('button', { name: 'Sonraki Fotoğraf' }).click();
      await page.locator('.pl-card[data-i="1"][data-on="1"]').waitFor();
      await page.goBack();
      await grid.waitFor();
      assert.equal(await page.locator('.pl-root').count(), 0);
    }
    assert.deepEqual(errors, []);
    console.log('Ulaşım, paylaşım, salon turu, davet seçimi ve galeri başarılı.');
  } finally {
    await browser?.close();
    server.close();
    await app.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
