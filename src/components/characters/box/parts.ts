// The box and its machine as solid pieces, in millimetres around the middle of the box. The same measures go into the
// drawings below, so what turns here is what the cut file would make.
import { hub } from '../table/bori';
import {
  egg,
  join,
  limb,
  plank,
  ring,
  slab,
  tube,
  type Mesh,
  type Outline,
  type Point,
} from '../table/shapes';
import { ROLLER, TURNS, radius, type Pair, type Wait } from './cams';

/** Half the room inside, the thickness of the walls, and where things are from bottom to top. */
export const HALF = 125,
  WALL = 10,
  LOW = -80,
  HIGH = 140,
  FEET = 6;
/** From the front to the back: the front board, the backdrop, and the open end behind the machine. */
export const FRONT = 42,
  DROP = -60,
  BACK = -128;
/** The one shaft everything hangs on, and the crank that turns it. */
export const SHAFT = -36,
  CRANK = { x: 142, z: -80, arm: 40 },
  PEGS = 40;
/** Where the discs and what rides on them are, from front to back. */
export const DEPTH = { wheel: -96.5, mo: -105.5, slide: -110.5, bori: -114.5, lever: -120 };
/** The pivot of each lever, on one side of the shaft, and its end on the other. */
export const LEVER = {
  bori: { pivot: [-108, -9] as Point, end: 82 },
  mo: { pivot: [108, 11] as Point, end: -82 },
};
/** The little wheels hang under the levers, where their edges can be seen. */
export const HANG = 8.5;
/** At both ends the board behind the forest is a little higher, to hold the posts. */
export const EAR = 97,
  EARS = 21;
/** The opening in the front board. */
export const OPENING = { left: -117, right: 117, low: 3, high: 131, round: 11 };

const round = (r: number, n = 48) => egg(r * 2, r * 2, 2, 0, n);

/** A rectangle with round corners. Every one of them has the same number of points, so that one fits into another. */
export function rounded(left: number, right: number, low: number, high: number, r: number, n = 9) {
  const out: Outline = [];
  (
    [
      [right - r, high - r],
      [left + r, high - r],
      [left + r, low + r],
      [right - r, low + r],
    ] as Point[]
  ).forEach(([x, y], corner) => {
    for (let i = 0; i < n; i++) {
      const a = (corner + i / (n - 1)) * (Math.PI / 2);
      out.push([x + r * Math.cos(a), y + r * Math.sin(a)]);
    }
  });
  return out;
}

/** A board with a window in it. */
export function framed(outer: Outline, inner: Outline, thick: number, ease = 1): Mesh {
  const data: number[] = [],
    index: number[] = [],
    n = outer.length,
    z = thick / 2;
  const faces = (o: Outline) =>
    o.map((_, i): Point => {
      const [a, b] = [o[(i + n - 1) % n], o[(i + 1) % n]],
        [x, y] = [b[1] - a[1], a[0] - b[0]],
        l = Math.hypot(x, y) || 1;
      return [x / l, y / l];
    });
  const [no, ni] = [faces(outer), faces(inner)];
  const move = (o: Outline, n: Point[], by: number): Outline =>
    o.map(([x, y], i) => [x + n[i][0] * by, y + n[i][1] * by]);
  const band = (
    a: Outline,
    za: number,
    b: Outline,
    zb: number,
    normal: (i: number) => [number, number, number],
  ) => {
    const start = data.length / 6;
    for (let i = 0; i < n; i++) data.push(...a[i], za, ...normal(i), ...b[i], zb, ...normal(i));
    for (let i = 0; i < n; i++) {
      const p = start + i * 2,
        q = start + ((i + 1) % n) * 2;
      index.push(p, q, p + 1, q, q + 1, p + 1);
    }
  };
  for (const s of [1, -1]) {
    band(move(outer, no, -ease), z * s, move(inner, ni, ease), z * s, () => [0, 0, s]);
    band(move(outer, no, -ease), z * s, outer, (z - ease) * s, (i) => [
      no[i][0] * 0.7,
      no[i][1] * 0.7,
      0.7 * s,
    ]);
    band(move(inner, ni, ease), z * s, inner, (z - ease) * s, (i) => [
      -ni[i][0] * 0.7,
      -ni[i][1] * 0.7,
      0.7 * s,
    ]);
  }
  band(outer, z - ease, outer, ease - z, (i) => [no[i][0], no[i][1], 0]);
  band(inner, z - ease, inner, ease - z, (i) => [-ni[i][0], -ni[i][1], 0]);
  return { data, index };
}

