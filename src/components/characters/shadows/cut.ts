// Flat figures. One outline is enough for everything: the piece of wood that is cut from it, the shadow it throws, and the
// page that comes out of the printer. A hole lets the light through and becomes an eye.
import { clamp, mix } from '../stage/math';
import { curve, rabbit as bori, type Dot } from '../yours/ready';
import type { Shape } from '../after/shop';

export type { Dot };
/** A round hole: where it is, and how big. */
export type Hole = [x: number, y: number, r: number];
export interface Figure {
  /** The outline, closed, with its feet on y = 0. In the units of the clearing, as big as the piece of wood is. */
  rim: Dot[];
  holes: Hole[];
  /** Left, right, bottom, top. */
  box: [number, number, number, number];
}
/** How high the face reaches. Ears and tails may leave the light, but somebody without a face is nobody. */
export const faceOf = ({ holes, box }: Figure) =>
  holes.length ? Math.max(...holes.map(([, y, r]) => y + 2.5 * r)) : box[3];

const boxOf = (rim: Dot[]): Figure['box'] => {
  const [xs, ys] = [0, 1].map((k) => rim.map((p) => p[k]));
  return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
};
export function figure(line: Dot[], holes: Hole[], high: number, turned = 1): Figure {
  const [left, right, low, top] = boxOf(line);
  const k = high / (top - low);
  const put = ([x, y]: Dot): Dot => [(x - (left + right) / 2) * k * turned, (y - low) * k];
  const rim = line.map(put);
  return {
    rim: turned < 0 ? rim.reverse() : rim,
    holes: holes.map(([x, y, r]): Hole => [...put([x, y]), r * k]),
    box: boxOf(rim),
  };
}

/** How high the wooden rabbit is. Everybody else is cut from a board of the same size. */
export const HAND = 0.36;
/** Bori, one ear up and one ear down. */
export const RABBIT = figure(
  bori,
  [
    [-0.14, 0.82, 0.036],
    [0.12, 0.82, 0.036],
  ],
  HAND,
);

