// Joins the shadow play to its page: what the hand holds, the line on the sheet, and the puppets that are waiting.
import { Story, fill } from '../after/story';
import { print } from '../meeting/paper';
import { noseOf } from '../meeting/perform';
import { clamp } from '../stage/math';
import { path, type Dot } from './cut';
import { ShadowFilm } from './film';
import { sheetOf } from './page';
import { LOW, TOP, world } from './place';

const story = new Story<ShadowFilm>(document.querySelector<HTMLElement>('[data-film]')!);

/** Arrow keys that are down right now, as a way to the right and up. */
function keysOf(el: HTMLElement) {
  const down = new Set<string>();
  el.addEventListener('keydown', (e) => {
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    down.add(e.key);
  });
  el.addEventListener('keyup', (e) => down.delete(e.key));
  el.addEventListener('blur', () => down.clear());
  return () =>
    down.size && {
      right: +down.has('ArrowRight') - +down.has('ArrowLeft'),
      up: +down.has('ArrowUp') - +down.has('ArrowDown'),
    };
}

function play() {
  const { film, words } = story;
  const [wood, pad, mine, here, row] = ['wood', 'sheet', 'mine', 'here', 'row'].map((name) =>
    story.find(name),
  );
  const say = (key: string, seconds = 0) =>
    story.say(fill(words[key], { seconds: seconds.toFixed(1) }));
  const ring = (el: HTMLElement, on: boolean) => el.toggleAttribute('data-ring', on);

  // ---- the wood in front of the lamp
  story.drag(
    wood,
    (at) => film.lift(...at),
    (at) => film.carry(...at),
    () => film.drop(),
  );
  // Nobody has to catch it: it stands still as soon as a hand is there.
  wood.addEventListener('pointerenter', () => (film.wood.still = true));
  wood.addEventListener('pointerleave', () => (film.wood.still = false));
  const steer = keysOf(wood);

  // ---- the sheet: whoever stands there can be taken, and anywhere else a line begins
  let line: Dot[] | null = null;
  for (const el of [mine, pad, here])
    story.drag(
      el,
      (at) => {
        const p = film.sheet(...at);
        if (el === mine || film.near(p)) {
          if (!film.played) say('hint_play');
          film.grab(p);
        } else film.draw((line = [p]));
      },
      (at) => {
        const p = film.sheet(...at);
        if (!line) return film.pull(p);
        const [x, y] = line[line.length - 1];
        if (Math.hypot(p[0] - x, p[1] - y) < 0.006) return;
        line.push(p);
        film.draw(line);
      },
      () => {
        film.has = false;
        if (!line) return;
        const found = film.finish(line);
        if (found) shelve();
        say(found ? 'hint_play' : 'dot');
        line = null;
      },
    );
  const lead = keysOf(mine);

  // ---- the puppets that have been made
  const shelve = () => {
    row.replaceChildren(
      ...film.made.map(({ figure }, n) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', n ? fill(words.puppet, { n }) : words.rabbit);
        const [left, right, low, top] = figure.box;
        const size = Math.max(right - left, top - low) * 100;
        const [x, y] = [(left + right) * 50 - size / 2, (top + low) * -50 - size / 2];
        button.innerHTML = `<svg viewBox="${x} ${y} ${size} ${size}" aria-hidden="true"><path d="${path(figure, 100)}" fill-rule="evenodd"/></svg>`;
        button.addEventListener('click', () => {
          film.cast(film.made[n]);
          say('hint_play');
          mine.focus({ preventScroll: true });
        });
        return button;
      }),
    );
    row.scrollLeft = row.scrollWidth;
  };
  shelve();
  story.find('more').addEventListener('click', () => {
    film.wipe();
    say('hint_draw');
  });
  story
    .find('print')
    .addEventListener('click', () => print([sheetOf(film.hero.cutout.figure, words)]));

  // ---- what there is to say
  film.onnews = say;
  story.enter = (scene) => {
    if (scene === 2) say('hint_wood');
    if (scene === 3) say(film.played ? 'hint_play' : 'hint_draw');
  };
  story.measured = () => {
    film.half = story.width > story.height ? 1.08 : 0.8;
    film.noses = [noseOf(story.marks[2]), noseOf(story.marks[3])];
  };

  let placed = '';
  story.each = (seconds) => {
    const { view, scene } = film;
    film.gear = clamp(film.shots[scene].scale / 400, 0.45, 1);
    if (scene === 2) {
      const keys = steer();
      if (keys) film.shift(keys.up * 0.3 * seconds, keys.right * 0.42 * seconds);
      story.put(wood, view.place(film.hold));
      ring(wood, !film.has && !film.wood.tried && film.at > 1.9);
      return;
    }
    const keys = lead();
    if (keys) {
      if (!film.played) say('hint_play');
      film.walk(keys.right * 0.42 * seconds, keys.up * 0.9 * seconds);
    }
    const { half } = film;
    const corners = [-half, half].flatMap((u) =>
      [LOW, TOP].map((y) => view.place(world([u, y, 0]))),
    );
    const [xs, ys] = [0, 1].map((k) => corners.map((p) => p[k]));
    const [left, top] = [Math.min(...xs), Math.min(...ys)];
    const box = `left:${left.toFixed()}px;top:${top.toFixed()}px;width:${(Math.max(...xs) - left).toFixed()}px;height:${(Math.max(...ys) - top).toFixed()}px`;
    if (box !== placed) pad.style.cssText = placed = box;
    story.put(mine, view.place(film.heart));
    story.put(here, view.place(world([0.7 * half, 0.8, 0])));
    ring(here, !line && (!film.played || film.empty) && film.at > 2.95);
    ring(mine, film.played && !film.alone && !film.has && !film.moved);
    mine.hidden = film.alone;
    here.hidden = !here.hasAttribute('data-ring');
    story.root.toggleAttribute('data-played', film.played);
    const now = film.alone ? -1 : film.made.indexOf(film.hero.cutout);
    [...row.children].forEach((button, i) => {
      if (button.getAttribute('aria-pressed') !== String(i === now))
        button.setAttribute('aria-pressed', String(i === now));
    });
  };
}

story
  .open((painter, cast) => new ShadowFilm(painter, cast))
  .then((open) => {
    if (!open) return;
    play();
    story.run();
  })
  .catch((problem) => console.error(problem));
