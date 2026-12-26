// Capture the unmodified homepages for the design chooser. Run against the
// local preview server after changing a scene. The live demos need no runtime
// screenshot service or background iframes.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';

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
    await page.close();
    await writeFile(new URL(slug + '.jpg', output), bytes);
    console.log(slug, bytes.length + ' bytes');
  }
} finally {
  await browser.close();
}
