// A meeting as two discs on one shaft. Seen from the shaft, outwards is the way from Bori to Mo: the edge of the inner
// disc is where the paw is, the edge of the outer one is where the nose is, and between the two edges lies the distance
// that is left. Once around is the whole meeting, and wherever nothing moves an edge is perfectly round.
//
// Everything is in millimetres. Angles run clockwise from the top, as on a clock, seen from the back of the box.
import { BASE, HIGH, WHEEL, cut } from '../meeting/board';
import { long, type Meeting } from '../meeting/tape';
import type { Outline } from '../table/shapes';

export const CORE = 10,
  LIFT = 17,
  /** The wheels that ride on the edges. When paw and nose touch, so do these two. */
  ROLLER = 4,
  /** How many times the crank goes around for one meeting: the big wheel has 27 pegs, the small one 6. */
  TURNS = 4.5;
const STEPS = 360;

export interface Pair {
  meeting: Meeting;
  long: number;
  bori: Float32Array;
  mo: Float32Array;
}
export type Which = 'bori' | 'mo';

export function pair(meeting: Meeting): Pair {
  const piece = cut(meeting);
  const all = Array.from({ length: STEPS }, (_, i) => piece.at((i / STEPS) * piece.long)!);
  return {
    meeting,
    long: long(meeting),
    bori: Float32Array.from(all, ({ low }) => CORE + LIFT * Math.max(-0.25, (low - BASE) / HIGH)),
    mo: Float32Array.from(all, ({ high }) => {
      const far = (high - BASE - WHEEL * 4) / HIGH;
      // Where Mo pulls back there is less wood left around the shaft than it would like.
      return CORE + 2 * ROLLER + LIFT * (far > 1.04 ? 1.04 + (far - 1.04) * 0.6 : far);
    }),
  };
}

/** The radius at a share of the way around. */
export function radius(edge: Float32Array, at: number) {
  const x = (at - Math.floor(at)) * STEPS,
    i = Math.floor(x) % STEPS,
    k = x - Math.floor(x);
  return edge[i] + (edge[(i + 1) % STEPS] - edge[i]) * k;
}
/** How far from the shaft the middle of a wheel is that rests on the edge there. */
export function rides(edge: Float32Array, at: number) {
  let high = 0;
  for (let k = -14; k <= 14; k++) {
    const a = (k / STEPS) * Math.PI * 2,
      r = radius(edge, at + k / STEPS),
      off = r * Math.sin(a);
    if (Math.abs(off) < ROLLER)
      high = Math.max(high, r * Math.cos(a) + Math.sqrt(ROLLER * ROLLER - off * off));
  }
  return high;
}

/** A disc as an outline around its shaft, seen from the back of the box, with its beginning at the top. */
export const outline = (edge: Float32Array, more = 0): Outline =>
  Array.from({ length: STEPS / 2 }, (_, i) => {
    const a = (i / (STEPS / 2)) * Math.PI * 2,
      r = edge[i * 2] + more;
    return [r * Math.sin(a), r * Math.cos(a)];
  });

export interface Wait {
  /** Where the round part begins and ends, as shares of the way around. */
  from: number;
  to: number;
  seconds: number;
  degrees: number;
}
export const wait = ({ meeting: { stop, end }, long }: Pair): Wait => ({
  from: stop / long,
  to: end / long,
  seconds: end - stop,
  degrees: ((end - stop) / long) * 360,
});