/** Every other point is pulled out into a tuft that hangs down a little. */
const shaggy = (line: Dot[], tuft: (p: Dot, i: number) => number): Dot[] =>
  line.map((p, i) => {
    if (i % 2) return p;
    const [a, b] = [line.at(i - 1)!, line[(i + 1) % line.length]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const k = tuft(p, i) * (0.3 + 0.9 * Math.abs(Math.sin(i * 12.9)));
    return [p[0] + ((b[1] - a[1]) / l) * k, p[1] - ((b[0] - a[0]) / l) * k - k * 0.55];
  });
/**
 * Mo from the side, looking to the right: a hill, a neck, and a head with its nose at the end. It is so long that its back
 * never comes into the light. The nose is at (0, 0), and `hair` says how long the hair is.
 */
export const giant = (hair: number): Figure => {
  const line = curve(
    [
      [-0.02, 0.045],
      [-0.06, 0.075],
      [-0.15, 0.075],
      [-0.2, 0.14],
      [-0.3, 0.215],
      [-0.43, 0.225],
      [-0.5, 0.2],
      [-0.59, 0.27],
      [-0.7, 0.25],
      [-0.62, 0.17],
      [-0.7, 0.13],
      [-0.86, 0.2],
      [-1.06, 0.36],
      [-1.34, 0.52],
      [-1.7, 0.58],
      [-2.1, 0.5],
      [-2.4, 0.2],
      [-2.4, -0.6],
      [-1.9, -0.86],
      [-1.4, -0.82],
      [-1.14, -0.6],
      [-0.96, -0.42],
      [-0.78, -0.35],
      [-0.6, -0.36],
      [-0.42, -0.35],
      [-0.24, -0.29],
      [-0.09, -0.2],
      [-0.03, -0.1],
      [0.0, -0.03],
    ].reverse() as Dot[],
    7,
  );
  // Smooth around the nose and on the ear, and the longer the hair the farther from there.
  const rim = shaggy(line, ([x, y]) => {
    if (x > -0.17 && y > -0.12) return 0;
    if (x < -0.5 && x > -0.72 && y > 0.12) return 0.004;
    return hair * mix(0.028, 0.075, clamp(-x - 0.3, 0, 1));
  });
  return { rim, holes: [[-0.285, 0.085, 0.021]], box: boxOf(rim) };
};
export const GIANT = giant(1);

// ---- how far every point is from the edge
/** The dots of a picture of distances, on each side. */
export const DOTS = 160;
export interface Distances {
  /** In the units of the figure, below zero inside of it. */
  data: Float32Array;
  /** The middle of the square, and half its side. */
  middle: Dot;
  half: number;
}
export function distances({ rim, holes, box: [left, right, low, high] }: Figure): Distances {
  const half = (Math.max(right - left, high - low) / 2) * 1.12 + 0.01;
  const middle: Dot = [(left + right) / 2, (low + high) / 2];
  const data = new Float32Array(DOTS * DOTS);
  const n = rim.length;
  for (let j = 0; j < DOTS; j++) {
    const y = middle[1] + ((j + 0.5) / DOTS - 0.5) * 2 * half;
    const cuts: number[] = [];
    rim.forEach(([ax, ay], i) => {
      const [bx, by] = rim[(i + 1) % n];
      if (ay > y !== by > y) cuts.push(mix(ax, bx, (y - ay) / (by - ay)));
    });
    cuts.sort((a, b) => a - b);
    for (let i = 0; i < DOTS; i++) {
      const x = middle[0] + ((i + 0.5) / DOTS - 0.5) * 2 * half;
      let least = 1e9;
      for (let k = 0; k < n; k++) {
        const [ax, ay] = rim[k],
          [bx, by] = rim[k + 1 === n ? 0 : k + 1];
        const [ux, uy, vx, vy] = [bx - ax, by - ay, x - ax, y - ay];
        const t = clamp((ux * vx + uy * vy) / (ux * ux + uy * uy || 1), 0, 1);
        const d = (vx - ux * t) ** 2 + (vy - uy * t) ** 2;
        if (d < least) least = d;
      }
      const inside = cuts.filter((c) => c < x).length % 2 === 1;
      let d = Math.sqrt(least) * (inside ? -1 : 1);
      for (const [hx, hy, r] of holes) d = Math.max(d, r - Math.hypot(x - hx, y - hy));
      data[j * DOTS + i] = d;
    }
  }
  return { data, middle, half };
}
/** The distance of one point from the edge of a figure. */
export function distance({ data, middle, half }: Distances, [x, y]: Dot) {
  const [u, v] = [x - middle[0], y - middle[1]].map((q) => ((q / half + 1) / 2) * DOTS - 0.5);
  const [i, j] = [clamp(u, 0, DOTS - 1.001), clamp(v, 0, DOTS - 1.001)];
  const [a, b] = [Math.floor(i), Math.floor(j)];
  const at = (p: number, q: number) => data[q * DOTS + p];
  const d = mix(
    mix(at(a, b), at(a + 1, b), i - a),
    mix(at(a, b + 1), at(a + 1, b + 1), i - a),
    j - b,
  );
  return d + (Math.hypot(u - i, v - j) / DOTS) * 2 * half;
}

// ---- the piece of wood
/** Cuts the figure into triangles, one ear after the other. */
function triangles(rim: Dot[]): number[] {
  const left = rim.map((_, i) => i);
  const area = (a: Dot, b: Dot, c: Dot) =>
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let whole = 0;
  rim.forEach((p, i) => (whole += area([0, 0], p, rim[(i + 1) % rim.length])));
  if (whole < 0) left.reverse();
  const out: number[] = [];
  for (let guard = rim.length * 3; left.length > 2 && guard; guard--) {
    // The flattest ear that nobody else is in.
    let best = -1;
    for (let i = 0; i < left.length && best < 0; i++) {
      const [a, b, c] = [left.at(i - 1)!, left[i], left[(i + 1) % left.length]].map((k) => rim[k]);
      if (area(a, b, c) <= 1e-12) continue;
      const free = left.every((k) => {
        const p = rim[k];
        if (p === a || p === b || p === c) return true;
        return !(area(a, b, p) >= 0 && area(b, c, p) >= 0 && area(c, a, p) >= 0);
      });
      if (free) best = i;
    }
    // Where the line runs over itself, there is no clean ear, and any corner will do.
    if (best < 0) best = left.findIndex((_, i) => area(rim[left.at(i - 1)!], rim[left[i]], rim[left[(i + 1) % left.length]]) > -1e-12); // prettier-ignore
    if (best < 0) best = 0;
    out.push(left.at(best - 1)!, left[best], left[(best + 1) % left.length]);
    left.splice(best, 1);
  }
  return out;
}
/** A board of this thickness, cut along the outline. In millimetres, `mm` of them to a unit. */
export function board({ rim }: Figure, thick: number, mm: number): Shape {
  const data: number[] = [],
    index: number[] = [];
  const n = rim.length;
  const faces = triangles(rim);
  for (const side of [1, -1]) {
    const start = data.length / 6;
    for (const [x, y] of rim) data.push(x * mm, y * mm, (side * thick) / 2, 0, 0, side);
    for (const i of faces) index.push(start + i);
  }
  const start = data.length / 6;
  rim.forEach(([x, y], i) => {
    const [a, b] = [rim.at(i - 1)!, rim[(i + 1) % n]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const face = [(b[1] - a[1]) / l, (a[0] - b[0]) / l, 0];
    for (const side of [1, -1]) data.push(x * mm, y * mm, (side * thick) / 2, ...face);
    const [p, q] = [start + i * 2, start + ((i + 1) % n) * 2];
    index.push(p, p + 1, q, q, p + 1, q + 1);
  });
  return { data, index };
}
/** The outline as a path for a drawing, `mm` to a unit, with y down and its feet at (0, 0). */
export function path({ rim, holes }: Figure, mm: number) {
  const n = (v: number) => (v * mm).toFixed(2);
  const line = 'M' + rim.map(([x, y]) => `${n(x)} ${n(-y)}`).join('L') + 'Z';
  const round = holes.map(
    ([x, y, r]) =>
      `M${n(x - r)} ${n(-y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`,
  );
  return line + round.join('');
}
