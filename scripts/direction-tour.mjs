// Film real pointer gestures on the local site, with one browser clock tick
// per frame. Each short shot can be retaken on its own before the final cut.
import { chromium } from 'playwright';
import { mkdir, writeFile, access, copyFile } from 'node:fs/promises';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const origin = process.env.PREVIEW_URL || 'http://localhost:4321';
if (!['localhost', '127.0.0.1'].includes(new URL(origin).hostname))
  throw new Error('Use a local preview');
const phone = process.argv.includes('--phone');
const suffix = phone ? '-phone' : '';
const cache = fileURLToPath(
  new URL('../node_modules/.cache/direction-tour' + suffix + '/', import.meta.url),
);
const destination = new URL('../public/directions/tour' + suffix + '.mp4', import.meta.url);
const fps = 25;
const duration = 4 * fps;
const ease = (t) => t * t * (3 - 2 * t);
const plus = ([x, y], u, v) => [x + u, y + v];

const shots = {
  async ink({ point, dragTo, move }) {
    const p = await point('#swim .node', 1);
    await move(17, p);
    await dragTo(45, phone ? plus(p, -41, -49) : plus(p, -86, -105));
    await move(68, await point('#swim .node', 2));
    const q = await point('#swim .node', 2);
    await dragTo(92, phone ? plus(q, 55, 12) : plus(q, 115, 28));
  },
  async volume({ point, move, click }) {
    await move(37, await point('[data-apart]'));
    await click();
    await move(70, await point('[data-apart]'));
    await click();
  },
  async reel({ point, move, drag, click }) {
    const hub = await point('.crank');
    const handle = await point('[data-knob] i');
    const r = Math.hypot(handle[0] - hub[0], handle[1] - hub[1]);
    const a = Math.atan2(handle[1] - hub[1], handle[0] - hub[0]);
    await move(14, handle);
    await drag(63, (t) => plus(hub, r * Math.cos(a - 6.6 * t), r * Math.sin(a - 6.6 * t)));
    await move(76, await point('.frame.elephant'));
    await click();
  },
  async linkage({ point, move, dragTo }) {
    const p = await point('#drafter .handle');
    await move(15, p);
    await dragTo(43, plus(p, phone ? 25 : 52, -6));
    await move(65, await point('#pen-turns', 0, 0.66));
    await dragTo(89, await point('#pen-turns', 0, 0.42));
  },
  async score({ point, move, click, dragTo }) {
    const p = await point('.handle', 1);
    await move(15, p);
    await dragTo(42, plus(p, phone ? 67 : 230, 0));
    await move(62, await point('button.compare'));
    await click();
  },
  async studio({ point, move, click }) {
    await move(15, await point('button[data-turn]'));
    await click();
    await move(50, await point('label:has(input[name="board"][value="angel"])'));
    await click();
    await move(74, await point('button[data-turn]'));
    await click();
  },
  async type({ point, move, dragTo, click, until }) {
    const p = await point('[data-word]', 1, 0.38, 0.78);
    await move(15, p);
    if (phone) {
      await click();
      // The expanded word moves the other five targets.
      await until(61);
    } else await dragTo(44, plus(p, 0, 230));
    await move(65, await point('[data-word]', 4));
    await click();
  },
  async lesson({ point, move, dragTo, click }) {
    const p = await point('[data-handle]');
    await move(16, p);
    await dragTo(40, phone ? plus(p, -80, -55) : plus(p, -164, -110));
    await move(56, await point('[data-pick=left]'));
    await click();
  },
  async fold({ point, move, click, until }) {
    await move(21, await point('.grip'));
    await click();
    await move(41, await point('[data-link]'));
    await click();
    await until(62);
    await move(77, await point('.grip', 1));
    await click();
  },
  async intentions({ point, move, click }) {
    await move(32, await point('[data-compare]'));
    await click();
    await move(61, await point('[data-linger]'));
    await click();
  },
};

