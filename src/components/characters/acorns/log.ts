// The instrument: a hollow log with its bark peeled off in five rings, a branch for an axle, two forks to carry it, a
// crank, and a wooden tongue for every ring. Bori and Mo made it from what lay around.
import { bend, plank, tube } from '../table/shapes';
import {
  BARK,
  SAWN,
  U,
  bar,
  both,
  moved,
  pose,
  skin,
  turned,
  type Pose,
  type Shape,
  type Shop,
} from '../after/shop';
import { add, along, cross, ease, mix, mul, swing, then, turn, unit, type V3 } from '../stage/math';
import {
  BARE,
  BLACK,
  CREAM,
  INK,
  LEATHER,
  MOSS,
  PERSIMMON,
  STAINED,
  frame,
  linear,
  type Item,
} from '../stage/wood';
import { LINE, LONG, STANDS, STEP, TIP, WOOD, type Drum } from './drum';
import { ROWS, STEPS, acorns, type Hole, type Tune } from './tune';

const TAU = Math.PI * 2;
const UP: V3 = [0, 1, 0];
/** The log lies across the clearing with its right end nearer to the visitor. */
const LEAN = 0.5;
export const MIDDLE: V3 = [0.5, 0.6, 0.85];
export const AXIS: V3 = [Math.cos(LEAN), 0, Math.sin(LEAN)],
  FRONT: V3 = [-Math.sin(LEAN), 0, Math.cos(LEAN)];
/** Half its length, and how far apart the rings are. */
const HALF = 0.76,
  APART = 0.275;
/** Where each ring is on the log. */
export const ring = (row: number) => (row - (ROWS - 1) / 2) * APART;
/** The crank: how far out along the axle, how long its arm is, and where the arm points when the first holes are in front. */
const CRANK = { at: 1.05, arm: 0.235, rests: -1 };

/** A place around the axle: at this angle (0 in front, a quarter turn above), so far out, and so far along the log. */
export const around = (angle: number, out: number, far: number): V3 =>
  add(
    along(MIDDLE, AXIS, far),
    add(mul(FRONT, Math.cos(angle) * out), mul(UP, Math.sin(angle) * out)),
  );
/** Where the hand takes the crank, so far from its arm, and where the middle of its circle is. */
export const crank = (turn: number, far = 0.13) =>
  around(CRANK.rests - turn, CRANK.arm, CRANK.at + far);
export const hub = (): V3 => around(0, 0, CRANK.at + 0.13);
/** The top of an acorn in this hole. */
export const nut = (drum: Drum, { row, step }: Hole, out = STANDS * 0.5) =>
  around(drum.angle(step), WOOD + out, ring(row));

/** The colours of the tongues say who listens to them: at first Mo and Bori, later the little ones in the middle. */
export const TWO: V3[] = [MOSS, MOSS, PERSIMMON, PERSIMMON, PERSIMMON],
  FIVE: V3[] = [MOSS, CREAM, linear('#7a4526'), linear('#8f8a83'), PERSIMMON];

/** A fallen trunk behind the log, for whoever is too small to look over it. */
export const TRUNK = {
  r: 0.26,
  half: 1.05,
  at: add(mul(AXIS, -0.2), add([MIDDLE[0], 0, MIDDLE[2]], mul(FRONT, -1.35))),
};

/** How high the stump is that Bori stands on. Otherwise the crank would be in her face. */
export const STUMP = 0.2;

const SHELL = linear('#a85c1c'),
  CUP = linear('#5d3d22');
const mm = (v: number) => v / U;
/** Bark that somebody has peeled with a knife between here and there, along the log. */
function bark(from: number, to: number, seed: number): Shape {
  const edge = (a: number, k: number) =>
    1.6 * Math.sin(a * 3 + seed * 2.1 + k) + 0.9 * Math.sin(a * 11 + seed + k * 3);
  return skin(
    (u, v) => {
      const a = u * TAU;
      const y = mix(from + edge(a, 0), to + edge(a, 4), v);
      const lip = Math.min(1, Math.min(v, 1 - v) / 0.1);
      const rough =
        3.4 * Math.sin(a * 2 + 1) +
        1.3 * Math.sin(a * 9 + y * 0.05) +
        1.1 * Math.sin(a * 23 + 2 * Math.sin(y * 0.11 + seed));
      const r = mm(WOOD) - 1.5 + lip * (8 + rough);
      return [r * Math.cos(a), y, r * Math.sin(a)];
    },
    144,
    10,
  );
}
/** A few acorns, lying the way they fell: where, and which way their tips point. */
const FELL: [V3, V3][] = [
  [
    [-26, 13, -10],
    [-0.8, 0.1, 0.5],
  ],
  [
    [4, 13, -27],
    [0.9, 0.2, -0.3],
  ],
  [
    [31, 13, -3],
    [0.5, 0.1, 0.9],
  ],
  [
    [14, 13, 25],
    [-0.4, 0.15, 1],
  ],
  [
    [-17, 13, 22],
    [-1, 0.1, 0.35],
  ],
  [
    [1, 35, -2],
    [0.35, 0.8, 0.5],
  ],
];
const heaped = (shape: Shape) =>
  both(...FELL.map(([at, way]) => moved(shape, along(at, unit(way), -15), swing(UP, unit(way)))));
