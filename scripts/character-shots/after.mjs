// Shared by the films of designs 11 to 15: they all go on where Bori and Mo have met.

/** Goes to a scene at once and lets it run for some seconds before the first picture is taken. */
export async function arrive(page, scene, seconds) {
  await page.evaluate((scene) => {
    const shots = document.querySelectorAll('[data-film] .shot');
    const top = document.querySelector('[data-film]').offsetTop + shots[scene].offsetTop;
    scrollTo({ top, behavior: 'instant' });
  }, scene);
  await page.clock.runFor(seconds * 1000);
}

/** Scrolls on to a scene, slowly enough to see the camera travel. */
export async function travel({ page, until }, scene, from, to) {
  const [start, end] = await page.evaluate((scene) => {
    const shots = document.querySelectorAll('[data-film] .shot');
    return [scrollY, document.querySelector('[data-film]').offsetTop + shots[scene].offsetTop];
  }, scene);
  for (let frame = from + 1; frame <= to; frame++) {
    const t = (frame - from) / (to - from);
    const top = start + (end - start) * t * t * (3 - 2 * t);
    await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), top);
    await until(frame);
  }
}

/** Holds a key down on a handle, and leaves no ring behind. */
export async function press(page, handle, key, ms) {
  const el = page.locator(handle);
  await el.focus();
  await page.keyboard.down(key);
  await page.clock.runFor(ms);
  await page.keyboard.up(key);
  await el.evaluate((handle) => handle.blur());
}

/** Films on until the page says something, and returns the frame. */
export async function says({ page, until }, key, frame, last) {
  const film = page.locator('[data-film]');
  const words = JSON.parse(await film.locator('[data-say]').textContent());
  // Everything around the numbers has to be there.
  const parts = words[key].split(/\{\w+\}/);
  for (;;) {
    const text = await film.locator('[data-line]').textContent();
    if (parts.every((part) => text.includes(part))) break;
    if (frame >= last) throw new Error(`It never said “${words[key]}”: ${text}`);
    await until(++frame);
  }
  console.log(key, frame);
  return frame;
}

/** Somewhere along a soft line through these points, from 0 to 1, for a hand that draws. */
export function along(points, t) {
  const s = Math.min(t, 0.9999) * (points.length - 1);
  const i = Math.floor(s);
  const k = s - i;
  const [p, q] = [points[i], points[i + 1]];
  const [o, n] = [points[i - 1] ?? p, points[i + 2] ?? q];
  return [0, 1].map(
    (d) =>
      0.5 *
      (2 * p[d] +
        (q[d] - o[d]) * k +
        (2 * o[d] - 5 * p[d] + 4 * q[d] - n[d]) * k * k +
        (3 * p[d] - o[d] - 3 * q[d] + n[d]) * k * k * k),
  );
}
