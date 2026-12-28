// Joins the meadow to the page: the paw, the pin, the meadow itself, and what the page says.
import { noseOf } from '../meeting/perform';
import { Story, fill } from '../after/story';
import { clamp, type V3 } from '../stage/math';
import { FEW, MANY, type Dot } from './arm';
import { MeadowFilm } from './film';

const story = new Story<MeadowFilm>(document.querySelector<HTMLElement>('[data-film]')!);
const { words } = story;
const [paw, pin, field, fresh, save] = ['small', 'pin', 'field', 'fresh', 'save'].map((name) =>
  story.find(name),
);

async function start() {
  if (!(await story.open((painter, cast) => new MeadowFilm(painter, cast)))) return;
  const { film } = story;
  const { arm, line } = film;
  const times = () => {
    const whole = Math.round(arm.times);
    const near = Math.abs(arm.times - whole) < 0.05;
    return near ? ['two', 'three', 'four', 'five'][whole - 2] : arm.times.toFixed(1);
  };
  const say = (key: string, next?: string, wait?: number) => {
    const text = (k: string) => fill(words[k], { times: times() });
    story.say(text(key), next && text(next), wait);
  };

  // ---- the paw
  let hand: Dot = [0, 0]; // where it took the paw
  /** What the ring asks for: first the paw, then the pin, and then the paw again, to see the difference. */
  let next = paw;
  const take = () => {
    story.begin();
    film.pen();
    say('drawing');
  };
  const leave = () => {
    film.lift();
    if (line.empty) return say('draw');
    next = pin;
    say('drawn');
  };
  story.drag(
    paw,
    (at) => {
      take();
      hand = film.under(...at, 0.28);
    },
    (at) => {
      const [x, z] = film.under(...at, 0.28);
      film.tow(x - hand[0], z - hand[1]);
    },
    leave,
  );
  paw.addEventListener('pointerenter', () => (film.waits = true));
  paw.addEventListener('pointerleave', () => (film.waits = false));

  // ---- the pin, which decides how many times bigger the drawing gets
  let turning = false;
  const turn = () => {
    const text = fill(words.scale, { times: times() });
    pin.setAttribute('aria-valuenow', arm.times.toFixed(1));
    pin.setAttribute('aria-valuetext', text);
    pin.querySelector('span')!.textContent = text;
    next = paw;
    say('pinned');
  };
  story.drag(
    pin,
    () => {
      story.begin();
      turning = true;
      turn();
    },
    (at) => {
      arm.slide(film.under(...at, 0.28));
      turn();
    },
    () => {
      turning = false;
      say('pinned', 'draw');
    },
  );
  pin.addEventListener('keydown', (e) => {
    const way = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
    if (!way) return;
    e.preventDefault();
    story.begin();
    arm.times = clamp(Math.round(arm.times * 2 + way) / 2, FEW, MANY);
    turn();
  });

  // ---- the meadow, seen from above
  const touch = (at: Dot) => {
    story.begin();
    film.pen(at);
    say('above');
  };
  story.drag(
    field,
    (at) => touch(film.under(...at)),
    (at) => film.trace(film.under(...at)),
    () => film.lift(),
  );

  // ---- arrow keys draw too, with the paw or right on the meadow
  const keys = new Set<string>();
  for (const grip of [paw, field]) {
    const stop = () => {
      if (!keys.size) return;
      keys.clear();
      if (grip === paw) leave();
      else film.lift();
    };
    grip.addEventListener('keydown', (e) => {
      if (!e.key.startsWith('Arrow')) return;
      e.preventDefault();
      if (!keys.size) {
        if (grip === paw) take();
        else touch(film.end);
      }
      keys.add(e.key);
    });
    grip.addEventListener('keyup', (e) => {
      if (keys.size === 1 && keys.has(e.key)) stop();
      else keys.delete(e.key);
    });
    grip.addEventListener('blur', stop);
  }
  const press = (seconds: number) => {
    if (!keys.size) return;
    const far = film.wished;
    const step = 0.9 * seconds;
    film.trace([
      far[0] + (+keys.has('ArrowRight') - +keys.has('ArrowLeft')) * step,
      far[1] + (+keys.has('ArrowDown') - +keys.has('ArrowUp')) * step,
    ]);
  };

  fresh.addEventListener('click', () => {
    story.begin();
    film.wipe();
    next = paw;
    say(film.above ? 'empty' : 'draw');
  });

  // ---- a picture to keep: what is below the headline, without the page around it, and sharp enough to print
  save.addEventListener('click', () => {
    const { width, height } = story;
    const { shots } = film;
    const [top, low] = (film.tall ? [0.32, 0.83] : [0.13, 0.92]).map((k) => k * height);
    const shot = shots.at(-1)!;
    const card = { ...shot, at: [shot.at[0], shot.at[1] - top] as [number, number] };
    film.shots = shots.map(() => card);
    film.flies.settle();
    film.frame([card, card], width, low - top, Math.sqrt(4e6 / (width * (low - top))));
    film.shots = shots;
    story.canvas.toBlob((blob) => {
      if (!blob) return;
      const a = Object.assign(document.createElement('a'), {
        href: URL.createObjectURL(blob),
        download: words.file + '.png',
      });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      say('saved');
    });
  });

  // ---- what the page says
  story.enter = (scene) => {
    if (scene === 2) say('draw');
    if (scene === 3) say(line.by === 'bori' ? 'hers' : line.empty ? 'empty' : 'yours');
  };
  film.ended = () => say('ended');
  story.measured = () => {
    const [next, last] = story.marks.slice(2);
    const bori = getComputedStyle(last).getPropertyValue('--bori').trim().split(/\s+/);
    film.stays = { next: noseOf(next), last: noseOf(last), bori: bori.map(Number) as V3 };
    film.tall = matchMedia('(max-width: 720px), (max-aspect-ratio: 1/1)').matches;
  };
  story.each = (seconds) => {
    press(seconds);
    const { view, end, drawing, since } = film;
    const { small, first } = arm.joints;
    story.put(paw, view.place([small[0], 0.3, small[1]]));
    story.put(pin, view.place([first[0], 0.26, first[1]]));
    paw.toggleAttribute('data-ring', next === paw && !turning && !drawing);
    pin.toggleAttribute('data-ring', turning || (next === pin && !drawing && since > 2));
    if (film.scene !== 3) return;
    // The sheet lies on the part of the meadow that can be drawn on, and its ring on the end of the line.
    const corners = film.corners.map(([x, z]) => view.place([x, 0, z]));
    const [xs, ys] = [0, 1].map((k) => corners.map((corner) => corner[k]));
    const [left, top] = [Math.min(...xs), Math.min(...ys)];
    const [x, y] = view.place([end[0], 0.1, end[1]]);
    field.style.cssText = `left:${left}px;top:${top}px;width:${Math.max(...xs) - left}px;height:${Math.max(...ys) - top}px;--x:${x - left}px;--y:${y - top}px`;
    field.toggleAttribute('data-ring', !drawing && since > 3);
  };
  story.run();
}
start().catch((problem) => console.error(problem));
