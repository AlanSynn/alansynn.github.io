// A visitor takes the blue crayon and draws an elephant in one line. It gets a coat, comes off the paper, and its trunk
// says hello to Mo.

// The line from the tip of the trunk over the back to the tail and home again, in parts of the paper.
const ELEPHANT = [
  [0.11, 0.44],
  [0.16, 0.41],
  [0.21, 0.48],
  [0.26, 0.5],
  [0.3, 0.41],
  [0.37, 0.32],
  [0.47, 0.34],
  [0.54, 0.39],
  [0.65, 0.36],
  [0.76, 0.41],
  [0.81, 0.48],
  [0.88, 0.43],
  [0.9, 0.47],
  [0.83, 0.55],
  [0.82, 0.68],
  [0.81, 0.82],
  [0.71, 0.82],
  [0.69, 0.68],
  [0.56, 0.67],
  [0.55, 0.82],
  [0.44, 0.82],
  [0.42, 0.65],
  [0.36, 0.59],
  [0.28, 0.6],
  [0.2, 0.58],
  [0.13, 0.51],
];

/** A place on a smooth closed line through all of these points. */
function along(points, t) {
  const n = points.length;
  const i = Math.floor(t * n);
  const k = t * n - i;
  const [a, b, c, d] = [-1, 0, 1, 2].map((o) => points[(i + o + n) % n]);
  return [0, 1].map(
    (q) =>
      b[q] +
      0.5 *
        k *
        (c[q] -
          a[q] +
          k * (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q] + k * (3 * (b[q] - c[q]) + d[q] - a[q]))),
  );
}

export default async function ({ point, move, until, click, page, down, up }) {
  const film = page.locator('[data-film]');
  const words = JSON.parse(await film.locator('[data-say]').textContent());
  const line = () => film.locator('[data-line]').textContent();
  const phone = page.viewportSize().width < 600;
  let frame = 0;
  const wait = async (done, last) => {
    while (!(await done())) {
      if (++frame > last) throw new Error(`It never came to that: ${await line()}`);
      await until(frame);
    }
  };
  const [left, top] = await point('[data-paper]', 0, 0, 0);
  const [right, low] = await point('[data-paper]', 0, 0.999, 0.999);
  const place = (t) => {
    const [u, v] = along(ELEPHANT, t);
    return [left + u * (right - left), top + v * (low - top)];
  };
  await move(13, await point('[data-crayon="2"]', 0, 0.5, 0.35));
  await click();
  await move(24, place(0));
  await down();
  await until((frame = 84), (t) => place(t * 0.985));
  await up();
  await wait(async () => (await film.getAttribute('data-phase')) === 'here', 190);
  console.log('here', frame, await line());

  // The camera is still on its way, so the pointer follows the trunk.
  let [x, y] = [0, 0];
  for (const frames of [6, 5, 3]) {
    [x, y] = await point('[data-film] [data-paw]');
    await move((frame += frames), [x, y]);
  }
  await down();
  if (!(await page.locator('[data-film][data-hand]').count())) throw new Error('Missed the trunk');
  const light = phone ? [x - 82, y - 45] : [x - 181, y - 10];
  await move((frame += 25), light);
  const met = words.met.split('}')[1];
  await wait(async () => (await line()).endsWith(met), 290);
  console.log('met', frame, await line());
  // Mo follows the trunk.
  await move((frame += 22), [light[0] + (phone ? 12 : 30), light[1] - (phone ? 50 : 100)]);
  await until(300);
  await up();
  console.log('after', await line());
}
