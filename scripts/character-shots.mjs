import acorns from './character-shots/acorns.mjs';
import box from './character-shots/box.mjs';
import lantern from './character-shots/lantern.mjs';
import meadow from './character-shots/meadow.mjs';
import seesaw from './character-shots/seesaw.mjs';
import send from './character-shots/send.mjs';
import shadows from './character-shots/shadows.mjs';
import twin from './character-shots/twin.mjs';
import under from './character-shots/under.mjs';
import yours from './character-shots/yours.mjs';

// The pointer in each film drives the same controls a visitor can use.
// Coordinates are relative to the live stage, including at phone size.
export const characterShots = {
  under,
  twin,
  box,
  lantern,
  yours,
  send,
  seesaw,
  meadow,
  acorns,
  shadows,
  async table({ point, move, drag, dragTo, until, click, page }) {
    const board = '[data-bench] [data-board]';
    const paw = '[data-bench] [data-paw]';
    await move(17, await point(board, 0, 0.85, 0.77));
    await dragTo(58, await point(board, 0, 0.14, 0.77));
    await until(66);
    const [x, y] = await point(paw);
    const amplitude = Math.min(115, page.viewportSize().width * 0.15);
    await move(79, [x, y]);
    await drag(133, (t) => [
      x + amplitude * (0.24 - 0.24 * Math.cos(4 * Math.PI * t)),
      y + amplitude * 0.95 * Math.sin(4 * Math.PI * t),
    ]);
    await until(140);
    await move(157, await point('[data-bench] [data-play]'));
    await click();
    console.log('board', await page.locator('[data-bench] [data-cue]').textContent());
  },
  async stage({ point, move, until, page, down, up }) {
    const paw = '[data-film] [data-paw]';
    const lamp = '[data-film] [data-lamp]';
    await move(16, await point(paw));
    await down();
    if (!(await page.locator('[data-film][data-hand]').count())) throw new Error('Missed the paw');
    await move(45, await point(lamp));
    await until(134);
    await up();
    await move(150, [page.viewportSize().width * 0.93, page.viewportSize().height * 0.82]);
    const first = await page.locator('[data-film] [data-line]').textContent();
    console.log('first response', first);
    const target = await page
      .locator('[data-film] .shot.two')
      .evaluate((el) => el.getBoundingClientRect().top);
    for (let frame = 151; frame <= 191; frame++) {
      const t = (frame - 150) / 41;
      await page.evaluate(
        (top) => scrollTo({ top, behavior: 'instant' }),
        target * t * t * (3 - 2 * t),
      );
      await until(frame);
    }
    await until(299);
    const second = await page.locator('[data-film] [data-line]').textContent();
    console.log('second response', second);
    const words = JSON.parse(await page.locator('[data-film]').getAttribute('data-words'));
    const wait = first.match(/\d+\.\d+/)?.[0];
    if (
      !wait ||
      first !== words.met_bori.replace('{seconds}', wait) ||
      second !== words.apart_mo.replace('{seconds}', wait)
    )
      throw new Error('The two greetings did not show different responses to the same wait.');
  },
  async hello({ point, move, drag, click, page, until }) {
    const field = await page.locator('[data-pad]').boundingBox();
    const [x, y] = await point('[data-pad]', 0, 0.28, 0.53);
    await move(19, [x, y]);
    await drag(55, (t) => [
      x + field.width * (Math.sin(4 * Math.PI * t) * 0.103 + 0.035 * t),
      y - field.height * (0.21 * Math.sin(Math.PI * t) + 0.026 * (1 - Math.cos(Math.PI * 4 * t))),
    ]);
    await move(81, await point('[data-cast="pip"]'));
    await click();
    await move(123, await point('[data-cast="kit"]'));
    await click();
    await until(162);
    if ((await page.locator('[data-view]').getAttribute('data-ready')) !== 'directed')
      throw new Error('The wave wasn’t recorded');
    await page.locator('#cast').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    await move(177, await point('[data-time]', 0, 0.56));
    await click();
  },
  async pencil({ point, move, drag, click, page }) {
    const [x, y] = await point('#pencil [data-tug]');
    const field = await page.locator('#pencil .sheet-art').boundingBox();
    await move(18, [x, y]);
    await drag(44, (t) => [
      x + field.width * 0.064 * Math.sin(4 * Math.PI * t),
      y - field.height * 0.138 * Math.sin(Math.PI * t),
    ]);
    await move(69, await point('#pencil [data-draw]'));
    await click();
    // Draw a new pointed-eared creature in one stroke.
    const outline = [
      [0.36, 0.38],
      [0.35, 0.2],
      [0.44, 0.26],
      [0.49, 0.245],
      [0.55, 0.26],
      [0.66, 0.18],
      [0.65, 0.38],
      [0.69, 0.49],
      [0.65, 0.58],
      [0.59, 0.62],
      [0.64, 0.71],
      [0.72, 0.6],
      [0.72, 0.77],
      [0.65, 0.82],
      [0.57, 0.8],
      [0.55, 0.88],
      [0.52, 0.89],
      [0.5, 0.81],
      [0.46, 0.89],
      [0.41, 0.88],
      [0.43, 0.66],
      [0.33, 0.55],
      [0.31, 0.47],
      [0.36, 0.38],
    ];
    const p = ([u, v]) => [field.x + field.width * u, field.y + field.height * v];
    await move(87, p(outline[0]));
    await drag(149, (t) => {
      const k = t * (outline.length - 1),
        i = Math.min(Math.floor(k), outline.length - 2);
      return p(outline[i].map((v, j) => v + (outline[i + 1][j] - v) * (k - i)));
    });
    await move(174, await point('#pencil [data-save]'));
    const transferred = await page
      .locator('#pencil [data-subject]')
      .evaluate((el) => el.textContent.trim() === el.dataset.new);
    if (!transferred) throw new Error('The new outline did not receive the gesture');
  },
  async audition({ point, move, click, page, until }) {
    await move(34, await point('[data-choose="1"] .pick'));
    await click();
    await move(92, await point('[data-choose="0"] .pick'));
    await click();
    await move(129, await point('a[href="#audition-notes"]'));
    await click();
    await page
      .locator('#audition-notes')
      .evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    await until(141);
    await move(161, await point('[data-hold="0"]'));
    await click();
    const target = page.locator('[data-change="2"]');
    await target.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'nearest' }));
    await move(184, await point('[data-change="2"]'));
    await click();
  },
};
