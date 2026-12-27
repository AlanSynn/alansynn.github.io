// Bori waits, a board is cut, and then somebody makes the wait shorter.
export default async function ({ point, move, until, page, down, up }) {
  const line = () => page.locator('[data-film] [data-line]').textContent();
  const phone = page.viewportSize().width < 600;
  const [x, y] = await point('[data-paw]');
  await move(14, [x, y]);
  await down();
  if (!(await page.locator('[data-film][data-hand]').count())) throw new Error('Missed the paw');
  await move(40, phone ? [x - 50, y - 30] : [x - 92, y - 45]);
  await until(98);
  await up();
  let frame = 98;
  while (!(await page.locator('[data-film][data-show]').count())) {
    if (frame > 200) throw new Error('The board was never finished: ' + (await line()));
    await until(++frame);
  }
  console.log('cut', frame, await line());
  await until(frame + 34);
  const end = await point('[data-end]');
  await move(frame + 48, end);
  await down();
  await move(frame + 74, [end[0] - (phone ? 105 : 185), end[1]]);
  await up();
  console.log('shorter', await line());
  await until(300);
  console.log('after', await line());
}
