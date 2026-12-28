// A hand turns the log once around, puts the missing acorn in, and leaves the crank to Bori. Then the little ones dance.
import { arrive, says, travel } from './after.mjs';

/** Where the handle is, all the way around. */
let round = [];
const handle = (page) =>
  page.locator('[data-crank]').evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return [x + width / 2, y + height / 2];
  });

async function acorns(tour) {
  const { page, point, move, click, until, down, up } = tour;
  const phone = page.viewportSize().width < 700;
  await until(12);
  const from = await handle(page);
  await move(26, from);
  await down();
  // Around with the handle, a little more than once, at twenty turns a minute.
  const far = round.map((p) => Math.hypot(p[0] - from[0], p[1] - from[1]));
  const start = far.indexOf(Math.min(...far));
  let frame = 26;
  for (let turned = 0; turned < 1.06;) {
    turned += Math.min(1, (frame - 25) * 0.12) / 75;
    const p = round[Math.round(start + turned * round.length) % round.length];
    await until(++frame, () => p);
  }
  await up();
  /** Taps the hole that asks for an acorn, as soon as it comes around. */
  const hole = page.locator('[data-here][data-ring]');
  const fill = async (last) => {
    while (!(await hole.count())) {
      if (++frame > last) throw new Error('No hole asked for an acorn');
      await until(frame);
    }
    for (const frames of [9, 3, 1]) await move((frame += frames), await point('[data-here]'));
    await click();
    frame += 3;
  };
  await fill(210);
  frame = await says(tour, 'rang', frame, frame + 90);
  await until((frame += 20));
  await travel(tour, 3, frame, (frame += 40));
  await until((frame += 10));
  await fill(frame + 80);
  frame = await says(tour, 'for_snow', frame, frame + 10);
  await until((frame += 22));
  // One more from the heap, for the brown one. Bori holds the log still for whoever aims at it.
  await move((frame += 12), await point('[data-heap]'));
  await down();
  await until((frame += 2));
  await move((frame += 20), phone ? [118, 572] : [648, 515]);
  await until((frame += 6));
  await up();
  frame = await says(tour, 'for_cocoa', frame, frame + 10);
  await until((frame += 60));
  console.log('end', frame);
}
acorns.before = async (page) => {
  await arrive(page, 2, 5);
  // Bori shows a little more than half a turn, slowly.
  const crank = page.locator('[data-crank]');
  await crank.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.clock.runFor(600);
  const seen = [];
  for (let i = 0; i < 112; i++) {
    seen.push(await handle(page));
    await page.clock.runFor(40);
  }
  await page.keyboard.press('Enter');
  await crank.evaluate((el) => el.blur());
  // Half a turn later the handle moves the opposite way. From there on, everything lies opposite.
  const way = (i) => Math.atan2(seen[i + 4][1] - seen[i][1], seen[i + 4][0] - seen[i][0]);
  const turned = seen.slice(0, -4).map((_, i) => Math.cos(way(i) - way(0)));
  const half = turned.indexOf(Math.min(...turned));
  const [first, last] = [seen[0], seen[half]];
  const there = seen.slice(0, half);
  round = [...there, ...there.map((p) => p.map((v, k) => first[k] + last[k] - v))];
  // Whoever comes back finds a log that nobody has turned yet.
  await arrive(page, 1, 4);
  await arrive(page, 2, 5);
};
acorns.still = {
  // Bori turns the log and waves with the other paw, and Mo nods.
  async next(page) {
    await page.clock.runFor(5000);
    const crank = page.locator('[data-crank]');
    await crank.press('Enter');
    await crank.evaluate((el) => el.blur());
    await page.clock.runFor(2750);
  },
  last: (page) => page.clock.runFor(7250),
};
export default acorns;
