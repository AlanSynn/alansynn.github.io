// Regenerate the static alternatives from the running pages, including the
// transparent WebGL frame used when scripting is unavailable on the first one.
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const base = new URL(process.env.PREVIEW_URL || 'http://127.0.0.1:4321');
if (!['127.0.0.1', 'localhost'].includes(base.hostname)) throw new Error('Use a local preview');
const out = new URL('../public/characters/', import.meta.url);
const subset = process.argv.slice(2);
const browser = await chromium.launch({
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
});

/** What stands in for a scene without a graphics card: the first picture, without the words and handles on it. */
async function stills(slug) {
  const folder = new URL(slug + '/', out);
  await mkdir(folder, { recursive: true });
  const formats = [
    ['wide', 1440, 900, 4 / 3],
    ['tall', 390, 844, 2],
  ];
  await Promise.all(
    formats.map(async ([format, width, height, deviceScaleFactor]) => {
      const page = await browser.newPage({
        viewport: { width, height },
        deviceScaleFactor,
        reducedMotion: 'reduce',
      });
      await page.routeWebSocket(/.*/, () => {});
      await page.goto(new URL('/characters/' + slug + '/', base).href, { waitUntil: 'load' });
      await page.locator('[data-film][data-live]').waitFor({ state: 'attached', timeout: 90000 });
      await page.addStyleTag({
        content:
          'astro-dev-toolbar{display:none!important} body *{visibility:hidden!important} [data-stage] canvas{visibility:visible!important;transition:none!important;opacity:1!important}',
      });
      await page.waitForTimeout(900);
      const picture = await page.locator('[data-stage] canvas').first().screenshot();
      const file = new URL(format + '.webp', folder);
      await writeFile(file, await sharp(picture).webp({ quality: 82 }).toBuffer());
      console.log(fileURLToPath(file));
      await page.close();
    }),
  );
}

try {
  await mkdir(new URL('previews/', out), { recursive: true });
  const index = await browser.newPage();
  await index.routeWebSocket(/.*/, () => {});
  await index.goto(new URL('/characters/', base).href, {
    waitUntil: 'domcontentloaded',
    timeout: 90000,
  });
  const names = await index
    .locator('[data-pick]')
    .evaluateAll((items) => items.map((el) => el.dataset.pick));
  await index.close();
  if (!names.length) throw new Error('Missing character gallery');
  const views = subset.length ? subset : [...names, 'gallery'];
  for (const slug of views) {
    if (!/^[a-z]+$/.test(slug) || (slug !== 'gallery' && !names.includes(slug)))
      throw new Error('Invalid preview name');
    const gallery = slug === 'gallery';
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: gallery ? 1 : 0.75,
      reducedMotion: 'reduce',
    });
    await page.routeWebSocket(/.*/, () => {});
    page.on('pageerror', (e) => {
      throw e;
    });
    const res = await page.goto(new URL('/characters/' + (gallery ? '' : slug + '/'), base).href, {
      waitUntil: 'load',
      timeout: 90000,
    });
    if (!res?.ok()) throw new Error(slug + ' returned ' + res?.status());
    await page.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      document.querySelector('astro-dev-toolbar')?.remove();
    });
    if (!gallery && (await page.locator('[data-film]').count()))
      await page.locator('[data-film][data-live]').waitFor({ state: 'attached', timeout: 90000 });
    if (slug === 'table')
      await page.locator('[data-bench][data-ready]').waitFor({ state: 'attached' });
    await page.waitForLoadState('networkidle', { timeout: 90000 });
    if (slug === 'hello')
      await page.locator('[data-renderer="studio"]').waitFor({ timeout: 60000 });
    const file = new URL(gallery ? 'overview.jpg' : 'previews/' + slug + '.jpg', out);
    await writeFile(file, await page.screenshot({ type: 'jpeg', quality: 93 }));
    if (slug === 'table') {
      const folder = new URL('table/', out);
      await mkdir(folder, { recursive: true });
      await page.addStyleTag({
        content:
          '[data-bench]>:not(canvas){visibility:hidden!important} [data-bench] canvas {transition:none!important;opacity:1!important}',
      });
      for (const [format, width, height] of [
        ['wide', 1920, 1200],
        ['tall', 780, 1568],
      ]) {
        await page.setViewportSize({ width, height });
        await page.waitForFunction(
          () =>
            document.querySelector('[data-bench] canvas').width ===
            Math.round(innerWidth * devicePixelRatio),
        );
        await writeFile(
          new URL(format + '.jpg', folder),
          await page.locator('[data-bench] canvas').screenshot({ type: 'jpeg', quality: 94 }),
        );
      }
    }
    if (await page.locator(`[data-film] img[src="/characters/${slug}/wide.webp"]`).count())
      await stills(slug);
    if (slug === 'hello') {
      await page.setViewportSize({ width: 1920, height: 1360 });
      await page.addStyleTag({
        content: '[data-hello] [data-view]{width:1440px!important;max-width:none!important}',
      });
      await page.waitForFunction(() => document.querySelector('[data-model]').width === 1080);
      await page.locator('[data-renderer="studio"]').waitFor({ timeout: 60000 });
      const bytes = await page.locator('[data-model]').evaluate((c) => {
        const image = c.toDataURL('image/webp', 0.95);
        return image.split(',')[1];
      });
      await mkdir(new URL('hello/', out), { recursive: true });
      await writeFile(new URL('hello/bori.webp', out), Buffer.from(bytes, 'base64'));
    }
    console.log(fileURLToPath(file));
    await page.close();
  }
} finally {
  await browser.close();
}
