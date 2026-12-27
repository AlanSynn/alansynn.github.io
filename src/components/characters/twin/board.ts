// The hello on the cart: one short board. A wheel runs along its edge and lifts the paw, so where the edge is flat, the
// twin waits. It waits for as long as the flat part is, and it knows nothing else.
import { clamp, ease, mix } from '../stage/math';
import type { Painter } from '../stage/paint';
import { BOARD, COBALT, GLOW, type Item, type Solid } from '../stage/wood';
import { SPEED } from '../table/line';
import { multiply, place, type Matrix } from '../table/render';
import { EDGE, FRONT, LOW, WHEEL_AT } from './rabbit';
import { RATE } from '../meeting/tape';

/** Millimetres of the board on the cart for every second. The one on the drawings has room for more. */
export const PACE = 36;
const THICK = 8,
  HIGH = EDGE - LOW + 54, // wood that no saw has been in
  END = 0.24, // some of it stays in front of the hello and behind it
  COLUMNS = 240;

export interface Cam {
  /** How far the wire lifts the arm, and where on its way the cart is then, sixty times a second. */
  up: number[];
  way: { s: number; h: number }[];
  /** When the flat part begins, and how long it is, in seconds. */
  stop: number;
  flat: number;
}
export const lasts = ({ up }: Cam) => (up.length - 1) / RATE;
const read = (line: number, t: number): [number, number, number] => {
  const at = clamp(t * RATE, 0, line - 1),
    i = Math.min(Math.floor(at), Math.max(0, line - 2));
  return [i, Math.min(i + 1, line - 1), at - i];
};
export function lift({ up }: Cam, t: number) {
  const [a, b, k] = read(up.length, t);
  return mix(up[a], up[b], k);
}
/** Where the hello is at this moment of the board. */
export function along({ way }: Cam, t: number) {
  const [a, b, k] = read(way.length, t);
  return { t: 0, s: mix(way[a].s, way[b].s, k), h: mix(way[a].h, way[b].h, k) };
}

export interface Lying {
  /** Which moment of the board lies under the wheel. */
  now: number;
  /** How far the saw has come, and how far the paint, in seconds. */
  sawn: number;
  painted: number;
  /** Where the flat part shines, from one moment to another. */
  lit: [number, number];
}

export class Board {
  private readonly solid: Solid;
  private readonly shine: Solid;
  private readonly data = new Float32Array((COLUMNS * 6 + 8) * 10);

  constructor(private readonly brush: Painter) {
    const index: number[] = [];
    for (let c = 0; c < COLUMNS - 1; c++)
      for (let k = 0; k < 5; k++) {
        const a = c * 6 + k;
        index.push(a, a + 6, a + 1, a + 1, a + 6, a + 7);
      }
    for (const a of [COLUMNS * 6, COLUMNS * 6 + 4])
      index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    this.solid = brush.strip(this.data, index);
    const quad = [
      [0, -1],
      [1, -1],
      [1, 0],
      [0, 0],
    ].flatMap(([x, y]) => [x, y, 0, 0, 0, 1]);
    this.shine = brush.solid({ data: quad, index: [0, 1, 2, 0, 2, 3] });
  }

  items(cart: Matrix, cam: Cam, { now, sawn, painted, lit }: Lying): Item[] {
    const { data } = this,
      z = THICK / 2,
      edge = 0.9;
    const last = Math.max(lasts(cam), sawn < 1e3 ? Math.max(sawn + 0.5, 4) : 0) + END;
    const step = (last + END) / (COLUMNS - 1);
    const high = (t: number) => (t > sawn ? HIGH : EDGE - LOW + lift(cam, t));
    const x = (t: number) => WHEEL_AT + (now - t) * PACE;
    let o = 0;
    const put = (px: number, y: number, depth: number, n: number[], t: number, off: number) => {
      const paint = t > sawn ? 0 : 1 - ease(painted - 0.12, painted, t);
      data.set([px, y, depth, ...n, t * SPEED, off, paint, 0], o);
      o += 10;
    };
    for (let i = 0; i < COLUMNS; i++) {
      const t = -END + i * step,
        h = high(t),
        slope = -(high(t + 0.01) - high(t - 0.01)) / (0.02 * PACE),
        l = Math.hypot(1, slope),
        [nx, ny] = [-slope / l, 1 / l];
      put(x(t), 0, z, [0, 0, 1], t, h);
      put(x(t), h - edge, z, [0, 0, 1], t, 0);
      put(x(t), h - edge, z, [nx * 0.7, ny * 0.7, 0.72], t, 0);
      put(x(t), h, z - edge, [nx * 0.7, ny * 0.7, 0.72], t, 0);
      put(x(t), h, z - edge, [nx, ny, 0], t, 0);
      put(x(t), h, -z, [nx, ny, 0], t, 0);
    }
    for (const [t, n] of [
      [-END, 1],
      [last, -1],
    ])
      for (const y of [0, high(t)]) for (const d of [z, -z]) put(x(t), y, d, [n, 0, 0], t, 0);
    this.brush.recut(this.solid, data);
    const at = multiply(cart, place(0, LOW, FRONT));
    const items: Item[] = [{ solid: this.solid, at, made: BOARD, tint: COBALT, gloss: 0.42 }];
    const [from, to] = lit;
    if (to - from > 0.01) {
      // As much of the wait as is over.
      const y = high((from + to) / 2);
      const strip = new Float32Array([(from - to) * PACE, 0, 0, 0, 0, 8.4, 0, 0, 0, 0, 1, 0, x(from), y - 0.6, z + 0.35, 1]); // prettier-ignore
      items.push({
        solid: this.shine,
        at: multiply(at, strip),
        made: GLOW,
        tint: [1, 0.72, 0.3],
        gloss: 1.5,
      });
    }
    return items;
  }
}
