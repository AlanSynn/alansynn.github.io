// Four branches tied together at four places, and a stake that holds one of them. The stake, the small end and the far
// end always lie on one line, so whatever the small end does, the far end does `times` as big.
import { clamp, mix, type V3 } from '../stage/math';
import type { Painter } from '../stage/paint';
import { BARE, COBALT, LEATHER, STAINED, frame, linear, type Item } from '../stage/wood';
import { join, tube } from '../table/shapes';
import { Shop, U, pose, turned } from '../after/shop';

/** A place on the ground. */
export type Dot = [number, number];
const STAKE: Dot = [2.45, -0.15];
/** The two long branches, from tie to tie, and how far the last one goes on, up to where Mo can take it. */
const LONG = 1.75,
  HANDLE = { along: 0.46, up: 0.2 };
/** The branches lie on top of each other, just above the grass. */
const LOW = 0.125,
  HIGH = 0.185;
/** Folded up, the far end is right next to the stake. */
const FOLDED: Dot = [STAKE[0], STAKE[1] + 0.12];
const NEAR = 0.7,
  FAR = 2 * LONG * 0.975;
export const FEW = 2,
  MANY = 5;

const lerp = (a: Dot, b: Dot, k: number): Dot => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

export interface Joints {
  /** The small end, the far end, and where Mo holds on to it. */
  small: Dot;
  far: Dot;
  hold: V3;
  /** The elbow, and the two ties that can be moved along the long branches. */
  elbow: Dot;
  first: Dot;
  second: Dot;
}

export class Arm {
  /** How many times bigger the far end draws. */
  times = 3;
  /** Where the far end is. Everything else follows from it. */
  far: Dot = [0.45, 0.35];
  private readonly shop: Shop | null;

  constructor(brush: Painter | null) {
    this.shop = brush && new Shop(brush);
    if (this.shop) furnish(this.shop);
  }

  /** The nearest place that the far end can get to. */
  static within([x, z]: Dot): Dot {
    const [dx, dz] = [x - STAKE[0], z - STAKE[1]];
    const d = Math.hypot(dx, dz) || 1;
    const k = clamp(d, NEAR, FAR) / d;
    return [STAKE[0] + dx * k, STAKE[1] + dz * k];
  }
  /** Where the far end is while somebody opens the arm: 0 folded, 1 all the way to `to`. */
  static opened(k: number, to: Dot): Dot {
    return lerp(FOLDED, to, k);
  }
  /** From the small end to the far end, and back. */
  big = (p: Dot): Dot => lerp(STAKE, p, this.times);
  little = (p: Dot): Dot => lerp(STAKE, p, 1 / this.times);

  get joints(): Joints {
    const { far, times } = this;
    const [dx, dz] = [far[0] - STAKE[0], far[1] - STAKE[1]];
    const d = Math.hypot(dx, dz);
    // Two sides of the same length, with the elbow towards the audience.
    const high = Math.sqrt(LONG * LONG - (d * d) / 4) / d;
    const elbow: Dot = [STAKE[0] + dx / 2 + dz * high, STAKE[1] + dz / 2 - dx * high];
    const last = 1 + HANDLE.along / LONG;
    const [x, z] = lerp(elbow, far, last);
    return {
      small: this.little(far),
      far,
      elbow,
      hold: [x, HIGH + HANDLE.up, z],
      first: lerp(STAKE, elbow, 1 / times),
      second: lerp(elbow, far, 1 / times),
    };
  }
  /** Moves the first tie along its branch, as close as it gets to this place. The other ties have to follow. */
  slide([x, z]: Dot) {
    const { elbow } = this.joints;
    const way = [elbow[0] - STAKE[0], elbow[1] - STAKE[1]];
    const along = ((x - STAKE[0]) * way[0] + (z - STAKE[1]) * way[1]) / (LONG * LONG);
    this.times = clamp(1 / Math.max(along, 1e-3), FEW, MANY);
  }

