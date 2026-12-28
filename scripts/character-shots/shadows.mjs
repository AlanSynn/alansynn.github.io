// A hand takes the small rabbit to the lamp and holds it there until the smallest one dares to touch the giant. Then it
// draws an elephant on the other side of the sheet, and that one goes to meet the giant too.
import { along, arrive, press, says, travel } from './after.mjs';

/** An elephant from the side in one line, with its trunk up to say hello: how far to the right, and how high. */
const ELEPHANT = [
  [-0.2, 0.84],
  [0.02, 0.8],
  [0.24, 0.8],
  [0.44, 0.7],
  [0.53, 0.5],
  [0.54, 0.25],
  [0.54, 0.02],
  [0.42, 0],
  [0.31, 0.02],
  [0.29, 0.22],
  [0.14, 0.27],
  [0, 0.22],
  [-0.02, 0.02],
  [-0.12, 0],
  [-0.23, 0.02],
  [-0.26, 0.32],
  [-0.42, 0.36],
  [-0.62, 0.34],
  [-0.8, 0.44],
  [-0.87, 0.64],
  [-0.83, 0.82],
  [-0.71, 0.82],
  [-0.68, 0.65],
  [-0.6, 0.57],
  [-0.52, 0.62],
  [-0.45, 0.76],
  [-0.34, 0.84],
  [-0.2, 0.84],
];

async function shadows(tour) {
  const { page, point, move, until, down, up } = tour;
  const phone = page.viewportSize().width < 600;
  const unit = await page
    .locator('[data-film] .shot')
    .nth(2)
    .locator('.mark')
    .evaluate((el) => el.getBoundingClientRect().width);
  await until(10);
  // Bori shows how it goes until the pointer is there.
  let frame = 10;
  for (const frames of [12, 5, 2]) await move((frame += frames), await point('[data-wood]'));
  await down();
  const [x, y] = await point('[data-wood]');
  await move((frame += 46), [x + 0.83 * unit, y + 0.13 * unit]);
  frame = await says(tour, 'came', frame, frame + 200);
  await until((frame += 26));
  await up();
  await travel(tour, 3, frame, (frame += 50));
  await until((frame += 8));

  const sheet = await page.locator('[data-sheet]').boundingBox();
  /** The sheet is so wide to both sides of its middle, and it hangs between these two heights. */
  const half = phone ? 0.8 : 1.08;
  const place = ([u, v]) => [
    sheet.x + ((u / half + 1) / 2) * sheet.width,
    sheet.y + ((1.24 - v) / 1.12) * sheet.height,
  ];
  const [size, middle] = phone ? [0.56, 0.42] : [0.66, 0.58];
  const draw = (t) => {
    const [a, b] = along(ELEPHANT, t);
    return place([middle + a * size, 0.42 + b * size]);
  };
  await move((frame += 14), draw(0));
  await down();
  await until((frame += 78), draw);
  await up();
  await until((frame += 34));
  for (const frames of [10, 3]) await move((frame += frames), await point('[data-mine]'));
  await down();
  const mine = await point('[data-mine]');
  await move((frame += 46), [mine[0] - ((phone ? 0.24 : 0.36) / half / 2) * sheet.width, mine[1]]);
  frame = await says(tour, 'met', frame, frame + 160);
  await until((frame += 50));
  await up();
  console.log('end', frame);
}
shadows.before = (page) => arrive(page, 2, 4);
shadows.still = {
  async next(page) {
    await page.clock.runFor(2400);
    await press(page, '[data-wood]', 'ArrowRight', 2300);
    await page.clock.runFor(5200);
  },
  // The rabbit has waited, and the giant has come.
  last: (page) => page.clock.runFor(11600),
};
export default shadows;