/** Something turned on a lathe: how far along, and how thick it is there. */
export function lathe(profile: Point[], sides = 36): Mesh {
  const data: number[] = [],
    index: number[] = [];
  profile.slice(1).forEach(([z1, r1], i) => {
    const [z0, r0] = profile[i];
    const slope = (k: number): Point => {
      const [a, b] = [
          profile[Math.max(0, k - 1)],
          profile[Math.min(profile.length - 1, Math.max(1, k))],
        ],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[0] - a[0]) / l, -(b[1] - a[1]) / l];
    };
    // Smooth where the shape runs on, and sharp where it turns.
    const own = slope(i + 1);
    const soft = (k: number): Point => {
      const other = slope(k);
      if (own[0] * other[0] + own[1] * other[1] < 0.6) return own;
      const l = Math.hypot(own[0] + other[0], own[1] + other[1]);
      return [(own[0] + other[0]) / l, (own[1] + other[1]) / l];
    };
    const [n0, n1] = [soft(i), soft(i + 2)];
    const start = data.length / 6;
    for (let k = 0; k <= sides; k++) {
      const a = (k / sides) * Math.PI * 2,
        [c, s] = [Math.cos(a), Math.sin(a)];
      data.push(r0 * c, r0 * s, z0, n0[0] * c, n0[0] * s, n0[1]);
      data.push(r1 * c, r1 * s, z1, n1[0] * c, n1[0] * s, n1[1]);
      if (k < sides) {
        const p = start + k * 2;
        index.push(p, p + 2, p + 1, p + 2, p + 3, p + 1);
      }
    }
  });
  return { data, index };
}

const at = ({ data, index }: Mesh, x: number, y: number, z = 0): Mesh => ({
  index,
  data: data.map((v, i) => (i % 6 === 0 ? v + x : i % 6 === 1 ? v + y : i % 6 === 2 ? v + z : v)),
});
/** Turned so that what pointed to the front points along another axis. */
const along = ({ data, index }: Mesh, axis: 'x' | 'y'): Mesh => {
  const out = data.slice();
  for (let i = 0; i < data.length; i += 3) {
    const [x, y, z] = [data[i], data[i + 1], data[i + 2]];
    [out[i], out[i + 1], out[i + 2]] = axis === 'x' ? [z, y, -x] : [x, z, -y];
  }
  return { data: out, index };
};
const flat = (corners: [number, number, number][], n: [number, number, number]): Mesh => ({
  data: corners.flatMap((p) => [...p, ...n]),
  index: [0, 1, 2, 0, 2, 3],
});
/** A flat piece that faces along one axis, between two corners. */
const tile = (axis: 0 | 1 | 2, where: number, [a0, a1]: Point, [b0, b1]: Point, sign = 1): Mesh => {
  const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
  const corner = (a: number, b: number) => {
    const p: [number, number, number] = [0, 0, 0];
    [p[axis], p[u], p[v]] = [where, a, b];
    return p;
  };
  const n: [number, number, number] = [0, 0, 0];
  n[axis] = sign;
  return flat([corner(a0, b0), corner(a1, b0), corner(a1, b1), corner(a0, b1)], n);
};

/** How the panels hold on to each other: fingers of this length along every edge from front to back. */
export const FINGERS = 10;
const step = (FRONT - BACK) / FINGERS;

const OUT = HALF + WALL,
  TOP = HIGH + WALL,
  FLOOR = LOW - WALL;

/** The painted outside. */
export const shell = () =>
  join(
    plank([-OUT, -HALF], [FLOOR, TOP], [BACK, FRONT], 1.3),
    plank([HALF, OUT], [FLOOR, TOP], [BACK, FRONT], 1.3),
    plank([-OUT + 0.2, OUT - 0.2], [HIGH, TOP], [BACK + 0.2, FRONT], 1.3),
    plank([-OUT + 0.2, OUT - 0.2], [FLOOR, LOW], [BACK + 0.2, FRONT], 1.3),
  );
