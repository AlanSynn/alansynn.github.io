// Joins the paper to the clearing. Whoever is drawn on it gets up, and then any part of them can say hello.
import type { Beat, Report } from '../stage/film';
import { clamp, type V3 } from '../stage/math';
import { Play, calm, noseOf } from '../meeting/perform';
import { Recorder } from '../meeting/record';
import { shelf } from '../meeting/shelf';
import { rehearse } from '../meeting/tape';
import { cutout } from './cutout';
import { BORI, YoursFilm } from './film';
import type { Made, Order } from './plush';
import { bird, many, rabbit, tall } from './ready';
import { read, type Dot, type Figure } from './shape';
import { CRAYONS, FIELD, PAPER } from './sheet';

type Spot = [number, number];
const root = document.querySelector<HTMLElement>('[data-film]')!;
const play = new Play<YoursFilm>(root);
const { words } = play;
const [paper, friend, pad, paw] = ['paper', 'friend', 'pad', 'paw'].map((name) => play.find(name));
const [crayons, spots, ready] = ['crayon', 'spot', 'ready'].map((name) => [
  ...root.querySelectorAll<HTMLButtonElement>(`[data-${name}]`),
]);
const sized = (line: Dot[], k: number) => line.map(([x, y]): Dot => [x * k, y * k]);
const READY: Record<string, Dot[]> = { bird, tall: sized(tall, 1.12), many: sized(many, 1.22) };
const small = Math.min(innerWidth, innerHeight) < 600;
const HAIRS = small ? 24000 : 42000;

/** Puts a drawing in the middle of the paper. */
function onPaper(line: Dot[]): Dot[] {
  const xs = line.map(([x]) => x);
  const middle = (Math.min(...xs) + Math.max(...xs)) / 2;
  const top = Math.max(...line.map(([, y]) => y));
  const low = Math.max(FIELD[1] + 0.06, 1.12 - top / 2);
  return line.map(([x, y]) => [x - middle, y + low]);
}

/** Sews coats, one after the other. Only the newest one counts. */
class Tailor {
  private readonly worker = new Worker(new URL('./sculptor.ts', import.meta.url), {
    type: 'module',
  });
  private last = 0;
  private done: (made: Made) => void = () => {};
  constructor() {
    this.worker.onmessage = ({ data: [name, made] }: MessageEvent<[number, Made]>) => {
      if (name === this.last) this.done(made);
    };
  }
  sew(order: Order) {
    return new Promise<Made>((resolve) => {
      this.done = resolve;
      this.worker.postMessage([++this.last, order]);
    });
  }
}

