// Film real pointer gestures on the local site, with one browser clock tick
// per frame. Each short shot can be retaken on its own before the final cut.
import { chromium } from 'playwright';
import { mkdir, writeFile, access, copyFile } from 'node:fs/promises';
import { spawn, execFileSync } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { characterShots } from './character-shots.mjs';

const origin = process.env.PREVIEW_URL || 'http://localhost:4321';
if (!['localhost', '127.0.0.1'].includes(new URL(origin).hostname))
  throw new Error('Use a local preview');
const phone = process.argv.includes('--phone');
const characters = process.argv.includes('--characters');
const assembleOnly = process.argv.includes('--assemble');
// Only takes the named shots, so that several of them can be filmed at the same time.
const recordOnly = process.argv.includes('--record');
const collection = characters ? 'characters' : 'directions';
const suffix = phone ? '-phone' : '';
const cache = fileURLToPath(
  new URL(
    '../node_modules/.cache/' + (characters ? 'character' : 'direction') + '-tour' + suffix + '/',
    import.meta.url,
  ),
);
const destination = (film) =>
  new URL('../public/' + collection + '/' + film + suffix + '.mp4', import.meta.url);
const fps = 25;

// The moving fur and grass can take more bytes than all the other chapters
// together. Cap the delivery bitrate and keep an exact seek point at each cut.
function deliverCharacters(film, chapters) {
  let at = 0;
  const starts = chapters.map(({ seconds }) => {
    const start = at;
    at += seconds;
    return start;
  });
  const file = fileURLToPath(destination(film));
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-threads',
    '3',
    '-i',
    cache + film + '.film.mp4',
    '-an',
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    '28',
    '-preset',
    'slow',
    '-threads',
    '4',
    '-maxrate',
    '1200k',
    '-bufsize',
    '2400k',
    '-force_key_frames',
    starts.join(','),
    '-movflags',
    '+faststart',
    file,
  ]);
  execFileSync('ffmpeg', [
    '-v',
    'error',
    '-y',
    '-i',
    file,
    '-frames:v',
    '1',
    '-q:v',
    '4',
    file.replace(/\.mp4$/, '.jpg'),
  ]);
}
const ease = (t) => t * t * (3 - 2 * t);
const plus = ([x, y], u, v) => [x + u, y + v];