  items(): Item[] {
    const { shop } = this;
    if (!shop) return [];
    const { small, far, elbow, first, second } = this.joints;
    /** A branch from one tie towards another. */
    const lay = (name: string, a: Dot, b: Dot, y: number) => {
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [u, w] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
      return shop.put(name, frame([a[0], y, a[1]], U, [-w, 0, u], [u, 0, w], [0, 1, 0]));
    };
    const stand = (name: string, [x, z]: Dot, y = 0) => shop.put(name, pose([x, y, z]));
    return [
      lay('upper', STAKE, elbow, LOW),
      lay('fore', elbow, far, HIGH),
      lay('short', small, first, HIGH),
      lay('middle', small, second, LOW),
      stand('stake', STAKE),
      stand('foot', elbow),
      stand('clip', first),
      stand('clip', second),
      stand('peg', small),
      shop.put('peg', pose([far[0], 0, far[1]]), [2, 1.75, 2]),
      ...[STAKE, elbow, first, second, small, far].map((at) => stand('cord', at, LOW)),
    ];
  }
}

function furnish(shop: Shop) {
  const wood = linear('#c79a63'),
    dark = linear('#8a6440');
  /** Nearly straight, with a knot here and there and the stumps of a few twigs. */
  const branch = (from: number, to: number, r: number, seed: number, rise = 0) => {
    const at = (y: number): V3 => {
      const up = Math.max(0, (y - LONG / U) / (to - LONG / U || 1));
      return [2.2 * Math.sin(y * 0.021 + seed), y, 1.4 * Math.sin(y * 0.033 + seed * 2) + rise * up * up * (3 - 2 * up)]; // prettier-ignore
    };
    const path = Array.from({ length: 41 }, (_, i) => at(mix(from, to, i / 40)));
    const twigs = [0.31, 0.62, 0.8].map((k, i) => {
      const [x, y, z] = at(mix(from, Math.min(to, LONG / U), k));
      const side = (i + seed) % 2 ? 1 : -1;
      return tube(
        [
          [x, y, z],
          [x + side * 9, y + 9, z + 2],
          [x + side * 15, y + 19, z + 5],
        ],
        r * 0.42,
        8,
      );
    });
    return join(tube(path, r, 12), ...twigs);
  };
  const end = LONG / U;
  shop
    .add('upper', branch(-24, end + 26, 6.4, 1), BARE, wood, 0.7)
    .add('fore', branch(-24, end + HANDLE.along / U, 6.2, 2, HANDLE.up / U), BARE, wood, 0.7)
    .add('short', branch(-18, end / FEW + 18, 5.2, 3), BARE, wood, 0.7)
    .add('middle', branch(-18, end * (1 - 1 / MANY) + 18, 5.4, 4), BARE, wood, 0.7)
    .add('stake', turned([[0, -8], [10, -8], [11, 60], [9, 66], [0, 67]]), BARE, dark, 0.8) // prettier-ignore
    .add('foot', turned([[0, 0], [6, 0], [4.6, 6], [4.6, 46], [8, 47], [8.6, 50], [6, 54], [0, 55]]), BARE, dark, 0.7) // prettier-ignore
    .add('clip', turned([[0, 14], [4.4, 14], [4.4, 46], [8.4, 47], [9.4, 51], [7, 55], [0, 56.5]]), BARE, dark, 0.7); // prettier-ignore
  // The same peg at both ends, once for a paw and once for a giant.
  const knob = Array.from({ length: 11 }, (_, i): [number, number] => {
    const a = mix(-1.15, Math.PI / 2, i / 10);
    return [10.5 * Math.cos(a), 57 + 10.5 * Math.sin(a)];
  });
  shop.add(
    'peg',
    turned([[0, -3], [1.2, -2], [4.2, 8], [4.2, 47], ...knob]), // prettier-ignore
    STAINED,
    linear('#f2561c'),
    0.4,
  );
  const coil = Array.from({ length: 73 }, (_, i): V3 => {
    const a = (i / 72) * Math.PI * 2 * 4;
    const swell = 1 + 0.12 * Math.sin((i / 72) * Math.PI);
    return [8.6 * swell * Math.cos(a), mix(-6.5, 20, i / 72), 8.6 * swell * Math.sin(a)];
  });
  shop.add('cord', tube(coil, 2, 7), LEATHER, COBALT, 0.6);
}