async function start() {
  if (!(await play.open((painter, cast) => new YoursFilm(painter, cast)))) return;
  const { film } = play;
  const { sheet, crayons: box } = film;
  const tailor = new Tailor();
  const crayon = () => CRAYONS[box.chosen];
  let figure: Figure | null = null;
  let need = 0;

  // ---- where everything stands
  let rows: V3[][] = [];
  const row = (from: number, step: number, z: number) =>
    CRAYONS.map((_, i): V3 => [from + i * step, 0, z + 0.05 * (i % 2)]);
  const numbers = (mark: HTMLElement, name: string) =>
    getComputedStyle(mark).getPropertyValue(name).trim().split(/\s+/).map(Number);
  /** The second shot makes room for whoever is there, for the crayons, and for Bori. */
  const meet = () => {
    const { guest, places } = film;
    const [, b] = play.shots;
    const [, right, top] = guest?.figure.box ?? [0, 0.5, 1.4];
    const edge = (guest?.home ?? 0.9) + right;
    const wide = play.width > play.height;
    const from = places.noses[1][0] - (wide ? 1.12 : 0.62);
    // Everything gets smaller when there is more of it, but a crayon stays as wide as a finger.
    let [scale, to, step] = [b.scale, 0, 0];
    for (let i = 0; i < 4; i++) {
      step = Math.max(0.15, 46 / scale);
      places.friend[1] = edge + (wide ? 0.3 + 4 * step : 0) + 0.46 * places.size + 0.08;
      to = wide ? places.friend[1] + 0.5 * places.size : edge + 0.12;
      scale = Math.min(
        b.scale,
        (play.width * 0.97) / (to - from),
        (play.height * (wide ? 0.72 : 0.5)) / Math.max(top, 1),
      );
    }
    places.sheet[1] = places.friend[1] + 0.5;
    // A narrow picture has no room beside it, but some in front of it.
    rows[1] = wide ? row(edge + 0.24, step, 0.05) : row(from + 0.62 * step, step, 0.8);
    play.shots[1] = {
      ...b,
      scale,
      point: [(from + to) / 2, 0, 0],
      at: [play.width * 0.5, b.at[1]],
    };
  };
  play.arrange = () => {
    const [a] = play.marks;
    const { places } = film;
    const step = Math.max(0.19, 46 / play.shots[0].scale);
    places.noses = play.marks.map(noseOf);
    [places.sheet[0]] = numbers(a, '--sheet');
    const [x, size] = numbers(a, '--friend');
    // Five crayons, and Bori next to them.
    const [first] = play.shots;
    const edge = first.point[0] + (play.width - first.at[0]) / first.scale - 0.46 * size;
    places.size = size;
    places.friend[0] = Math.min(edge, Math.max(x, places.sheet[0] + 2.4 * step + 0.44 * size));
    rows[0] = row(places.sheet[0] - 2 * step, step, 0.02);
    meet();
    film.arrange();
    box.homes = rows[film.phase === 'leap' || film.phase === 'here' ? 1 : 0];
    box.settle();
  };
  play.arrange();

  // ---- what the page says
  let turn = 0;
  /** One thing after the other, until something else happens. */
  const talk = (lines: string[], wait = 4200) => {
    const mine = ++turn;
    lines.forEach((text, i) =>
      i ? setTimeout(() => mine === turn && play.say(text), wait * i) : play.say(text),
    );
  };
  /** How much more of it there is than of the Bori next to it. */
  const ratio = () => (figure ? figure.area / (BORI * film.places.size ** 2) : 1);
  const tell = (key: string, seconds = 0) =>
    words[key]
      .replace('{seconds}', seconds.toFixed(1))
      .replace('{need}', need.toFixed(1))
      .replace('{hers}', (film.listeners.mo.body.patience * film.places.size ** 2).toFixed(1))
      .replace('{size}', ratio().toFixed(1))
      .replace('{late}', (film.guest?.late ?? 0).toFixed(2));
  let hellos = 0;
  film.onreport = ({ what, wait }: Report) => {
    if (film.phase !== 'here') return;
    // Only a hand that is still there can lead.
    if (what === 'lead') return void (film.holding && talk([words.lead, words.other], 6000));
    if (what === 'met') hellos++;
    const key =
      what === 'startled' && wait < 0.2
        ? 'rushed'
        : what === 'apart' && wait >= need
          ? 'far'
          : what;
    talk([
      tell(key, wait),
      ...(what === 'met' ? [words.other, ...(hellos === 1 ? [words.face] : [])] : [words.take]),
    ]);
  };

  // ---- from the line to somebody
  const card = () => cutout(film.guest!, crayon().wax, crayon().dye);
  const born = (line: Dot[]) => {
    const found = read(line);
    sheet.draw(line, crayon().wax, 1, !!found && !found.string);
    if (!found) {
      talk([words.nobody]);
      return false;
    }
    figure = found;
    film.begin_(found);
    tailor
      .sew({ figure: found, dye: crayon().dye, hairs: HAIRS })
      .then((made) => figure === found && film.sewn(found, made));
    return true;
  };
  film.onphase = (phase) => {
    root.dataset.phase = phase;
    root.toggleAttribute('data-ring', phase === 'here');
    const { guest } = film;
    if (phase === 'colour') talk([words.coat]);
    if (phase === 'swell' && guest) {
      need = film.listeners.mo.body.patience * guest.size ** 2;
      meet();
    }
    if (phase === 'leap') {
      const k = ratio();
      talk([tell(k > 1.12 ? 'bigger' : k < 0.88 ? 'smaller' : 'same'), words.take]);
      box.homes = rows[1];
    }
    if (phase === 'back') box.homes = rows[0];
    if (phase === 'here' && guest) {
      shelf.put({
        guest: card(),
        meeting: rehearse(film.hello.bori, { size: guest.size, nose: film.places.noses[1] }),
      });
      // The button that brought it here is gone.
      if (keyed) paw.focus({ preventScroll: true });
    }
    if (phase === 'paper') {
      sheet.faded = 0.4;
      talk([words.hint]);
      if (keyed) ready[0].focus({ preventScroll: true });
    }
  };

  // ---- the line
  const EXAMPLES = [sized(rabbit, film.places.size), ...Object.values(READY)].map(onPaper);
  let line: Dot[] = [];
  let shown = 0; // which example is on the paper
  let ghost = 0; // for how many seconds
  let replay: { line: Dot[]; t: number } | null = null; // a borrowed drawing draws itself
  let keyed = false; // whether the last button was pressed on a keyboard
  const wax = () => crayon().wax;
  const spot = (at: Spot): Dot => {
    const [x, y] = sheet.under(film.view, ...at);
    return [clamp(x, FIELD[0], FIELD[2]), clamp(y, FIELD[1], FIELD[3])];
  };
  const hold = (p: Dot, lift: number) => {
    box.hand = sheet.place(p, lift);
    film.seen = box.hand;
  };
  const again = () => {
    film.leave();
    figure = replay = null;
    line = [];
  };
  const begin = (at: Spot) => {
    replay = null;
    line = [spot(at)];
    sheet.faded = 1;
    box.exact = true;
    hold(line[0], 0);
    root.dataset.drawing = '';
    talk([words.drawing]);
  };
  const go = (e: PointerEvent) => {
    const { left, top } = play.stage.getBoundingClientRect();
    const all = e.getCoalescedEvents?.() ?? [];
    for (const { clientX, clientY } of all.length ? all : [e])
      line.push(spot([clientX - left, clientY - top]));
    hold(line[line.length - 1], 0);
  };
  const end = () => {
    delete root.dataset.drawing;
    box.exact = false;
    if (!born(line)) hold(line[line.length - 1], 0.12);
  };
  play.drag(
    paper,
    (at) => {
      play.begin();
      keyed = false;
      if (film.phase !== 'paper') return false;
      begin(at);
    },
    (_, e) => go(e),
    end,
  );
  paper.addEventListener('click', () => film.phase === 'here' && again());
  paper.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || film.phase !== 'paper' || replay) return;
    if ('drawing' in root.dataset) return;
    root.dataset.near = '';
    hold(spot(play.here(e)), 0.07);
  });
  paper.addEventListener('pointerleave', () => delete root.dataset.near);

  root.addEventListener('click', (e) => (keyed = e.detail === 0), true);
  ready.forEach((button) =>
    button.addEventListener('click', () => {
      play.begin();
      if (film.phase !== 'paper') return;
      line = [];
      replay = { line: onPaper(READY[button.dataset.ready!]), t: 0 };
    }),
  );
  play.find('new').addEventListener('click', () => {
    play.begin();
    again();
  });
  play.find('again').addEventListener('click', () => {
    play.begin();
    film.repeat();
  });

  // ---- the crayons
  const choose = (i: number) => {
    play.begin();
    if (box.chosen === i) return;
    box.chosen = i;
    crayons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    if (sheet.line.length > 1) sheet.draw(sheet.line, wax(), 1, !figure?.string);
    film.dye();
    if (film.phase === 'here') shelf.put({ guest: card() });
  };
  /** In a narrow picture they stand in front of whoever is there, who comes first all the same. */
  const crayonAt = ([x, y]: Spot) =>
    film.under(x, y)
      ? -1
      : crayons.findIndex(
          ({ offsetLeft: a, offsetTop: b, offsetWidth: w, offsetHeight: h }) =>
            x > a && x < a + w && y > b && y < b + h,
        );
  crayons.forEach((button, i) => {
    for (const type of ['pointerenter', 'focus'])
      button.addEventListener(type, () => (box.near = i));
    for (const type of ['pointerleave', 'blur'])
      button.addEventListener(type, () => (box.near = -1));
    button.addEventListener('click', () => choose(i));
    // Whoever does not let go of a crayon draws with it. They stand in front of the paper, after all.
    let from: Spot = [0, 0];
    play.drag(
      button,
      (at) => {
        from = at;
        choose(i);
      },
      (at, e) => {
        if ('drawing' in root.dataset) go(e);
        else if (film.phase === 'paper' && Math.hypot(at[0] - from[0], at[1] - from[1]) > 6)
          begin(from);
      },
      () => 'drawing' in root.dataset && end(),
    );
  });
  friend.addEventListener('click', () => {
    play.begin();
    film.greet();
  });

  // ---- the eyes and the mouth can go anywhere on it
  const marks = () => {
    const { guest, view } = film;
    return guest ? [...guest.eyes.map(({ at }) => at), guest.mouth].map(view.place) : [];
  };
  let moving: { i: number; off: Spot } | null = null;
  /** The eye or the mouth at a place in the picture, if it is closer than the part that says hello. */
  const markAt = ([x, y]: Spot, r: number) => {
    if (film.phase !== 'here') return -1;
    const [tip, ...all] = [film.view.place(film.tip), ...marks()].map(([a, b]) =>
      Math.hypot(a - x, b - y),
    );
    const i = all.indexOf(Math.min(...all));
    return all[i] < Math.min(r, tip) ? i : -1;
  };
  const place = (i: number, [x, y]: Spot) => film.guest?.place(i, film.view.eye, film.ray(x, y));
  /** The hair around them gets short, and longer again where they were. */
  const trim = () => {
    const { guest } = film;
    if (!guest || !figure) return;
    shelf.put({ guest: card() });
    tailor
      .sew({
        figure,
        dye: crayon().dye,
        hairs: HAIRS,
        marks: guest.marks.map(([x, y]): Dot => [x, y]),
      })
      .then(({ creature }) => film.guest === guest && film.redress(creature));
  };
  const look = (i: number) => spots.forEach((b, k) => b.toggleAttribute('data-near', k === i));
  // This comes before the hand takes hold of the part behind them.
  pad.addEventListener('pointerdown', (e) => {
    const at = play.here(e);
    if (e.button) return;
    const wax = crayonAt(at);
    if (wax >= 0) {
      e.stopImmediatePropagation();
      return choose(wax);
    }
    const i = markAt(at, e.pointerType === 'mouse' ? 15 : 20);
    if (i < 0) return;
    e.stopImmediatePropagation();
    play.begin();
    const [x, y] = marks()[i];
    moving = { i, off: [x - at[0], y - at[1]] };
    pad.setPointerCapture(e.pointerId);
    look(i);
  });
  pad.addEventListener('pointermove', (e) => {
    if (!moving) return;
    const [x, y] = play.here(e);
    place(moving.i, [x + moving.off[0], y + moving.off[1]]);
  });
  for (const type of ['pointerup', 'pointercancel'])
    pad.addEventListener(type, () => {
      if (!moving) return;
      moving = null;
      look(-1);
      trim();
    });
  spots.forEach((button, i) => {
    let later = 0;
    button.addEventListener('keydown', (e) => {
      const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
        e.key
      ];
      if (!way) return;
      e.preventDefault();
      play.begin();
      const [x, y] = marks()[i];
      place(i, [x + way[0] * 4, y + way[1] * 4]);
      clearTimeout(later);
      later = window.setTimeout(trim, 500);
    });
  });

  // ---- the hello
  let note: Recorder | null = null;
  let held = false;
  const move = play.hand({
    take: () => {
      note = new Recorder(film);
      held = true;
    },
  });
  play.stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || film.phase !== 'here' || film.holding || film.busy) return;
    if (moving) return;
    const at = play.here(e);
    const mark = markAt(at, 15);
    look(mark);
    const found = mark < 0 ? film.under(...at, 0.02) : null;
    if (e.target === pad) {
      box.near = crayonAt(at);
      pad.style.cursor = box.near < 0 ? '' : 'pointer';
    }
    // The ring stays where it is until somebody has found out what it is for.
    root.toggleAttribute('data-ring', !!found || (mark < 0 && !hellos));
    if (found && film.idle) film.point_(found);
  });

  /** An example draws itself on the empty paper, and after a while another one does. */
  const suggest = (seconds: number) => {
    const near = 'near' in root.dataset;
    const line = EXAMPLES[shown];
    if (!near || ghost < 2.4) ghost += seconds;
    if (ghost > 8.4 && !calm.matches) [ghost, shown] = [0, (shown + 1) % EXAMPLES.length];
    const k = calm.matches ? 1 : Math.min(1, ghost / 2.4);
    if (ghost - seconds < 2.4) sheet.draw(line, wax(), k, k >= 1);
    const want = k < 1 ? 1 : near ? 0.14 : ghost > 7.9 ? 0 : 0.62;
    sheet.faded += (want - sheet.faded) * (k < 1 ? 1 : Math.min(1, seconds * 6));
    if (!near) hold(line[Math.min(line.length - 1, Math.floor(k * line.length))], k < 1 ? 0 : 0.03);
  };
  play.before = (seconds) => {
    if (film.phase === 'paper') {
      if (replay) {
        replay.t = calm.matches ? 1 : Math.min(1, replay.t + seconds / 1.25);
        const { line: all, t } = replay;
        sheet.faded = 1;
        sheet.draw(all, wax(), t, t >= 1);
        hold(all[Math.min(all.length - 1, Math.floor(t * all.length))], 0);
        if (t >= 1) {
          replay = null;
          born((line = all));
        }
      } else if ('drawing' in root.dataset) sheet.draw(line, wax());
      else if (!play.used) suggest(seconds);
    } else if (film.phase === 'colour') hold(sheet.scribble, 0);
    else box.hand = film.seen = null;
  };
  play.after = (seconds) => {
    move(seconds);
    if (held && film.holding) {
      held = false;
      // Nobody would notice less than a tenth of a second.
      const slow = film.guest!.late > 0.095;
      talk([...(slow ? [tell('late')] : []), tell('wait')], 2400);
    }
    if (note && seconds) {
      note.add(seconds);
      if (note.over) {
        const meeting = film.guest && note.done();
        note = null;
        if (meeting)
          shelf.put({ meeting: { ...meeting, beats: smooth(meeting.beats) }, guest: card() });
      }
    }
    // The places of everything that can be touched.
    const { view, friend: bori } = film;
    const { wide, high } = PAPER;
    const corners = [-0.5, 0.5].flatMap((u) =>
      [0.06, 1].map((v) => view.place(sheet.place([u * wide, v * high]))),
    );
    box_(paper, corners);
    box_(friend, [
      view.place([bori.x - 0.36 * bori.size, 1.44 * bori.size, 0]),
      view.place([bori.x + 0.44 * bori.size, 0, 0]),
    ]);
    const [a, b] = box.homes.map((p) => view.place(p)[0]);
    const half = Math.max(44, b - a) / 2;
    box.homes.forEach((p, i) => {
      const [x, low] = view.place(p);
      const [, top] = view.place([p[0], 0.44, p[2]]);
      box_(crayons[i], [
        [x - half, Math.min(top, low - 48)],
        [x + half, low],
      ]);
      crayons[i].style.visibility = x > play.width - 12 ? 'hidden' : '';
    });
    marks().forEach((p, i) => play.put(spots[i], p));
  };
  const box_ = (el: HTMLElement, points: Spot[]) => {
    const [xs, ys] = [0, 1].map((k) => points.map((p) => p[k]));
    const [left, top] = [Math.min(...xs), Math.min(...ys)];
    Object.assign(el.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${Math.max(...xs) - left}px`,
      height: `${Math.max(...ys) - top}px`,
    });
  };

  play.start();
  talk([words.hint]);
  // The tailor sews something small first, so that the first real coat does not have to wait.
  const warm = read(onPaper(bird));
  if (warm) tailor.sew({ figure: warm, dye: crayon().dye, hairs: 3000 });
}

/** A fastener cannot tremble in its slot, so whatever is shorter than a quarter of a second is evened out. */
function smooth(beats: Beat[]): Beat[] {
  const out = beats.map((beat) => ({ ...beat }));
  for (const what of ['s', 'h', 'fear', 'courage', 'came', 'lead', 'open'] as const)
    for (let round = 0; round < 2; round++) {
      const was = out.map((beat) => beat[what]);
      out.forEach((beat, n) => {
        const r = Math.min(7, n, out.length - 1 - n);
        beat[what] = was.slice(n - r, n + r + 1).reduce((a, b) => a + b, 0) / (2 * r + 1);
      });
    }
  return out;
}

start().catch((problem) => console.error(problem));
