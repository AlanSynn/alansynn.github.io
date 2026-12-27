// Bori: which pieces of wood, where they turn, and how the heights of three wheels become a pose.
//
// The poses are plain geometry. A wire lifts the arm 17 mm from the shoulder, so a small rise is
// a big wave. The head turns on a pin 76 mm from its wire, so the same rise is only a tilt.

import { REST } from './line';
import {
  bend,
  egg,
  join,
  limb,
  lugs,
  pillow,
  ring,
  rise,
  shift,
  slab,
  tube,
  turn,
  type Mesh,
  type Point,
} from './shapes';

export interface Body {
  ear: number;
  wide: number;
  head: number;
  tint: string;
}
export const BORI: Body = { ear: 86, wide: 31, head: 124, tint: '#ff682e' };

export const SHELF = 147,
  MIDDLE = SHELF + 47; // the top of the bridge she stands on, and the middle of her body
export const SHOULDER: Point = [37, SHELF + 67],
  OTHER: Point = [-37, SHELF + 63],
  NECK: Point = [24, SHELF + 88],
  HEAD: Point = [-24, 36],
  EAR: Point = [-51, 68],
  FLOP: Point = [6, 66];
export type Part = 'paw' | 'ear' | 'head';
export const PARTS: Part[] = ['paw', 'ear', 'head'];
export const ROD = { paw: SHOULDER[0] + 17, ear: 30, head: -52 }; // where each wire meets what it lifts
export const WHEEL = { paw: 8, ear: 12, head: 19 };
const DOWN = -1.06; // a resting arm

export const arm = (up: number) => Math.atan(Math.tan(DOWN) + up / 17);
/** The height that puts the arm at an angle. */
export const lift = (angle: number) => 17 * (Math.tan(angle) - Math.tan(DOWN));
const tilt = (up: number) => -Math.atan((up - 16) / (NECK[0] - ROD.head));
/** The ear turns on the head, and its wire comes up from the board, so it answers to both. */
const perk = (up: number, head: number) =>
  Math.atan(
    (up - 15 - (EAR[0] * Math.sin(head) + EAR[1] * (Math.cos(head) - 1))) /
      (ROD.ear - NECK[0] - EAR[0]),
  );

export type Held = Record<Part, number>;
export interface Pose extends Held {
  flop: number;
  bag: number;
  lean: number;
}
/** Heights above the resting line, in millimetres, to the angles the wires hold. */
export const pose = (up: Record<Part, number>): Held => {
  const head = tilt(up.head);
  return { paw: arm(up.paw), head, ear: perk(up.ear, head) };
};

/** Every part she is cut from: its outline around the point it turns on, and how thick it is. */
export function pieces({ ear, wide, head }: Body) {
  const low = ear * 0.42,
    tip = ear * 0.6;
  return {
    body: {
      outline: lugs(
        egg(88, 92, 2.5, 0.17),
        [SHOULDER, OTHER, NECK].map(([x, y]) => [x, y - MIDDLE]),
        9.5,
      ),
      thick: 27,
      flat: 2.7,
      pale: false,
    },
    head: {
      outline: shift(egg(head, 87, 2.55, 0.075), ...HEAD),
      thick: 36,
      flat: 2.7,
      pale: false,
    },
    ear: {
      outline: shift(egg(wide, ear, 2.15, -0.12), 0, ear / 2 - 8),
      thick: 13,
      flat: 3,
      pale: false,
    },
    inner: {
      outline: shift(egg(wide * 0.5, ear * 0.66, 2.1, -0.1), 0, ear / 2 - 5),
      thick: 6,
      flat: 3,
      pale: true,
    },
    stem: {
      outline: shift(egg(wide * 0.92, low + 16, 2.3, -0.06), 0, low / 2),
      thick: 12,
      flat: 3,
      pale: false,
    },
    tip: {
      outline: shift(egg(wide, tip, 2.15, -0.1), 0, tip / 2 - 7),
      thick: 11,
      flat: 3,
      pale: false,
    },
    muzzle: { outline: egg(47, 31, 2.3, 0.05), thick: 15, flat: 2.6, pale: true },
    arm: { outline: limb(42, 11, 11.5), thick: 13, flat: 3.4, pale: false },
    paw: { outline: shift(egg(29, 30, 2.3), 51, 0), thick: 15, flat: 3, pale: true },
    rest: { outline: limb(24, 10.5, 11), thick: 13, flat: 3.4, pale: false },
    mitten: { outline: shift(egg(24, 25, 2.3), 30, 0), thick: 14, flat: 3, pale: true },
    foot: { outline: egg(37, 23, 2.4, 0.08), thick: 17, flat: 2.8, pale: true },
    bag: { outline: shift(egg(36, 28, 4.4, 0.03), 1, -18), thick: 11, flat: 6, pale: false },
    flap: { outline: shift(egg(37.5, 19, 3.6, -0.02), 1, -12.6), thick: 5.5, flat: 7, pale: false },
  };
}
export type Pieces = ReturnType<typeof pieces>;
/** Where the bent ear folds, above the point it grows from. */
export const fold = ({ ear }: Body) => ear * 0.42 - 1;
/** Where the tip of the upright ear is, and the point it turns on. */
export function earTip(body: Body, head: number, ear: number): [Point, Point] {
  const c = Math.cos(head),
    s = Math.sin(head),
    root: Point = [NECK[0] + EAR[0] * c - EAR[1] * s, NECK[1] + EAR[0] * s + EAR[1] * c],
    long = body.ear - 20;
  return [[root[0] - Math.sin(ear) * long, root[1] + Math.cos(ear) * long], root];
}
export const eyes = ({ head }: Body): Point[] =>
  [-1, 1].map((s) => [HEAD[0] + s * (head * 0.17 + 8), HEAD[1] - 1]);
