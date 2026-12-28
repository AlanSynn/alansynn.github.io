// A hand takes Bori's paw and draws a rabbit, and the meadow gets it three times as big. From above it still lacks a face.
import { along, arrive, travel } from './after.mjs';

/** The outline in one line, from between the ears and back, with the height upwards. */
const HEAD = [
  [0, 0.1],
  [-0.08, 0.13],
  [-0.12, 0.45],
  [-0.16, 0.78],
  [-0.27, 0.92],
  [-0.38, 0.78],
  [-0.4, 0.45],
  [-0.34, 0.08],
  [-0.5, -0.12],
  [-0.54, -0.34],
  [-0.42, -0.58],
  [-0.2, -0.71],
  [0, -0.74],
  [0.2, -0.71],
  [0.42, -0.58],
  [0.54, -0.34],
  [0.5, -0.12],
  [0.34, 0.08],
  [0.4, 0.45],
  [0.38, 0.78],
  [0.27, 0.92],
  [0.16, 0.78],
  [0.12, 0.45],
  [0.08, 0.13],
  [0, 0.1],
];
const EYE = [
  [0, 0.06],
  [-0.05, 0],
  [0, -0.06],
  [0.05, 0],
  [0, 0.06],
];
const eye = (x) => EYE.map(([u, v]) => [x + u, -0.2 + v]);
const SMILE = [
  [-0.17, -0.36],
  [-0.08, -0.45],
  [0, -0.36],
  [0.08, -0.45],
  [0.17, -0.36],
];

/** How many pixels a step to the right and a step towards the audience are. The camera looks down from above. */
const steps = (page, scene) =>
  page
    .locator('[data-film] .shot')
    .nth(scene)
    .locator('.mark')
    .evaluate((el) => {
      const [, high, near] = getComputedStyle(el).getPropertyValue('--from').trim().split(/\s+/);
      const unit = el.getBoundingClientRect().width;
      return [unit, (unit * high) / Math.hypot(high, near)];
    });

/** How big the drawing is, and where in the clearing it begins. */
const SIZE = 0.78;

async function meadow(tour) {
  const { page, point, move, until, down, up } = tour;
  const [wide, deep] = await steps(page, 2);
  await until(34);
  // Bori has begun to draw, so the paw has moved on by the time the pointer is there.
  let frame = 34;
  for (const frames of [16, 5, 2]) await move((frame += frames), await point('[data-small]'));
  await down();
  const paw = await point('[data-small]');
  // The far end goes 1.26 times as far as the hand.
  const [u, v] = HEAD[0];
  await until((frame += 135), (t) => {
    const [x, y] = along(HEAD, t);
    return [paw[0] + ((x - u) * SIZE * wide) / 1.26, paw[1] - ((y - v) * SIZE * deep) / 1.26];
  });
  await up();
  await until((frame += 40));
  await travel(tour, 3, frame, (frame += 46));
  await until((frame += 10));
  // Its face, right on the grass.
  const [across, down_] = await steps(page, 3);
  const start = await page.locator('[data-field]').evaluate((el) => {
    const { x, y } = el.getBoundingClientRect();
    const at = (name) => parseFloat(el.style.getPropertyValue(name));
    return [x + at('--x'), y + at('--y')];
  });
  const place = ([x, y]) => [start[0] + (x - u) * SIZE * across, start[1] - (y - v) * SIZE * down_];
  for (const stroke of [eye(-0.2), eye(0.2), SMILE]) {
    await move((frame += 10), place(stroke[0]));
    await down();
    await until((frame += 12), (t) => place(along(stroke, t)));
    await up();
  }
  await move((frame += 16), [start[0] + 1.3 * across, start[1] + 1.1 * down_]);
  await until((frame += 60));
  console.log('end', frame);
}
meadow.before = (page) => arrive(page, 2, 2);
meadow.still = {
  // Bori takes that long to finish a drawing.
  next: (page) => page.clock.runFor(13000),
  last: (page) => page.clock.runFor(9000),
};
export default meadow;