const shots = characters
  ? characterShots
  : {
      async equal({ point, move, click }) {
        await move(19, await point('[data-side="1"] .choose'));
        await click();
        await move(42, await point('#silks .trade'));
        await click();
        await move(69, await point('#silks .paths'));
        await click();
      },
      async after({ point, move, click, dragTo }) {
        const slider = '#skyline input[name=now]';
        await move(20, await point(slider, 0, 0.29));
        await dragTo(52, await point(slider, 0, 0.72));
        await move(68, await point('#skyline .take'));
        await click();
        await move(91, await point('#skyline .go'));
      },
      async duet({ point, move, click }) {
        await move(15, await point('.duet .lead'));
        await click();
        await move(45, await point('.duet .offer'));
        await click();
      },
      async signal({ point, move, click }) {
        await move(15, await point('.signals .send-wave'));
        await click();
      },
      async spark({ point, move, drag, page }) {
        const flower = '[data-night] [data-pad]';
        const p = await point(flower);
        const radius = phone ? 140 : 258;
        await move(17, p);
        await drag(41, (t) => {
          const angle = 0.65 + 1.18 * Math.sin(t * 3.5);
          return plus(p, radius * t * Math.cos(angle), -radius * t * Math.sin(angle));
        });
        if ((await page.locator('[data-night]').getAttribute('data-state')) === 'still')
          throw new Error('The flower did not take the new stroke.');
      },
      async puppet({ point, move, click, drag }) {
        const grip = '[data-stage="first"] [data-grip]';
        const sock = await point(grip);
        await move(12, sock);
        const reach = phone ? 96 : 188;
        const lift = phone ? 210 : 365;
        await drag(45, (t) =>
          plus(
            sock,
            -reach * Math.sin(t * 2 * Math.PI),
            -lift * Math.sin(t * Math.PI * 0.82) - 0.18 * lift * Math.sin(t * 4 * Math.PI),
          ),
        );
        if (phone) await move(51, await point(grip));
        await click();
      },
      async proof({ point, move, click, dragTo }) {
        const sheet = '[data-wave] [data-stage]';
        const left = await point(sheet, 0, 0.08, 0.61);
        const right = await point(sheet, 0, 0.94, 0.61);
        await move(10, left);
        await dragTo(35, right);
        await dragTo(59, left);
        await move(73, await point('[data-unfold]'));
        await click();
      },
      async return({ point, move, click, until, page }) {
        // The 25 cm pendulum crosses the line roughly twice a second.
        const line = await point(
          '[data-hero] [data-tap]',
          0,
          phone ? 0.57 : 0.715,
          phone ? 0.76 : 0.88,
        );
        await move(7, line);
        for (let pass = 0; pass < 8; pass++) {
          await until(7 + Math.round(pass * Math.PI * Math.sqrt(25 / 981) * fps));
          await click();
        }
        if (!(await page.locator('[data-hero] [data-again]').isVisible()))
          throw new Error('The taps did not bring the shadow into step.');
      },
      async glance({ point, move, click }) {
        await move(18, await point('[data-land]', 0, 0.51, 0.47));
        await click();
        await move(42, await point('[data-trace]'));
        await click();
      },
      async beside({ point, move, click }) {
        await move(13, await point('[data-lift]'));
        await click();
        await move(52, await point('[data-keep]'));
        await click();
        await move(76, await point('#bs-height', 0, 0.09));
        await click();
      },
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

async function film(browser, slug, duration) {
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
    const response = await page.goto(origin + '/' + collection + '/' + slug + '/', {
      waitUntil: 'networkidle',
      timeout: 90000,
    });
    if (!response?.ok()) throw new Error(slug + ' returned ' + response?.status());
    await page.addStyleTag({ content: 'astro-dev-toolbar{display:none!important}' });
    if (characters && slug === 'hello')
      await page.locator('[data-renderer="studio"]').waitFor({ state: 'attached', timeout: 60000 });
    if (characters && (await page.locator('[data-film]').count())) {
      // Sculpting runs on real worker clocks. Advance the paused document
      // clock too, so the page can finish loading before its first shot.
      const deadline = Date.now() + 90000;
      while (!(await page.locator('[data-film][data-live]').count())) {
        if (
          errors.length ||
          Date.now() > deadline ||
          (await page.locator('[data-film][data-still]').count())
        ) {
          throw new Error(
            errors.join('\n') ||
              'The 3D scene could not start. Check WebGL 2 and the sculpting workers.',
          );
        }
        await page.waitForTimeout(240);
        await page.clock.runFor(16);
      }
    }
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
      characters
        ? 40
        : slug === 'volume'
          ? 125
          : slug === 'ink'
            ? 40
            : slug === 'type'
              ? 2400
              : slug === 'return'
                ? 720
                : 900,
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
        characters ? '2' : '4',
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
      const x = box.x + box.width * rx,
        y = box.y + box.height * ry;
      const viewport = page.viewportSize();
      if (x < 0 || x >= viewport.width || y < 0 || y >= viewport.height)
        throw new Error(`Tour control ${selector} is off screen at ${x}, ${y}`);
      return [x, y];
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
      // Some films begin in the middle of a page.
      await shots[slug].before?.(page);
      await until(6);
      await shots[slug]({ point, until, move, click, down, up, drag, dragTo, page });
      await until(duration);
      if (errors.length) throw new Error(errors.join('\n'));
    } finally {
      out.stdin.end();
      const [code] = await done;
      if (code !== 0) throw new Error('FFmpeg failed on ' + slug);
    }
    console.log(slug, i + ' frames');
    if (!phone) {
      // Hover previews are separate from the tour so one visitor action only
      // downloads the requested scene, even over a slow connection.
      const preview = new URL(
        '../public/' + collection + '/previews/' + slug + '.mp4',
        import.meta.url,
      );
      await mkdir(new URL('.', preview), { recursive: true });
      execFileSync('ffmpeg', [
        '-v',
        'error',
        '-y',
        '-i',
        cache + slug + '.mp4',
        '-vf',
        'fps=20,scale=672:420:flags=lanczos',
        '-an',
        '-c:v',
        'libx264',
        '-threads',
        '2',
        '-pix_fmt',
        'yuv420p',
        '-crf',
        '23',
        '-movflags',
        '+faststart',
        fileURLToPath(preview),
      ]);
    }
  } finally {
    await page.close();
  }
}

