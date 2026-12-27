// Joins the clearing to the page. A hand teaches the wooden rabbit a hello, and then it goes alone, one evening after the
// other.
import { RUSH } from '../stage/film';
import { clamp, mix } from '../stage/math';
import { Play, calm, noseOf } from '../meeting/perform';
import { needs } from './alone';
import { SEED, evenings, type Evening } from './evening';
import { FAR, FIRST, SHORT, TwinFilm } from './film';
import { UNIT } from './rabbit';
import { shared } from './shared';

const root = document.querySelector<HTMLElement>('[data-film]')!;
const play = new Play<TwinFilm>(root);
const { words } = play;
const [wire, bori, span, row, alone, fit] = ['wire', 'shy', 'span', 'nights', 'alone', 'fit'].map(
  (name) => play.find(name),
);
/** Nobody watches a twin that waits for longer than this, in seconds. */
const PATIENT = 11;
const cm = (far: number) => (far / UNIT / 10).toFixed(1);
const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (all, key) => String(values[key] ?? all));

/** One evening, and how it went. */
interface Night {
  n: number;
  mood: Evening;
  /** How long Mo needs, how long the twin waited, and how far its whisker reached. */
  need?: number | null;
  waited: number;
  feeler: number | null;
  what: 'met' | 'startled' | 'left';
}