export const STRAP: [Point, Point] = [
  [-31, 37],
  [31, -11],
];

/** The strap lies on the curve of her body, from one shoulder to the other hip. */
export function strap({ body: p }: Pieces): Mesh {
  const [from, to] = STRAP,
    data: number[] = [],
    index: number[] = [],
    n = 24;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      x = from[0] + (to[0] - from[0]) * t,
      y = from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * 2.5,
      dx = to[0] - from[0],
      dy = to[1] - from[1] - Math.cos(t * Math.PI) * 7.8,
      l = Math.hypot(dx, dy);
    for (const [s, up, nz] of [
      [-3.1, 0.1, 0.2],
      [-2.7, 1.5, 0.9],
      [2.7, 1.5, 0.9],
      [3.1, 0.1, 0.2],
    ]) {
      const px = x - (dy / l) * s,
        py = y + (dx / l) * s,
        side = Math.sign(s) * Math.sqrt(1 - nz * nz);
      data.push(
        px,
        py,
        rise(p.outline, p.thick, p.flat, px, py) + up,
        (-dy / l) * side,
        (dx / l) * side,
        nz,
      );
    }
    if (i)
      for (let k = 0; k < 3; k++) {
        const a = (i - 1) * 4 + k;
        index.push(a, a + 4, a + 1, a + 1, a + 4, a + 5);
      }
  }
  return { data, index };
}
const arc = (from: number, to: number, w: number, h: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [Math.cos(a) * w, Math.sin(a) * h, 0] as [number, number, number];
  });
export const mouth = () => tube(arc(-0.44, -2.7, 6.2, 4.6, 12), 0.85, 8);
export const loop = () => tube(arc(0, Math.PI * 2, 3, 3, 24), 0.7, 8);
export const pin = () => slab(egg(9, 9, 2, 0, 32), 3, 0.7);
export const eye = () => pillow(egg(8.4, 11.6, 2), 6, 2);
export const snap = () => pillow(egg(6.6, 6.6, 2, 0, 32), 5, 2);

/** The lane each wheel keeps on the edge of the board, so they can roll past one another. */
export const LANE = { paw: 5.8, head: 0, ear: -5.8 };
export const TOP = { paw: SHELF - 26, head: SHELF + 17, ear: SHELF + 64 };
/** A wheel hangs on the end of one bent wire. The wire is straight unless the wheel has been slid along. */
export function rodPath(part: Part, x: number): [number, number, number][] {
  const front = { paw: 16, head: 22, ear: -16 }[part],
    level = { paw: 21, head: 15, ear: 20 }[part],
    up = ROD[part],
    top = TOP[part];
  // Always the same number of corners, so the wire can be bent again in place
  return [
    [x, 0, LANE[part]],
    [x, 0, front],
    [x, level, front],
    [up, Math.abs(x - up) < 1 ? level + 8 : level, front],
    [up, top, front],
    part === 'head' ? [up, top + 9, -8] : [up, top + 2, front],
  ];
}
export const rod = (part: Part, x: number): Mesh => tube(bend(rodPath(part, x), 5), 1.9, 14);
/** A spoked wheel, turned from brass. */
export function hub(r: number): Mesh {
  const round = (d: number) => egg(d, d, 2, 0, 64),
    rim = Math.min(0.8, 1 - 2.6 / r),
    spokes = r > 18 ? 6 : 5,
    at = r * rim + 0.8;
  return join(
    ring(round(r * 2), 5.4, rim, 0.7),
    slab(round(Math.max(6.4, r * 0.5)), 7, 0.7),
    ...Array.from({ length: spokes }, (_, i) =>
      slab(turn(limb(at, r * 0.13, r * 0.075, 24), (i / spokes) * Math.PI * 2), 3, 0.5),
    ),
  );
}
export { REST };