/** A flat spot on the log, for something that is drilled or painted there. */
const spot = ({ row, step }: Hole, r0: number, r1: number, high: number): Shape =>
  skin(
    (u, v) => {
      const t = u * TAU;
      const r = mix(r0, r1, v);
      const a = step * STEP + (r * Math.cos(t)) / mm(WOOD);
      const out = mm(WOOD) + high;
      return [out * Math.cos(a), mm(ring(row)) + r * Math.sin(t), out * Math.sin(a)];
    },
    18,
    1,
  );

/** An acorn stands on its cap, with its tip outwards. Its foot is at the origin. */
const NUT = skin(
    (u, v) => {
      const [a, b] = [u * TAU, mix(-0.35, Math.PI / 2, v)];
      const tip = 2.8 * Math.exp(-(((1 - v) / 0.07) ** 2));
      const r = 12.4 * Math.cos(b);
      return [r * Math.cos(a), 16 + 14.5 * Math.sin(b) + tip, r * Math.sin(a)];
    },
    16,
    10,
  ),
  CAP = skin(
    (u, v) => {
      const [a, b] = [u * TAU, mix(-Math.PI / 2, 0.2, Math.min(1, v / 0.88))];
      const lip = Math.max(0, (v - 0.88) / 0.12);
      // Rows of scales.
      const scale = 0.55 * Math.sin(a * 9 + (Math.floor(v * 8) % 2) * Math.PI) * (1 - lip);
      const r = (14.8 + scale) * Math.cos(b) - 3.4 * lip;
      return [r * Math.cos(a), 10 + 11 * Math.sin(b) + lip, r * Math.sin(a)];
    },
    27,
    8,
  );
export interface Stand {
  at: V3;
  /** From the foot of a tongue to its tip when nothing bends it. */
  way: V3;
}
/** Where each tongue is fixed. They slope up to the log a little. */
export const STANDS_AT: Stand[] = LONG.map((long, row) => {
  const way = unit(add(mul(FRONT, -Math.cos(0.26)), mul(UP, Math.sin(0.26))));
  return { at: along(around(LINE, TIP, ring(row)), way, -long), way };
});

export class Log {
  private readonly nuts = new Float32Array(NUT.data.length * ROWS * STEPS);
  private readonly caps = new Float32Array(CAP.data.length * ROWS * STEPS);
  private tune: Tune | null = null;