/** The ends of the fingers stay bare: on the sides you see those of the lid and the floor, and the other way around. */
export const fingers = () => {
  const [sides, lids]: [Mesh[], Mesh[]] = [[], []];
  for (let i = 0; i < FINGERS; i++) {
    const z: Point = [BACK + i * step + (i ? 0.3 : 0), BACK + (i + 1) * step - 0.3];
    for (const s of [-1, 1])
      if (i % 2)
        for (const y of [
          [HIGH, TOP],
          [FLOOR, LOW],
        ] as Point[])
          lids.push(tile(0, s * (OUT + 0.12), y, z, s));
      else {
        const x: Point = s < 0 ? [-OUT, -HALF] : [HALF, OUT];
        sides.push(tile(1, TOP + 0.12, z, x));
      }
  }
  return { sides: join(...sides), lids: join(...lids) };
};
/** The open ends of the walls at the back, where the layers of the wood can be seen. */
export const rims = () => ({
  sides: join(
    ...[-1, 1].map((s) =>
      tile(2, BACK - 0.12, s < 0 ? [-OUT, -HALF] : [HALF, OUT], [FLOOR, TOP], -1),
    ),
  ),
  lids: join(
    ...(
      [
        [HIGH, TOP],
        [FLOOR, LOW],
      ] as Point[]
    ).map((y) => tile(2, BACK - 0.14, [-HALF, HALF], y, -1)),
  ),
});
export const front = () =>
  at(
    framed(
      rounded(-OUT - 2, OUT + 2, FLOOR - 2, TOP + 2, 7),
      rounded(OPENING.left, OPENING.right, OPENING.low, OPENING.high, OPENING.round),
      9,
      1.1,
    ),
    0,
    0,
    FRONT + 4.5,
  );
/** The forest on the inside of the walls, and the backdrop. */
export const scenery = () =>
  join(
    tile(0, -HALF + 0.2, [-2, HIGH], [DROP, FRONT], 1),
    tile(0, HALF - 0.2, [-2, HIGH], [DROP, FRONT], -1),
    tile(1, HIGH - 0.2, [DROP, FRONT], [-HALF, HALF], -1),
  );
export const backdrop = () => tile(2, DROP, [-HALF, HALF], [-2, HIGH], 1);
/** Bare wood around the machine. */
export const chamber = () => ({
  sides: join(
    tile(0, -HALF + 0.3, [LOW, HIGH], [BACK, DROP - 1], 1),
    tile(0, HALF - 0.3, [LOW, HIGH], [BACK, DROP - 1], -1),
  ),
  lids: join(
    tile(1, HIGH - 0.3, [BACK, DROP - 1], [-HALF, HALF], -1),
    tile(1, LOW + 0.3, [BACK, DROP - 1], [-HALF, HALF], 1),
  ),
  /** The board that carries the shaft and both posts, under the floor of the forest. */
  wall: join(
    plank([-HALF, HALF], [LOW, -0.8], [DROP - 6, DROP - 0.6], 0.6),
    ...[-1, 1].map((s) =>
      plank(s < 0 ? [-HALF, -EAR] : [EAR, HALF], [-2, EARS], [DROP - 6, DROP - 0.6], 0.6),
    ),
  ),
  floor: plank([-HALF, HALF], [-6, -0.8], [DROP, FRONT], 0.6),
});
export const feet = () =>
  join(
    ...[-1, 1].flatMap((s) =>
      [FRONT - 14, BACK + 16].map((z) =>
        at(
          along(
            lathe([
              [-FEET, 0],
              [-FEET, 7.5],
              [-FEET + 1.2, 9],
              [0, 10],
            ]),
            'y',
          ),
          s * 116,
          FLOOR,
          z,
        ),
      ),
    ),
  );
export const screws = () =>
  join(
    ...[-1, 1].flatMap((s) =>
      [TOP - 6, OPENING.low - 8, FLOOR + 7].map((y) =>
        at(slab(round(2.7, 28), 1.6, 0.5), s * (OUT - 5), y, FRONT + 9.4),
      ),
    ),
  );
export const slots = () =>
  join(
    ...[-1, 1].flatMap((s) =>
      [TOP - 6, OPENING.low - 8, FLOOR + 7].map((y, i) => {
        const a = 0.5 + i * 1.1 + s,
          [c, d] = [Math.cos(a) * 2.2, Math.sin(a) * 2.2],
          [u, v] = [-Math.sin(a) * 0.32, Math.cos(a) * 0.32],
          [x, z] = [s * (OUT - 5), FRONT + 10.24];
        return flat(
          [
            [x + c + u, y + d + v, z],
            [x - c + u, y - d + v, z],
            [x - c - u, y - d - v, z],
            [x + c - u, y + d - v, z],
          ],
          [0, 0, 1],
        );
      }),
    ),
  );

