// The same meeting without a picture, to find out in a few milliseconds how an evening would go.
import type { Mood } from '../stage/acts';
import type { Hello } from '../stage/take';
import { QuickBori, QuickMo, RATE } from '../meeting/tape';
import type { V3 } from '../stage/math';
import type { Evening } from './evening';
import { ACROSS, HIDE, TwinFilm, sunk, type Drowsy } from './film';

/** Without motion Mo doesn't nod either. */
const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');

export interface Outcome {
  what: 'met' | 'startled' | 'left';
  /** How long the board stood still, in seconds. */
  waited: number;
}
class QuickMoody extends QuickMo implements Drowsy {
  drowsy = 0;
  nod = 0;
  override step(seconds: number, mood: Mood, goal: V3, heavy: number) {
    super.step(seconds, mood, sunk(goal, this), heavy);
  }
}
class Quick extends TwinFilm {
  constructor() {
    super(null, null, { bori: new QuickBori(HIDE), mo: new QuickMoody(ACROSS) });
    this.view = { eye: [0, 1, 6] } as unknown as TwinFilm['view'];
  }
  protected override press() {}
  protected override dress() {}
  protected override light() {}
}
function ready(hello: Hello, evening: Evening, feeler: number | null, nose?: V3) {
  const film = new Quick();
  if (nose) film.settle(nose);
  film.dusk(evening);
  film.taught = hello;
  film.feeler = feeler;
  for (let i = 0; i < 40; i++) film.step(1 / RATE, !!calm?.matches);
  film.alone();
  return film;
}
/** Lets the wooden one go alone on one evening. `feeler` is how far its whisker reaches, if it has one. */
export function run(hello: Hello, evening: Evening, feeler: number | null, nose?: V3): Outcome {
  const film = ready(hello, evening, feeler, nose);
  let waited = 0;
  for (let i = 0; i < RATE * 24 && film.busy; i++) {
    film.step(1 / RATE, !!calm?.matches);
    waited = Math.max(waited, film.waited);
    if (film.nerve.state === 'meeting') return { what: 'met', waited };
  }
  return { what: film.nerve.state === 'startled' ? 'startled' : 'left', waited };
}
/** Where Mo is while the paw waits, from the paw to its nose, thirty times a second until they touch. */
export function approach(hello: Hello, evening: Evening, nose?: V3): [number, number][] {
  const film = ready({ ...hello, wait: 12 }, evening, null, nose);
  const out: [number, number][] = [];
  for (let i = 0; i < RATE * 14 && film.busy; i++) {
    film.step(1 / RATE, !!calm?.matches);
    if (!film.waited) continue;
    const [a, b] = [film.mo.nose, film.tip];
    if (i % 2) out.push([b[0] - a[0], a[1] - b[1]]);
    if (film.nerve.state === 'meeting') break;
  }
  return out;
}
/** The board that carries this hello, with a flat part of so many seconds. */
export function board(hello: Hello, flat: number, nose?: V3) {
  const film = new Quick();
  if (nose) film.settle(nose);
  return film.carve(hello, flat);
}
/** The shortest wait that is long enough for this evening, or null if there is none. */
export function needs(hello: Hello, evening: Evening, nose?: V3): number | null {
  let [low, high] = [0, 9];
  const met = (wait: number) => run({ ...hello, wait }, evening, null, nose).what === 'met';
  if (!met(high)) return null;
  if (met(low)) return 0;
  while (high - low > 0.01) {
    const middle = (low + high) / 2;
    if (met(middle)) high = middle;
    else low = middle;
  }
  return high;
}
