// One leg of the wooden walker is too short. A hand pulls it, lets the walker go, and holds it still until somebody dares
// to come out. Then everybody wants one.
import { arrive, says, travel } from './after.mjs';

async function send(tour) {
  const { page, point, move, click, until, down, up } = tour;
  const phone = page.viewportSize().width < 600;
  const foot = (i) => point('[data-leg]', i);
  await until(22);
  await travel(tour, 2, 22, 72);
  let frame = 128;
  await until(frame);
  // The cranks turn, so the foot has moved on by the time the pointer is there.
  for (const frames of [14, 5, 2]) await move((frame += frames), await foot(0));
  await down();
  const [x, y] = await foot(0);
  await move((frame += 26), [x - 4, y + (phone ? 32 : 68)]);
  await until((frame += 10));
  await up();
  await move((frame += 16), await point('[data-let]'));
  await click();
  frame = await says(tour, 'seen', frame + 3, frame + 160);
  for (const frames of [9, 3]) await move((frame += frames), await point('[data-still]'));
  await down();
  frame = await says(tour, 'mo', frame, frame + 260);
  await until((frame += 6));
  await up();
  await move((frame += 20), [x + (phone ? 120 : 420), y - 190]);
  await until((frame += 48));
  await travel(tour, 3, frame, (frame += 46));
  await until((frame += 45));
  // The next one gets a walk of its own.
  for (const frames of [12, 4, 2]) await move((frame += frames), await foot(1));
  await down();
  const [u, v] = await foot(1);
  await move((frame += 22), [u, v - (phone ? 16 : 36)]);
  await up();
  await move((frame += 14), await point('[data-let]'));
  await click();
  await until((frame += 60));
  console.log('end', frame);
}
send.before = (page) => arrive(page, 1, 6.5);
/** What to do in each scene before its picture is taken. */
send.still = {
  next: (page) => page.clock.runFor(7000),
  async last(page) {
    for (const seconds of [4.5, 4.5]) {
      await page.clock.runFor(seconds * 1000);
      await page.locator('[data-let]').evaluate((button) => button.click());
    }
    await page.clock.runFor(8000);
  },
};
export default send;