// ---- the clock on the front: the end of the same shaft
export const FACE = 25,
  ON = FRONT + 9;
export const dial = () => at(slab(round(FACE, 96), 2.4, 0.3), 0, SHAFT, ON + 0.6);
export const rim = () =>
  at(ring(round(FACE + 3.2, 96), 5, FACE / (FACE + 3.2), 0.9), 0, SHAFT, ON + 1);
export const marks = () =>
  join(
    ...Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2,
        [s, c] = [Math.sin(a), Math.cos(a)],
        [r0, r1, w] = i % 6 ? [FACE - 3.4, FACE - 1.7, 0.22] : [FACE - 5.2, FACE - 1.7, 0.5],
        z = ON + 1.95;
      return flat(
        [
          [s * r0 + c * w, SHAFT + c * r0 - s * w, z],
          [s * r1 + c * w, SHAFT + c * r1 - s * w, z],
          [s * r1 - c * w, SHAFT + c * r1 + s * w, z],
          [s * r0 - c * w, SHAFT + c * r0 + s * w, z],
        ],
        [0, 0, 1],
      );
    }),
  );
/** Points up, and turns around its own beginning. */
export const hand = () =>
  join(
    slab(
      [
        [1.5, -6],
        [1.9, 0],
        [0.55, 19.5],
        [-0.55, 19.5],
        [-1.9, 0],
        [-1.5, -6],
      ],
      1.1,
      0.25,
    ),
    slab(round(3.1, 32), 2.4, 0.5),
  );

/** Painted around the axle: it goes both ways. */
export const arrows = () => {
  const [r0, r1, x, open] = [45.6, 49.4, OUT + 0.16, 0.98];
  const p = (a: number, r: number): [number, number, number] => [
    x,
    SHAFT + Math.cos(a) * r,
    CRANK.z - Math.sin(a) * r,
  ];
  const n: [number, number, number] = [1, 0, 0];
  const arc = Array.from({ length: 28 }, (_, i) => {
    const [a, b] = [i, i + 1].map((k) => -open + (2 * open * k) / 28);
    return flat([p(a, r0), p(b, r0), p(b, r1), p(a, r1)], n);
  });
  const mid = (r0 + r1) / 2;
  const heads = [-1, 1].map((s): Mesh => {
    const at = open * s;
    return {
      data: [p(at, mid - 6.4), p(at, mid + 6.4), p(at + 0.24 * s, mid)].flatMap((q) => [
        ...q,
        ...n,
      ]),
      index: [0, 1, 2],
    };
  });
  return join(...arc, ...heads);
};

// ---- the machine
export const wheel = () =>
  join(
    ring(round(PEGS + 3.4, 96), 5, 0.79, 0.7),
    slab(round(9), 6.5, 0.7),
    ...Array.from({ length: 5 }, (_, i) =>
      slab(
        limb(PEGS - 5.6, 5.4, 4.2, 24).map(([x, y]): Point => {
          const a = ((i + 0.25) / 5) * Math.PI * 2;
          return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
        }),
        4,
        0.6,
      ),
    ),
  );
const PINS = 6;
/** The pegs of the big wheel point to the front, into the small one. */
export const pegs = () =>
  join(
    ...Array.from({ length: PINS * TURNS }, (_, i) => {
      const a = (i / (PINS * TURNS)) * Math.PI * 2;
      return at(
        lathe(
          [
            [1.5, 1.7],
            [11.2, 1.7],
            [12.2, 1.1],
            [12.4, 0],
          ],
          14,
        ),
        Math.cos(a) * PEGS,
        Math.sin(a) * PEGS,
      );
    }),
  );
/** The small wheel at the end of the crank: two discs and six pins, turning around x. */
export const lantern = () => {
  const r = PEGS / TURNS;
  return {
    discs: join(...[-8.6, 8.6].map((z) => at(slab(round(r + 3.4, 40), 3, 0.5), 0, 0, z))),
    pins: join(
      ...Array.from({ length: PINS }, (_, i) => {
        const a = (i / PINS) * Math.PI * 2 + Math.PI / 2;
        return at(
          tube(
            [
              [0, 0, -8],
              [0, 0, 8],
            ],
            1.6,
            12,
          ),
          Math.cos(a) * r,
          Math.sin(a) * r,
        );
      }),
    ),
  };
};
/** From the clock in front to the end behind the discs. */
export const shaft = () =>
  tube(
    [
      [0, SHAFT, ON],
      [0, SHAFT, BACK + 3],
    ],
    3,
    20,
  );
