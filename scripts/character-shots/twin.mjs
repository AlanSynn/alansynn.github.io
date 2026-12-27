// A hand shows the wooden rabbit how long to wait. The next evening that is too short, and there is a whisker in the grass.
// This one takes longer than the others, because it needs three evenings.
export default async function ({ point, move, click, until, page, down, up }) {
  const film = page.locator('[data-film]');
  const words = JSON.parse(await film.locator('[data-say]').textContent());
  const line = () => film.locator('[data-line]').textContent();
  // Goes on until the page says something that begins like this.
  let frame = 0;
  const says = async (key, last) => {
    const text = words[key].split('{')[0];
    while (!(await line()).startsWith(text)) {
      if (++frame > last) throw new Error(`It never said “${text}”: ${await line()}`);
      await until(frame);
    }
    console.log(key, frame, await line());
  };
  const unit = (await film.locator('[data-mark]').boundingBox()).width;
  const from = await point('[data-film] [data-paw]');
  await move(19, from);
  await down();
  if (!(await page.locator('[data-film][data-hand]').count())) throw new Error('Missed the paw');
  await move((frame = 43), [from[0] - 0.566 * unit, from[1] - 0.21 * unit]);
  await says('taught', 130);
  await up();
  await move((frame += 14), await point('[data-film] [data-alone]'));
  await click();
  frame += 3;
  await says('startled_board', 275);
  // The twin is on its way home when somebody brings it the whisker.
  await move((frame += 12), await point('[data-film] .wire'));
  await down();
  await move((frame += 20), await point('[data-film] [data-paw]'));
  await up();
  if (!(await page.locator('[data-film][data-on]').count()))
    throw new Error('The whisker is not on the twin: ' + (await line()));
  await move((frame += 14), await point('[data-film] [data-alone]'));
  await click();
  frame += 3;
  // Now it waits for as long as Mo needs, and somebody who has only been watching wants to try it herself.
  await says('met_wire', 540);
  await says('herself', 680);
}