  constructor(private readonly shop: Shop) {
    const [edge, half] = [mm(APART) * 0.31, mm(HALF)];
    const rings = Array.from({ length: ROWS }, (_, row) => mm(ring(row)));
    const cuts = [-half, ...rings.flatMap((y) => [y - edge, y + edge]), half];
    const holes = Array.from({ length: ROWS * STEPS }, (_, i) => ({
      row: Math.floor(i / STEPS),
      step: i % STEPS,
    }));
    const inside = mm(WOOD) * 0.66;
    shop
      .add(
        'bark',
        both(...rings.concat(0).map((_, i) => bark(cuts[i * 2], cuts[i * 2 + 1], i + 1))),
        STAINED,
        BARK,
        0.92,
      )
      .add(
        'wood',
        turned(
          [
            [mm(WOOD), -half + 2],
            [mm(WOOD), half - 2],
          ],
          96,
        ),
        BARE,
        SAWN,
        0.62,
      )
      .add(
        'ends',
        both(
          ...[-1, 1].map((side) =>
            turned(
              [
                [inside, side * (half - 0.5)],
                [mm(WOOD) + 6, side * (half - 0.5)],
              ],
              64,
            ),
          ),
        ),
        BARE,
        SAWN,
        0.8,
      )
      .add(
        'hollow',
        turned(
          [
            [inside, -half],
            [inside, half],
          ],
          48,
        ),
        STAINED,
        linear('#3a2415'),
        0.95,
      )
      .add('holes', both(...holes.map((hole) => spot(hole, 0, 6.4, 0.35))), INK, BLACK, 0.9)
      .add(
        'rims',
        both(...holes.map((hole) => spot(hole, 6.4, 9, 0.25))),
        BARE,
        linear('#a87b49'),
        0.8,
      )
      .add('axle', this.axle(half, inside), STAINED, linear('#7b5a3b'), 0.85)
      .add('handle', this.handle(), STAINED, PERSIMMON, 0.4)
      .add('forks', this.forks(half), STAINED, linear('#6a4d35'), 0.92)
      .add('nut', NUT, INK, SHELL, 0.3)
      .add('cap', CAP, LEATHER, CUP, 0.85);
    LONG.forEach((long, row) => {
      const l = mm(long);
      shop.add('tongue' + row, plank([-13, 13], [-9, l], [-2.4, 2.4], 1.2), STAINED, CREAM, 0.5);
    });
    // A post for every tongue, and a small stick that holds it down.
    const peg = tube(
      [-1, 1].map((s): V3 => [s * 19, 2.4, 5]),
      3.4,
      10,
    );
    shop.add('post', bar(15, 0, 80, 2.5, 18), STAINED, linear('#6a4d35'), 0.92);
    shop.add('peg', peg, BARE, SAWN, 0.7);
    // Room for an acorn in every hole. Where there is none, all its corners are in one place.
    const many = ({ data, index }: Shape): Shape => ({
      data: Array<number>(data.length * holes.length).fill(0),
      index: holes.flatMap((_, i) => index.map((k) => k + (i * data.length) / 6)),
    });
    shop
      .add('nuts', many(NUT), INK, SHELL, 0.3)
      .add('caps', many(CAP), LEATHER, CUP, 0.85)
      .add('heap of nuts', heaped(NUT), INK, SHELL, 0.3)
      .add('heap of caps', heaped(CAP), LEATHER, CUP, 0.85)
      .log('trunk', mm(TRUNK.r), mm(TRUNK.half * 2), 5)
      .log('stump', 58, mm(STUMP), 8);
  }

  // ---- what goes through the log and carries it
  private axle(half: number, inside: number): Shape {
    const end = mm(CRANK.at);
    const spoke = (y: number, a: number) =>
      tube(
        [-1, 1].map((s): V3 => [s * inside * Math.cos(a), y, s * inside * Math.sin(a)]),
        5,
        8,
      );
    return both(
      bar(7, -half - 40, end + 6, 2, 14),
      spoke(half - 14, 0.5),
      spoke(half - 14, 0.5 + Math.PI / 2),
      spoke(14 - half, 0.2),
      moved(
        plank([-9, mm(CRANK.arm) + 9], [end - 5, end + 5], [-9, 9], 2.4),
        [0, 0, 0],
        turn(UP, -CRANK.rests),
      ),
    );
  }
  private handle(): Shape {
    const [out, end] = [mm(CRANK.arm), mm(CRANK.at)];
    return moved(
      turned(
        [
          [0, 6],
          [7, 6],
          [9, 9],
          [8.2, 34],
          [9.8, 56],
          [8.4, 61],
          [0, 62],
        ],
        18,
      ),
      [out * Math.cos(CRANK.rests), end, out * Math.sin(CRANK.rests)],
    );
  }
  /** In millimetres of the clearing: these do not turn. */
  private forks(half: number): Shape {
    const at = (front: number, up: number, far: number): V3 =>
      add(mul(MIDDLE, 1 / U), add(mul(AXIS, far), add(mul(FRONT, front), mul(UP, up))));
    const ground = -mm(MIDDLE[1]);
    const branch = (path: V3[], r: number) => tube(bend(path, 16), r, 12);
    return both(
      ...[-half - 22, half + 20].flatMap((far, i) => [
        branch([at(4, ground - 4, far), at(i ? -3 : 3, -52, far), at(20, -14, far), at(25, 26, far)], 9), // prettier-ignore
        branch([at(i ? -2 : 3, -58, far), at(-17, -16, far), at(-23, 20, far)], 7.5),
      ]),
    );
  }