export const axle = () =>
  tube(
    [
      [30, SHAFT, CRANK.z],
      [CRANK.x + 1, SHAFT, CRANK.z],
    ],
    3,
    20,
  );
/** What holds the shaft and the axle where they go through wood. */
export const collars = () =>
  join(
    at(along(slab(round(9, 40), 4, 0.8), 'x'), OUT + 2, SHAFT, CRANK.z),
    at(along(slab(round(7, 40), 3, 0.7), 'x'), HALF - 1.5, SHAFT, CRANK.z),
    at(slab(round(8, 40), 3, 0.7), 0, SHAFT, DROP - 7.4),
    at(slab(round(4.6, 32), 3.4, 0.8), 0, SHAFT, BACK + 4.6),
  );
/** Points up along y, and turns around z, which will be the axle. */
export const crank = () => ({
  arm: join(
    slab(
      limb(CRANK.arm, 8, 6.2, 64).map(([x, y]): Point => [-y, x]),
      4,
      0.7,
    ),
    at(slab(round(5), 7, 0.8), 0, 0, 1.6),
    at(slab(round(3.6, 28), 5.4, 0.6), 0, CRANK.arm, 0),
  ),
  grip: at(
    lathe(
      [
        [3, 3.4],
        [3.6, 5],
        [6, 6],
        [12, 7.3],
        [20, 7.9],
        [26, 7.5],
        [30, 6.2],
        [32.4, 4],
        [33.2, 0],
      ],
      40,
    ),
    0,
    CRANK.arm,
  ),
});
export const roller = () => hub(ROLLER + 0.01);
/** A flat bar from its pivot, along x, with a lug under it for its wheel. */
export const lever = (who: 'bori' | 'mo') => {
  const { pivot, end } = LEVER[who],
    long = Math.abs(end - pivot[0]),
    down = who === 'bori' ? -1 : 1;
  return join(
    slab(limb(long, 4.6, 4, 56), 2.6, 0.5),
    slab(
      limb(HANG, 4.4, 3, 40).map(([x, y]): Point => [Math.abs(pivot[0]) - y * down, x * down]),
      2.5,
      0.5,
    ),
  );
};
export const bolt = () => slab(round(2.5, 30), 2.2, 0.6);
/** What the levers turn on: a post from the wall for each of them, with a head. */
export const posts = () =>
  join(
    ...(['bori', 'mo'] as const).flatMap((who) => {
      const {
          pivot: [x, y],
        } = LEVER[who],
        z = who === 'bori' ? DEPTH.lever : DEPTH.slide;
      return [
        tube(
          [
            [x, y, DROP - 6],
            [x, y, z],
          ],
          2.2,
          16,
        ),
        at(slab(round(3.6), 2.6, 0.7), x, y, z - 2.4),
        at(slab(round(5.4), 3, 0.7), x, y, DROP - 7.4),
      ];
    }),
  );

/** A strip between two edges that both follow the way around, for what is painted on a disc. */
export function strip(
  { from, to }: Pick<Wait, 'from' | 'to'>,
  inner: (at: number) => number,
  outer: (at: number) => number,
  z: number,
  side: 1 | -1 = -1,
): Mesh {
  const n = 64,
    data: number[] = [],
    index: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = from + ((to - from) * i) / n,
      a = t * Math.PI * 2;
    // Clockwise from the top, seen from the back, is the other way around seen from the front.
    const [s, c] = [-Math.sin(a) * -side, Math.cos(a)];
    for (const r of [inner(t), outer(t)]) data.push(r * s, r * c, z, 0, 0, side);
    if (i < n) index.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 2, i * 2 + 3, i * 2 + 1);
  }
  return { data, index };
}
/** What is painted on the two discs: the wait, and the distance that is left while it lasts. */
export const painted = (pair: Pair, wait: Wait) => ({
  bori: strip(
    wait,
    (t) => radius(pair.bori, t) - 5.6,
    (t) => radius(pair.bori, t) - 2.1,
    -2.65,
  ),
  mo: strip(
    wait,
    () => 6,
    (t) => radius(pair.mo, t) - 1.4,
    -2.65,
  ),
});
/** The same outline seen from the front of the box, where the scene has its x. */
export const mirrored = (o: Outline): Outline => o.map(([x, y]): Point => [-x, y]).reverse();
