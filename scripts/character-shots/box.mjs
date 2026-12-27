// The forest turns out to be in a box. Turned back, the hello is a goodbye, and behind it somebody makes the wait shorter.
export default async function ({ point, move, drag, click, until, page }) {
  const film = page.locator('[data-film]');
  const words = JSON.parse(await film.locator('[data-say]').textContent());
  const line = () => film.locator('[data-line]').textContent();
  const check = async (ok, problem) => {
    if (!ok) throw new Error(`${problem}: ${await line()}`);
  };
  const phone = page.viewportSize().width < 600;
  let at = phone ? [200, 700] : [900, 760];
  await move(62, at);
  // The grip still goes around while the pointer comes for it.
  for (let frame = 63; frame <= 88; frame++) {
    const { x, y, width } = await page.locator('[data-film] [data-ring]').boundingBox();
    const grip = [x + width / 2, y + width / 2];
    at = at.map((v, i) => v + (grip[i] - v) * ((frame - 62) / 26) ** 2);
    await move(frame, at);
  }
  const crank = '[data-film] [data-crank]';
  const [x, y] = await point(crank);
  // Seen from the front its circle is a narrow ellipse.
  const high = ((await page.locator(crank).boundingBox()).width - 54) / 2,
    wide = high * 0.4;
  const from = Math.atan2((at[0] - x) / wide, (at[1] - y) / high);
  await drag(136, (t) => {
    const a = from + t * 2.1 * 2 * Math.PI;
    return [x + wide * Math.sin(a), y + high * Math.cos(a)];
  });
  await check((await line()) === words.goodbye, 'It did not notice the goodbye');
  await move(145, await point('[data-film] [data-flip]'));
  await click();
  let frame = 148;
  while (!(await page.locator('[data-film][data-side="back"]').count())) {
    if (frame > 200) throw new Error('The box did not turn around');
    await until(++frame);
  }
  await until(frame + 4);
  const end = await point('[data-film] [data-end]');
  await move(frame + 15, end);
  await drag(frame + 40, (t) => [end[0], end[1] - (phone ? 32 : 87) * t]);
  await check((await line()).includes(words.fled.split('}')[1]), 'The wait is not shorter');
  console.log('back at', frame, await line());
}