async function start() {
  if (!(await play.open((painter, cast) => new TwinFilm(painter, cast)))) return;
  const { film } = play;
  play.arrange = () => {
    const nose = noseOf(play.marks[0]);
    film.settle(nose);
    film.hide = play.width < 720 ? 1.5 : 1.66;
    shared.nose = nose;
  };
  play.arrange();

  const moods = evenings(SEED);
  let latest = 1;
  /** The evening that is about to begin, or that is going on. */
  let tonight: Omit<Night, 'what'> | null = null;
  let running = false;
  let tried = 0; // evenings so far
  let paint = 99; // how far the new board has been painted, in seconds

  // ---- one evening
  const evening = (n: number) => fill(words.evening, { n }) + '. ';
  const describe = ({ what, need, waited, feeler }: Night) => {
    const how =
      need === null && what !== 'met'
        ? // On no evening is this a hello, however long the twin waits.
          what === 'startled'
          ? 'hurry'
          : 'away'
        : feeler === null
          ? what === 'startled' && waited < 0.3
            ? 'rushed'
            : `${what}_board`
          : what !== 'met' && feeler < FIRST * 1.2
            ? 'fast_wire'
            : `${what}_wire`;
    // Two numbers that look the same would explain nothing.
    const digits = need?.toFixed(1) === waited.toFixed(1) && what !== 'met' ? 2 : 1;
    return fill(words[how], {
      need: (need ?? 9).toFixed(digits),
      wait: waited.toFixed(digits),
      cm: cm(feeler ?? 0),
    });
  };
  /** Night falls. As soon as Mo has calmed down and the twin is home, it goes. */
  const send = (again?: Pick<Night, 'mood' | 'n'>) => {
    if (tonight && !running && !again) return;
    play.begin();
    film.back();
    film.leave();
    const { mood, n } = again ?? { mood: moods.next().value, n: ++latest };
    tonight = { mood, n, waited: 0, feeler: null };
    running = false;
    film.pass(mood, calm.matches);
    const how = ['awake', 'usual', 'tired', 'sleepy'];
    play.say(
      evening(n) + words[how[[0.3, 0.64, 0.86].filter((edge) => mood.sleepy > edge).length]],
    );
    alone.textContent = words.another;
    root.dataset.went = '';
  };
  /** Tried out in the dark, where nobody sees that the page has to think. */
  const think = () => {
    if (tonight && tonight.need === undefined)
      tonight.need = needs(film.taught, tonight.mood, shared.nose);
  };
  const go = () => {
    think();
    running = true;
    film.alone();
  };
  /** What the page suggests after an evening. */
  const next = (met: boolean, need?: number | null) => {
    if (film.taught === RUSH || (!met && need === null)) return words.hint;
    if (film.feeler === null) {
      if (met && tried < 2) return words.luck;
      film.glint = 1;
      return words.find;
    }
    return met ? words.length : film.feeler < FIRST * 1.2 ? words.calmer : words.shorter;
  };
  const over = (what: Night['what'], waited: number) => {
    const night = { ...tonight!, what, waited, feeler: film.wired ? film.feeler : null };
    if (night.feeler === null) night.waited = Math.min(waited, film.cam.flat);
    tonight = null;
    running = false;
    tried++;
    keep(night);
    if (what === 'met') {
      led = false;
      film.after(1.5, () => film.dare());
      play.say(describe(night), words.dares, 2600);
    } else play.say(describe(night), next(false, night.need), 5200);
  };

  /** Every evening leaves a small picture behind. It can be tried again. */
  const keep = (night: Night) => {
    const text = evening(night.n) + describe(night);
    const li = document.createElement('li');
    li.innerHTML = `<button type="button">${mark(night)}</button>`;
    const button = li.querySelector('button')!;
    button.setAttribute('aria-label', text + ' ' + words.repeat);
    button.addEventListener('click', () => send(night));
    button.addEventListener('pointerenter', ({ pointerType }) => {
      if (pointerType === 'mouse' && !tonight && !film.holding) play.say(text);
    });
    row.append(li);
    while (row.children.length > 6) row.firstElementChild!.remove();
  };

  // ---- the whisker
  const length = wire.querySelector('b')!;
  const put = (long: number | null) => {
    film.clip(long);
    film.glint = 0;
    if (shared.feeler !== long) shared.put({ feeler: long });
    fit.textContent = long === null ? words.put_on : words.take_off;
    root.toggleAttribute('data-on', long !== null);
    wire.setAttribute('aria-valuenow', cm(long ?? FIRST));
    const text = long === null ? words.lying : fill(words.long, { cm: cm(long) });
    wire.setAttribute('aria-valuetext', text);
    length.textContent = long === null ? '' : `${cm(long)} cm`;
  };
  const mount = () => {
    put(FIRST);
    play.say(words.mounted, film.taught === RUSH ? words.hint : words.ready, 5200);
  };
  const stretch = (long: number) => {
    put(clamp(long, SHORT, FAR));
    play.say(wire.getAttribute('aria-valuetext')!, words.ready, 2600);
  };
  let grip: number | null = null; // how far from its tip somebody holds it
  let off = [0, 0]; // or how far from its middle, as long as it lies in the grass
  let done = false;
  play.drag(
    wire,
    (at) => {
      play.begin();
      root.dataset.wire = '';
      done = false;
      grip = film.feeler === null ? null : film.feeler - film.reachFor(...at);
      off = film.view.place(film.lost).map((v, i) => v - at[i]);
    },
    (at) => {
      if (done) return;
      if (grip !== null) return stretch(film.reachFor(...at) + grip);
      film.lost = film.view.reach(at[0] + off[0], at[1] + off[1], [0, 0.4, 0.1]);
      done = film.catches();
      if (done) mount();
    },
    () => delete root.dataset.wire,
  );
  wire.addEventListener('keydown', (e) => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!by && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    play.begin();
    if (film.feeler === null) mount();
    else if (by) stretch(film.feeler + by * 2 * UNIT);
  });
  fit.addEventListener('click', () => {
    play.begin();
    if (film.feeler === null) return mount();
    film.drop();
    put(null);
    play.say(words.off);
  });
  bori.addEventListener('click', () => {
    film.poke();
    if (!tonight && !film.holding && film.turn === 'wood') play.say(words.poked);
  });

  // ---- a hand shows it how
  let led = false; // somebody has taken her own paw
  film.onreport = ({ what, wait }) => {
    const met = what === 'met' || what === 'let';
    if (what === 'lead') return;
    if (film.turn === 'hers') {
      film.after(9, () => {
        film.back();
        play.say(next(true));
      });
      if (met) play.say(led ? words.together : words.herself, led ? undefined : words.yours, 2800);
      else if (what === 'startled') play.say(words.hasty);
      return;
    }
    if (running) return over(met ? 'met' : what === 'startled' ? what : 'left', wait);
    if (tonight) return;
    if (!play.used) return play.say(words.rushed, words.hint, 3800);
    const waited = film.taught.wait;
    const key = met
      ? 'taught'
      : what === 'startled'
        ? waited < 0.3
          ? 'hasty'
          : 'pushed'
        : what === 'far'
          ? 'far'
          : 'early';
    play.say(fill(words[key], { wait: waited.toFixed(1) }), met ? words.now : undefined, 4600);
  };
  const move = play.hand({
    take: () => {
      tonight = null;
      running = false;
      led = film.turn === 'hers';
      play.say(led ? words.hers : words.cutting);
    },
  });
  alone.addEventListener('click', () => send());

  play.after = (seconds) => {
    move(seconds);
    const { state, t } = film.nerve;
    // Nobody can hold on to a paw that has just startled somebody.
    if (film.holding && state === 'startled' && t > 0.3) play.drop();
    if (film.holding && film.turn === 'wood') {
      if (film.quietFor > 0.35 && (state === 'waiting' || state === 'coming')) play.say(words.stay);
      if (!calm.matches) film.dust.spray(film.onBoard(film.now + 0.14, 2), [0.7, 0.8, 0.5]);
    }
    if (film.day < 0.1) think();
    if (tonight && !running && film.home) go();
    // A whisker that Mo never reaches would keep the twin there forever.
    if (tonight && running && film.wired && film.waited > PATIENT && state !== 'coming') {
      tonight.need = null;
      over('left', film.waited);
      film.leave();
    }
    // The new board is finished as soon as the twin is home.
    if (film.finished) {
      film.finished = false;
      film.fit();
      paint = calm.matches ? 99 : 0;
      shared.put({ hello: film.taught });
    }
    film.painted = paint = Math.min(99, paint + seconds * 5);
    film.dust.step(seconds, 0.07);
    if (!('wire' in root.dataset)) film.fall(seconds);
    // Whatever can be held is where the picture shows it.
    play.put(wire, film.view.place(film.handle));
    play.put(bori, film.view.place(film.bori.head));
    measure();
  };
  /** The flat part of the board, measured like a part on a drawing. */
  const seconds = span.querySelector('b')!;
  const measure = () => {
    const { cam, waited } = film;
    // With a whisker nobody can say how long the wait will be, until it is over.
    const shown = film.turn === 'wood' && cam.stop < 99 && (film.feeler === null ? cam.flat > 0.12 : waited > 0); // prettier-ignore
    root.toggleAttribute('data-flat', shown);
    if (!shown) return;
    const [a, b] = [0, cam.flat].map((t) => film.view.place(film.onBoard(cam.stop + t, -60)));
    play.put(span, [a[0], mix(a[1], b[1], 0.5)]);
    span.style.width = `${(b[0] - a[0]).toFixed(1)}px`;
    const text = `${(waited || cam.flat).toFixed(1)} s`;
    if (seconds.textContent !== text) seconds.textContent = text;
  };

  // The board and the whisker can also be changed further down the page, and an evening can be picked there.
  shared.heard.push(() => {
    if (film.feeler !== shared.feeler) put(shared.feeler);
    if (film.taught !== shared.hello && !film.holding) film.taught = film.hello.bori = shared.hello;
  });
  shared.visit = (mood, n) => send({ mood, n });

  play.start();
  play.say(words.hint);
  put(null);
  if (!calm.matches) setTimeout(() => !play.used && film.alone(), 1200);
}
/** An evening in one small picture: Mo's nose and the paw, together or apart. */
function mark({ what, feeler }: Night) {
  const [x, y] = { met: [21, 17], startled: [30, 18], left: [30, 25] }[what];
  const nose = what === 'startled' ? 12 : 15;
  const light =
    what === 'met' ? `<circle cx="20" cy="16" r="11" fill="#ffd77a" opacity=".55"/>` : '';
  const wire = feeler === null ? '' : `<path d="M${x + 4} ${y + 6}q-9 4-9-6" fill="none" stroke="#f1c565" stroke-width="1.8" stroke-linecap="round"/>`; // prettier-ignore
  return `<svg width="36" height="32" viewBox="0 0 36 32" aria-hidden="true">${light}<circle cx="11" cy="${nose}" r="8" fill="#7cc797"/><circle cx="${x}" cy="${y}" r="4" fill="#ff7f45"/>${wire}</svg>`;
}

start().catch((problem) => console.error(problem));
