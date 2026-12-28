// A hand leans Mo on the plank until Bori sees over the old log, and rolls the log closer to Mo until the two of them rock
// by themselves. Then two little ones lift Mo, as soon as the log lies in the right place.
import { arrive, press, says, travel } from './after.mjs';

async function seesaw(tour) {
  const { page, point, move, click, until, down, up } = tour;
  /** One unit of the clearing, in pixels. */
  const unit = await page
    .locator('[data-film] .shot')
    .nth(2)
    .locator('.mark')
    .evaluate((el) => el.getBoundingClientRect().width);
  let frame = 10;
  /** Rolls the log two steps to the left. */
  const roll = async () => {
    for (const frames of [16, 4]) await move((frame += frames), await point('[data-log]'));
    const [x, y] = await point('[data-log]');
    await down();
    await move((frame += 30), [x - 0.52 * unit, y]);
    await up();
  };
  await until(frame);
  await move((frame += 14), await point('[data-nose]'));
  await down();
  const [x, y] = await point('[data-nose]');
  await move((frame += 36), [x, y + 1.5 * unit]);
  frame = await says(tour, 'up', frame, frame + 70);
  await up();
  frame = await says(tour, 'seen', frame, frame + 130);
  await until((frame += 34));
  await roll();
  frame = await says(tour, 'rock', frame, frame + 150);
  await until((frame += 20));
  await travel(tour, 3, frame, (frame += 46));
  await until((frame += 20));
  for (const friend of [2, 1]) {
    for (const frames of [12, 2])
      await move((frame += frames), await point('[data-friend]', friend));
    await click();
    await until((frame += 14));
  }
  frame = await says(tour, 'stays', frame, frame + 100);
  await until((frame += 18));
  await roll();
  frame = await says(tour, 'rises', frame, frame + 120);
  await until((frame += 46));
  console.log('end', frame);
}
seesaw.before = (page) => arrive(page, 2, 5);
seesaw.still = {
  async next(page) {
    await page.clock.runFor(4200);
    await press(page, '[data-nose]', 'ArrowDown', 1400);
    // On a phone the camera first shows whom Bori has found, and then Mo again.
    await page.clock.runFor(8200);
  },
  async last(page) {
    await page.clock.runFor(2400);
    // The log goes as close to Mo as it can, and three friends hop on.
    for (let i = 0; i < 4; i++) await press(page, '[data-log]', 'ArrowLeft', 160);
    for (const friend of [1, 2, 3]) {
      await press(page, `[data-friend] >> nth=${friend}`, 'Enter', 60);
      await page.clock.runFor(700);
    }
    await page.clock.runFor(3300);
  },
};
export default seesaw;