// Pack the shots into one stream for "Play all". One browser decoder can
// update the entire grid while every image remains an ordinary link.
function contactSheet(names, columns) {
  const width = 384,
    height = 240;
  const inputs = names.flatMap((name) => ['-threads', '1', '-i', name + '.mp4']);
  const filters = names.map(
    (_, i) => `[${i}:v]fps=20,scale=${width}:${height}:flags=lanczos[t${i}]`,
  );
  const tiles = names.map((_, i) => `[t${i}]`).join('');
  const layout = names
    .map((_, i) => (i % columns) * width + '_' + Math.floor(i / columns) * height)
    .join('|');
  filters.push(
    tiles + 'xstack=inputs=' + names.length + ':layout=' + layout + ':fill=white:shortest=1',
  );
  const sheet = fileURLToPath(new URL('../public/' + collection + '/sheet.mp4', import.meta.url));
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-y',
      ...inputs,
      '-filter_complex_threads',
      '2',
      '-filter_complex',
      filters.join(';'),
      '-an',
      '-c:v',
      'libx264',
      '-threads',
      '4',
      '-crf',
      '20',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      sheet,
    ],
    { cwd: cache },
  );
}

await mkdir(cache, { recursive: true });
const browser = await chromium.launch({
  args: process.platform === 'darwin' ? ['--use-angle=metal', '--enable-gpu'] : [],
});
try {
  const gallery = await browser.newPage();
  await gallery.routeWebSocket(/.*/, () => {});
  await gallery.goto(origin + '/' + collection + '/', {
    waitUntil: 'domcontentloaded',
    timeout: 90000,
  });
  const chapters = await gallery.locator('#tour option').evaluateAll((options) =>
    options.map((option) => ({
      slug: new URL(option.value, location.href).pathname.split('/').filter(Boolean).at(-1),
      seconds: Number(option.dataset.seconds),
      film: option.closest('optgroup').dataset.film,
    })),
  );
  const names = chapters.map((chapter) => chapter.slug);
  const columns = Number(await gallery.locator('button.together').getAttribute('data-columns'));
  await gallery.close();
  if (!names.length) throw new Error('No designs found');
  const subset = process.argv
    .slice(2)
    .filter((arg) => !['--phone', '--characters', '--assemble', '--record'].includes(arg));
  if (assembleOnly && subset.length)
    throw new Error('Use --assemble alone or name the shots to record.');
  for (const slug of assembleOnly ? [] : subset.length ? subset : names) {
    if (!names.includes(slug) || !shots[slug]) throw new Error('No shot for ' + slug);
    await film(browser, slug, chapters[names.indexOf(slug)].seconds * fps);
  }
  const missing = [];
  for (const slug of recordOnly ? [] : names) {
    if (!/^[a-z-]+$/.test(slug)) throw new Error('Unexpected design name');
    try {
      await access(cache + slug + '.mp4');
    } catch {
      missing.push(slug);
    }
  }
  if (missing.length && assembleOnly)
    throw new Error('Missing recordings for ' + missing.join(', '));
  if (missing.length) console.log('Capture remaining shots to assemble tour:', missing.join(', '));
  else if (!recordOnly) {
    for (const film of new Set(chapters.map((chapter) => chapter.film))) {
      const scenes = chapters.filter((chapter) => chapter.film === film);
      // A film without a new shot stays as it is.
      if (subset.length && !scenes.some(({ slug }) => subset.includes(slug))) continue;
      await writeFile(
        cache + 'shots.txt',
        scenes.map(({ slug }) => 'file ' + slug + '.mp4').join('\n'),
      );
      const joined = film + '.film.mp4';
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
          joined,
        ],
        { cwd: cache },
      );
      if (characters) deliverCharacters(film, scenes);
      else await copyFile(cache + joined, destination(film));
      console.log(film + ' assembled · ' + scenes.reduce((sum, c) => sum + c.seconds, 0) + 's');
    }
    if (!phone) contactSheet(names, columns);
  }
} finally {
  await browser.close();
}