  // ---- the acorns
  private place(
    into: Float32Array,
    { data }: Shape,
    i: number,
    { row, step }: Hole,
    there: boolean,
  ) {
    const [c, s] = [Math.cos(step * STEP), Math.sin(step * STEP)];
    const n = data.length;
    for (let k = 0; k < n; k += 6) {
      if (!there) {
        into.fill(0, i * n, (i + 1) * n);
        return;
      }
      // Its own height points outwards, its own x along the log.
      for (const o of [0, 3]) {
        const [x, y, z] = [data[k + o], data[k + o + 1] + (o ? 0 : mm(WOOD)), data[k + o + 2]];
        into[i * n + k + o] = y * c + z * s;
        into[i * n + k + o + 1] = x + (o ? 0 : mm(ring(row)));
        into[i * n + k + o + 2] = y * s - z * c;
      }
    }
  }
  private load(tune: Tune) {
    if (tune === this.tune) return;
    this.tune = tune;
    const there = new Set(acorns(tune).map(({ row, step }) => row * STEPS + step));
    for (let i = 0; i < ROWS * STEPS; i++) {
      const hole = { row: Math.floor(i / STEPS), step: i % STEPS };
      this.place(this.nuts, NUT, i, hole, there.has(i));
      this.place(this.caps, CAP, i, hole, there.has(i));
    }
    const { brush } = this.shop;
    brush.recut(this.shop.solid('nuts'), this.nuts);
    brush.recut(this.shop.solid('caps'), this.caps);
  }

  /**
   * Everything as it stands now. `coats` are the colours of the five tongues, `heap` is where the acorns lie, `bori`
   * where Bori stands, and `built` says how much of it is there: two logs come rolling, one hops onto its forks, and the
   * rest follows.
   */
  items(drum: Drum, coats: V3[], heap: V3, bori: V3, built: number): Item[] {
    this.load(drum.tune);
    const { shop } = this;
    // How much of a part has arrived. What rolls gets slower on the way.
    const part = (from: number, to: number) =>
      Math.min(1, Math.max(0, (built - from) / (to - from)));
    const left = (from: number, to: number) => (1 - part(from, to)) ** 2;
    const far = 4.2 * left(0, 0.62);
    const [hop, back] = [part(0.56, 0.74), 3.4 * left(0.1, 0.7)];
    const middle = add(along(MIDDLE, FRONT, far), [
      0,
      -0.13 * (1 - ease(0, 1, hop)) + 0.9 * hop * (1 - hop),
      0,
    ]);
    const now = drum.turn + far / (WOOD + 0.05);
    const [c, s] = [Math.cos(now), Math.sin(now)];
    const turning = frame(
      middle,
      U,
      add(mul(FRONT, c), mul(UP, -s)),
      AXIS,
      add(mul(FRONT, s), mul(UP, c)),
    );
    const lying = pose(
      add(along(along(TRUNK.at, AXIS, -TRUNK.half), FRONT, -back), [0, TRUNK.r - 0.03, 0]),
      then(turn(AXIS, back / TRUNK.r), swing(UP, AXIS)),
    );
    const falling = add(heap, [0, 3 * (1 - part(0.7, 1) ** 2), 0]);
    const grown = (from: number, to: number) => -0.8 * (1 - ease(from, to, built));
    return [
      ...shop.putLog('trunk', lying),
      ...['heap of nuts', 'heap of caps'].map((name) => shop.put(name, pose(falling))),
      ...['bark', 'wood', 'ends', 'hollow', 'holes', 'rims', 'axle', 'handle', 'nuts', 'caps'].map(
        (name) => shop.put(name, turning),
      ),
      shop.put('forks', pose([0, grown(0.4, 0.6), 0])),
      ...shop.putLog('stump', pose(add(bori, [0, 0.5 * grown(0.45, 0.65), 0.05]))),
      ...drum.tongues.flatMap(({ bent }, row) => {
        const { at, way } = STANDS_AT[row];
        const high = cross(AXIS, way);
        // One after the other they come out of the grass.
        const low: V3 = [0, grown(0.64 + 0.05 * row, 0.78 + 0.05 * row), 0];
        const bow = unit(along(way, high, bent / LONG[row]));
        const post = pose(add([at[0], 0, at[2]], low));
        return [
          shop.put('post', post, [1, (at[1] - 0.012) / 0.4, 1]),
          shop.put('peg', frame(add(at, low), U, AXIS, way, high)),
          shop.put('tongue' + row, frame(add(at, low), U, AXIS, bow, cross(AXIS, bow)), undefined, {
            tint: coats[row],
          }),
        ];
      }),
    ];
  }
  /** One acorn that is not in the log. */
  acorn(at: Pose): Item[] {
    return [this.shop.put('nut', at), this.shop.put('cap', at)];
  }
}
