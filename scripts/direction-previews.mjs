// Capture the unmodified homepages for the design chooser. Run against the
// local preview server after changing a scene. The live demos need no runtime
// screenshot service or background iframes.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const origin = process.env.PREVIEW_URL || 'http://localhost:4321';
if (!['localhost', '127.0.0.1'].includes(new URL(origin).hostname))
  throw new Error('Use a local preview');
const output = new URL('../public/directions/previews/', import.meta.url);
const browser = await chromium.launch({
  args: process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu'] : [],
});
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 0.75,
    reducedMotion: 'reduce',
    colorScheme: 'light',
  });
  await context.routeWebSocket(/.*/, () => {});
  const gallery = await context.newPage();
  await gallery.goto(origin + '/directions/', { waitUntil: 'domcontentloaded' });
  const names = await gallery
    .locator('[data-pick]')
    .evaluateAll((buttons) => buttons.map((b) => b.dataset.pick));
  await gallery.close();
  if (!names.length) throw new Error('No designs found on the preview server');
  const subset = process.argv.slice(2);
  await mkdir(output, { recursive: true });
  for (const slug of subset.length ? subset : names) {
    if (!names.includes(slug)) throw new Error('Unknown direction ' + slug);
    const page = await context.newPage();
    const response = await page.goto(origin + '/directions/' + slug + '/', {
      waitUntil: 'domcontentloaded',
    });
    if (!response?.ok()) throw new Error(slug + ' returned ' + response?.status());
    await page.locator('main h1').first().waitFor({ state: 'attached' });
    await page.evaluate(async () => {
      document.querySelector('astro-dev-toolbar')?.remove();
      await document.fonts.ready;
      await Promise.all(
        [...document.images].filter((img) => img.loading !== 'lazy').map((img) => img.decode()),
      );
    });
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.querySelector('astro-dev-toolbar')?.remove());
    const bytes = await page.screenshot({ type: 'jpeg', quality: 88 });
    // Keep the original print available on phones and without JavaScript.
    // Use the same print window as a visitor who draws a custom gesture.
    if (slug === 'proof') {
      const folder = new URL('../public/directions/proof/', import.meta.url);
      await mkdir(folder, { recursive: true });
      for (const size of ['a4', 'letter']) {
        const opened = page.waitForEvent('popup');
        await page.locator('[data-paper="' + size + '"]').click();
        const sheet = await opened;
        await sheet.locator('img').evaluate((image) => image.decode());
        await sheet.pdf({
          path: fileURLToPath(new URL('wave-' + size + '.pdf', folder)),
          printBackground: true,
          preferCSSPageSize: true,
        });
        await sheet.close();
      }
    }
    await page.close();
    await writeFile(new URL(slug + '.jpg', output), bytes);
    console.log(slug, bytes.length + ' bytes');
    // Save the same deterministic painting for visitors with scripts turned off.
    if (slug === 'after') {
      const folder = new URL('../public/directions/after/', import.meta.url);
      await mkdir(folder, { recursive: true });
      for (const [name, width, height, scale] of [
        ['dusk', 1440, 900, 1],
        ['dusk-tall', 390, 844, 2],
      ]) {
        const still = await browser.newPage({
          viewport: { width, height },
          deviceScaleFactor: scale,
          reducedMotion: 'reduce',
        });
        await still.routeWebSocket(/.*/, () => {});
        await still.goto(origin + '/directions/after/');
        const image = await still.locator('.sky.painted').evaluate((root) => {
          const [city, flock] = root.querySelectorAll('canvas');
          const canvas = document.createElement('canvas');
          canvas.width = city.width;
          canvas.height = city.height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(city, 0, 0);
          ctx.drawImage(flock, 0, 0);
          return canvas.toDataURL('image/webp', 0.88).split(',')[1];
        });
        await writeFile(new URL(name + '.webp', folder), Buffer.from(image, 'base64'));
        await still.close();
      }
    }
  }
  // Use the newly captured posters here even when the server is serving
  // an earlier build, so the social image always matches the new set.
  if (names.every((name) => existsSync(new URL(name + '.jpg', output)))) {
    const sheet = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce',
      colorScheme: 'light',
    });
    await sheet.routeWebSocket(/.*/, () => {});
    await sheet.route('**/directions/previews/*.jpg', (route) => {
      const file = new URL(route.request().url()).pathname.split('/').pop();
      return route.fulfill({ path: fileURLToPath(new URL(file, output)) });
    });
    await sheet.goto(origin + '/directions/?view=all');
    await sheet.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
    await sheet.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((img) => img.decode()));
      const cards = [...document.querySelectorAll('article')];
      if (!cards.length || cards.some((card) => card.getBoundingClientRect().bottom > innerHeight))
        throw new Error('The full gallery does not fit in the overview.');
    });
    await sheet.screenshot({
      path: fileURLToPath(new URL('../overview.jpg', output)),
      quality: 94,
    });
    await sheet.close();
  }
} finally {
  await browser.close();
}