async function film(browser, slug) {
  const page = await browser.newPage({
    viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    deviceScaleFactor: phone ? 2 : 0.8,
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: 'no-preference',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await page.routeWebSocket(/.*/, () => {});
    const time = new Date();
    await page.clock.install({ time });
    await page.clock.pauseAt(new Date(time.getTime() + 1000));
    const response = await page.goto(origin + '/directions/' + slug + '/', {
      waitUntil: 'networkidle',
    });
    if (!response?.ok()) throw new Error(slug + ' returned ' + response?.status());
    await page.evaluate(async (mobile) => {
      document.querySelector('astro-dev-toolbar')?.remove();
      await document.fonts.ready;
      const cursor = document.createElement('div');
      cursor.style.cssText =
        'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;opacity:0;filter:drop-shadow(0 2px 2px #0004)';
      cursor.innerHTML =
        '<svg width="64" height="64" viewBox="-30 -30 64 64"><circle r="20" fill="#ffd96699" stroke="#15151c" stroke-width="2" opacity="0"/><path d="M0 0 3 27 10 20 16 32 22 29 15 17 26 16Z" fill="#1d1d1f" stroke="white" stroke-width="2.4" stroke-linejoin="round"/></svg>';
      document.body.append(cursor);
      if (mobile) cursor.querySelector('path').remove();
      const show = (e) => {
        cursor.style.opacity = '1';
        cursor.style.transform = 'translate(' + (e.clientX - 30) + 'px,' + (e.clientY - 30) + 'px)';
        cursor.querySelector('circle').style.opacity = e.buttons ? '1' : '0';
      };
      for (const kind of ['pointerdown', 'pointermove', 'pointerup'])
        document.addEventListener(kind, show, true);
    }, phone);
    await page.clock.runFor(
      slug === 'volume' ? 125 : slug === 'ink' ? 40 : slug === 'type' ? 2400 : 900,
    );
    const out = spawn(
      'ffmpeg',
      [
        '-v',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-i',
        '-',
        '-an',
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-crf',
        '19',
        '-preset',
        'medium',
        '-threads',
        '4',
        '-movflags',
        '+faststart',
        slug + '.mp4',
      ],
      { cwd: cache, stdio: ['pipe', 'ignore', 'inherit'] },
    );
    const done = once(out, 'close');
    const point = async (selector, n = 0, rx = 0.5, ry = 0.5) => {
      const box = await page.locator(selector).nth(n).boundingBox({ timeout: 4000 });
      if (!box) throw new Error('Missing tour control ' + selector);
      return [box.x + box.width * rx, box.y + box.height * ry];
    };
    const cdp = phone ? await page.context().newCDPSession(page) : null;
    let i = 0,
      current = [480, 680],
      touching = false;
    async function touch(type) {
      const [x, y] = current;
      touching = type !== 'touchEnd';
      await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: touching ? [{ x, y }] : [] });
    }
    const down = () => (phone ? touch('touchStart') : page.mouse.down());
    const up = () => (phone ? touch('touchEnd') : page.mouse.up());
    const until = async (end, at) => {
      const start = i;
      while (i < end) {
        if (at) {
          current = at(ease((i - start + 1) / (end - start)));
          if (!phone) await page.mouse.move(...current);
          else if (touching) await touch('touchMove');
        }
        await page.clock.runFor(1000 / fps);
        const buffer = await page.screenshot({ type: 'jpeg', quality: 95 });
        if (!out.stdin.write(buffer)) await once(out.stdin, 'drain');
        i++;
      }
    };
    const move = async (end, to) => {
      const start = current;
      await until(end, (t) => start.map((v, k) => v + (to[k] - v) * t));
    };
    const click = async () => {
      await down();
      await until(i + 3);
      await up();
    };
    const drag = async (end, at) => {
      await down();
      await until(end, at);
      await up();
    };
    const dragTo = async (end, to) => {
      await down();
      await move(end, to);
      await up();
    };
    try {
      await until(6);
      await shots[slug]({ point, until, move, click, drag, dragTo, page });
      await until(duration);
      if (errors.length) throw new Error(errors.join('\n'));
    } finally {
      out.stdin.end();
      const [code] = await done;
      if (code !== 0) throw new Error('FFmpeg failed on ' + slug);
    }
    console.log(slug, i + ' frames');
  } finally {
    await page.close();
  }
}

await mkdir(cache, { recursive: true });
const browser = await chromium.launch({
  args: process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu'] : [],
});
try {
  const gallery = await browser.newPage();
  await gallery.routeWebSocket(/.*/, () => {});
  await gallery.goto(origin + '/directions/', { waitUntil: 'domcontentloaded' });
  const names = await gallery
    .locator('[data-pick]')
    .evaluateAll((buttons) => buttons.map((b) => b.dataset.pick));
  await gallery.close();
  if (!names.length) throw new Error('No designs found');
  const subset = process.argv.slice(2).filter((arg) => arg !== '--phone');
  for (const slug of subset.length ? subset : names) {
    if (!names.includes(slug) || !shots[slug]) throw new Error('No shot for ' + slug);
    await film(browser, slug);
  }
  const missing = [];
  for (const slug of names) {
    if (!/^[a-z-]+$/.test(slug)) throw new Error('Unexpected design name');
    try {
      await access(cache + slug + '.mp4');
    } catch {
      missing.push(slug);
    }
  }
  if (missing.length) console.log('Capture remaining shots to assemble tour:', missing.join(', '));
  else {
    await writeFile(cache + 'shots.txt', names.map((name) => 'file ' + name + '.mp4').join('\n'));
    execFileSync(
      'ffmpeg',
      [
        '-v',
        'error',
        '-y',
        '-f',
        'concat',
        '-i',
        'shots.txt',
        '-c',
        'copy',
        '-movflags',
        '+faststart',
        'tour.mp4',
      ],
      { cwd: cache },
    );
    await copyFile(cache + 'tour.mp4', destination);
    console.log('Tour assembled · ' + (names.length * duration) / fps + 's');
  }
} finally {
  await browser.close();
}
