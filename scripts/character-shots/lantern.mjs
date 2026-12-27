// A light that comes too fast, a look inside, one weight moved, and then the same light again.
export default async function ({ point, move, until, page, down, up }) {
  const film = page.locator('[data-film]');
  const words = JSON.parse(await film.locator('[data-say]').textContent());
  const line = () => film.locator('[data-line]').textContent();
  const phone = page.viewportSize().width < 600;
  const lamp = '[data-film] [data-lamp]',
    handle = '[data-film] [data-weight="mo"]';
  // A mouse is the light. A finger has to take hold of it, and stays a little below what it shows.
  const low = phone ? 34 : 0;
  const take = () => phone && down();
  const leave = () => phone && up();
  // Where a place of the clearing is on the screen.
  const [left, top, unit] = await film.locator('[data-mark]').evaluate((mark) => {
    const box = mark.getBoundingClientRect();
    return [box.left, box.top, box.width];
  });
  const place = (x, y) => [left + (x - 0.9) * unit, top - y * unit + low];
  const middle = place(0.16, 0.86);
  // While he is afraid the weight can be outside of a small screen.
  const weight = async () => {
    const box = await page.locator(handle).boundingBox();
    return [Math.max(24, box.x + box.width / 2), box.y + box.height / 2];
  };

  // Both of them first have to find their places, and a finger gets there sooner than a mouse.
  await move(phone ? 14 : 7, await point(lamp, 0, 0.5, phone ? 0.5 : 0.76));
  await take();
  await move(phone ? 23 : 24, phone ? place(-0.2, 0.92) : middle);
  await until(39);
  if ((await line()) !== words.fast_mo) throw new Error('Mo was not startled: ' + (await line()));

  // Over his head, and down behind it. He is still afraid, so the weight does not keep still.
  let at = place(-1.1, 1.92);
  await move(55, at);
  for (let frame = 56; frame <= 74; frame++) {
    const to = await weight();
    at = at.map((v, i) => v + (to[i] + (i ? low : 0) - v) * ((frame - 55) / 19) ** 2);
    await move(frame, at);
  }
  await leave();
  let frame = 74;
  while (!(await page.locator(handle + '[data-lit]').count())) {
    if (++frame > 120) throw new Error('The light did not find the weight');
    await until(frame);
  }
  await until((frame += 14));
  await move((frame += 3), await weight());
  await down();
  const start = frame;
  while (+(await page.locator(handle).getAttribute('aria-valuenow')) > 12) {
    if (++frame > start + 45) throw new Error('The weight did not move: ' + (await line()));
    // The pointer always pulls a little ahead, along the rail.
    const way = await page
      .locator(handle)
      .evaluate((el) => parseFloat(el.style.getPropertyValue('--way')));
    const [x, y] = await weight();
    await move(frame, [x - 0.13 * unit * Math.cos(way), y - 0.13 * unit * Math.sin(way)]);
  }
  await until((frame += 6));
  await up();
  console.log('moved', start, frame, await line());

  // The lantern hangs above the weight.
  if (phone) await move((frame += 4), await point(lamp, 0, 0.5, 0.2));
  await take();
  await move((frame += 11), place(-0.4, 1.85));
  await move((frame += 17), middle);
  while (!(await line()).startsWith(words.same.split('{')[0])) {
    if (++frame > 270) throw new Error('They did not meet at once: ' + (await line()));
    await until(frame);
  }
  await leave();
  console.log('met', frame, await line());
}
