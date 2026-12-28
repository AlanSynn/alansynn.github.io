// What has been drawn: places at even distances, wherever the hand was slow or fast.
import { clamp, mix } from '../stage/math';
import type { Dot } from './arm';

/** How far apart the places are, and how many of them the meadow can hold. */
export const STEP = 0.04;
const MOST = 1100;
/** Squares of the meadow that are counted together, and how many of them there are. */
const SQUARE = 0.08,
  WIDE = 90,
  DEEP = 70;
const square = ([x, z]: Dot) =>
  clamp(Math.floor((z + 2) / SQUARE), 0, DEEP - 1) * WIDE +
  clamp(Math.floor((x + 3) / SQUARE), 0, WIDE - 1);

export interface Place {
  at: Dot;
  /** The same place at the small end. */
  small: Dot;
  /** Begins a new stroke. */
  first: boolean;
  /** When it was drawn, and a number that makes it a little different from the others. */
  born: number;
  luck: number;
}

export class Line {
  places: Place[] = [];
  /** Who drew it. */
  by: 'bori' | 'visitor' = 'bori';
  /** How many places at its beginning have grown over again. */
  gone = 0;
  private last: Dot | null = null;
  private readonly crowd = new Uint16Array(WIDE * DEEP);

  get empty() {
    return !this.places.length;
  }
  /** How long it is, in the clearing. */
  get long() {
    return this.places.length * STEP;
  }
  /** Lifts the pen. Whatever comes next begins somewhere else. */
  lift() {
    this.last = null;
  }
  clear() {
    this.crowd.fill(0);
    this.places = [];
    this.gone = 0;
    this.lift();
  }
  /** Draws on to `to`. `small` says where the small end is when the far end is there. */
  draw(to: Dot, small: (p: Dot) => Dot, now: number) {
    const { last } = this;
    if (!last) return this.put(to, small, now, true);
    let from = last;
    for (;;) {
      const far = Math.hypot(to[0] - from[0], to[1] - from[1]);
      if (far < STEP) return;
      from = [mix(from[0], to[0], STEP / far), mix(from[1], to[1], STEP / far)];
      this.put(from, small, now, false);
    }
  }
  private put(at: Dot, small: (p: Dot) => Dot, born: number, first: boolean) {
    this.places.push({ at, small: small(at), first, born, luck: Math.random() });
    this.last = at;
    this.crowd[square(at)]++;
    if (this.places.length <= MOST) return;
    this.crowd[square(this.places.shift()!.at)]--;
    this.gone++;
  }
  /** 1 where the line passes once, and less where it is drawn over and over, so that all of it together stays the same. */
  share(at: Dot) {
    return Math.min(1, 3 / this.crowd[square(at)]);
  }
  /** Somewhere along the line, counted in places since somebody began it. */
  along(s: number): Dot {
    const { places, gone } = this;
    const i = clamp(Math.floor(s) - gone, 0, places.length - 1);
    const [a, b] = [places[i], places[Math.min(i + 1, places.length - 1)]];
    const k = b.first ? 0 : clamp(s - gone - i, 0, 1);
    return [mix(a.at[0], b.at[0], k), mix(a.at[1], b.at[1], k)];
  }
}

/** A soft line through a few points. */
const soft = (points: Dot[], steps = 7): Dot[] =>
  points.slice(1).flatMap((q, i) => {
    const p = points[i];
    const [o, n] = [points[i - 1] ?? p, points[i + 2] ?? q];
    return Array.from({ length: steps }, (_, s): Dot => {
      const t = (s + 1) / steps;
      const at = (d: 0 | 1) =>
        0.5 *
        (2 * p[d] +
          (q[d] - o[d]) * t +
          (2 * o[d] - 5 * p[d] + 4 * q[d] - n[d]) * t * t +
          (3 * p[d] - o[d] - 3 * q[d] + n[d]) * t * t * t);
      return [at(0), at(1)];
    });
  });

/** What Bori draws when nobody takes her paw: the two of them, nose to nose, in one line, and something to stand on. */
export const THEIRS: Dot[] = soft(
  `-1.05,0 -1.12,.3 -1.04,.64 -.82,.88 -.58,.86 -.43,.7 -.36,.64 -.37,.78 -.31,.88 -.22,.82 -.2,.71 -.06,.68 .05,.58 .1,.47
  .05,.37 -.08,.33 -.22,.32 -.31,.24 -.34,.1 -.3,0 -.1,-.02 .1,-.01 .1,.06 .19,.09 .21,.19 .2,.28 .13,.36 .12,.48 .18,.59 .25,.63
  .2,.79 .2,.96 .28,1.03 .34,.91 .35,.65 .44,.75 .56,.73 .63,.6 .59,.47 .52,.5 .51,.58 .54,.45 .5,.34 .46,.29 .55,.2 .58,.08
  .65,.14 .71,.07 .64,0 .82,-.02 .97,-.09 .95,-.23 .7,-.31 .3,-.3 -.1,-.28`
    .split(/\s+/)
    .map((pair) => pair.split(',').map(Number) as Dot),
);
