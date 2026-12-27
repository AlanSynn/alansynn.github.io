// What somebody drew in one line, read as a body: where it is thick, where it branches, what it stands on and where a
// face fits. Nothing here knows what kind of animal it is.
import { clamp, mix } from '../stage/math';

import type { Dot } from './ready';
export type { Dot };
/** A round piece of the body, as thick as the drawing is there. */
export interface Ball {
  at: Dot;
  r: number;
  /** The piece it grows out of. The first one is the thickest and has none. */
  parent: number;
  /** How thick the narrowest place between the two is. */
  neck: number;
}
export interface Figure {
  /** The outer edge of the drawing. It stands on y = 0, and x = 0 is the middle of the thickest piece. */
  rim: Dot[];
  /** Where that point was on the paper, and how much larger the body is than the drawing. */
  from: Dot;
  grown: number;
  /** Whether the line is all there is: it does not go around anything. */
  string: boolean;
  /** All the pieces that make its shape, and the few that can bend. */
  balls: Ball[];
  joints: Ball[];
  area: number;
  /** Left, right, top. */
  box: [number, number, number];
  /** The joint that carries the face. */
  face: number;
  /** Rows of the drawing from top to bottom, as pairs of ends, for the crayon. */
  rows: { y: number; ends: number[] }[];
  step: number;
}

/** The most joints a body can have. Eyes and a mouth need three more bones. */
export const JOINTS = 21;
/** Half the width of the line itself. Single strokes become legs and arms this thick. */
const LINE = 0.034;
const far = (a: Dot, b: Dot) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Points at an even distance along a line, with the shaking of a hand taken out. */
export function even(raw: Dot[], step = 0.014): Dot[] {
  const line = raw.filter((p, i) => !i || far(p, raw[i - 1]) > 1e-4);
  if (line.length < 2) return line;
  const out: Dot[] = [line[0]];
  let left = step;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const long = far(a, b);
    let at = left;
    for (; at <= long; at += step)
      out.push([mix(a[0], b[0], at / long), mix(a[1], b[1], at / long)]);
    left = at - long;
  }
  out.push(line[line.length - 1]);
  for (let k = 0; k < 2; k++)
    for (let i = 1; i < out.length - 1; i++)
      out[i] = [0, 1].map((d) => (out[i - 1][d] + 2 * out[i][d] + out[i + 1][d]) / 4) as Dot;
  return out;
}
export const length = (line: Dot[]) =>
  line.slice(1).reduce((sum, p, i) => sum + far(p, line[i]), 0);

/** The squared distance of every cell to the nearest cell that is not inside. */
function depths(inside: Uint8Array, w: number, h: number) {
  const out = new Float64Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = inside[i] ? 1e9 : 0;
  const run = (n: number, get: (i: number) => number, set: (i: number, v: number) => void) => {
    const f = Float64Array.from({ length: n }, (_, i) => get(i));
    const at = new Int32Array(n),
      from = new Float64Array(n + 1);
    let k = 0;
    from[0] = -1e9;
    from[1] = 1e9;
    for (let q = 1; q < n; q++) {
      let s = 0;
      for (; k >= 0; k--) {
        s = (f[q] + q * q - (f[at[k]] + at[k] * at[k])) / (2 * q - 2 * at[k]);
        if (s > from[k]) break;
      }
      k++;
      at[k] = q;
      from[k] = k ? s : -1e9;
      from[k + 1] = 1e9;
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (from[k + 1] < q) k++;
      set(q, (q - at[k]) ** 2 + f[at[k]]);
    }
  };
  for (let x = 0; x < w; x++)
    run(
      h,
      (y) => out[y * w + x],
      (y, v) => (out[y * w + x] = v),
    );
  for (let y = 0; y < h; y++)
    run(
      w,
      (x) => out[y * w + x],
      (x, v) => (out[y * w + x] = v),
    );
  return out;
}

/** The drawing on squared paper: which cells are inside, and how deep. */
class Field {
  readonly w: number;
  readonly h: number;
  readonly cell: number;
  readonly low: Dot;
  readonly inside: Uint8Array;
  private readonly deep: Float64Array;

  constructor(line: Dot[], brush: number, closed: boolean) {
    const [xs, ys] = [0, 1].map((k) => line.map((p) => p[k]));
    const [left, right, low, high] = [
      Math.min(...xs) - brush,
      Math.max(...xs) + brush,
      Math.min(...ys) - brush,
      Math.max(...ys) + brush,
    ];
    this.cell = Math.max(0.006, Math.max(right - left, high - low) / 150);
    this.low = [left - this.cell * 3, low - this.cell * 3];
    this.w = Math.ceil((right - left) / this.cell) + 6;
    this.h = Math.ceil((high - low) / this.cell) + 6;
    this.inside = new Uint8Array(this.w * this.h);
    if (closed) this.fill(line);
    this.stroke(line, brush);
    this.close();
    this.deep = depths(this.inside, this.w, this.h);
  }
  at(i: number): Dot {
    return [
      this.low[0] + ((i % this.w) + 0.5) * this.cell,
      this.low[1] + (Math.floor(i / this.w) + 0.5) * this.cell,
    ];
  }
  /** How far a cell is from the edge of the drawing. */
  depth(i: number) {
    return this.inside[i] ? (Math.sqrt(this.deep[i]) - 0.5) * this.cell : 0;
  }
  near([x, y]: Dot) {
    const [i, j] = [(x - this.low[0]) / this.cell, (y - this.low[1]) / this.cell].map(Math.floor);
    return i < 0 || j < 0 || i >= this.w || j >= this.h ? 0 : this.depth(j * this.w + i);
  }
  /** Half the shortest way across the drawing through a point. In an arm that is its thickness, in a cheek it is a lot more. */
  across([x, y]: Dot) {
    let least = 1e3;
    for (let i = 0; i < 16; i++) {
      const [u, v] = [Math.cos((i / 16) * Math.PI), Math.sin((i / 16) * Math.PI)];
      let far = 0;
      for (const way of [this.cell, -this.cell])
        for (let k = 0; k < 400 && this.near([x + u * way * k, y + v * way * k]); k++)
          far += this.cell;
      least = Math.min(least, far / 2);
    }
    return least;
  }
  /** The edge of the drawing as one closed line, however wild the line was that made it. */
  rim(): Dot[] {
    const { w, h, cell, low } = this;
    const inside = this.inside.slice();
    // Cells that only touch at a corner get a neighbour, so that the edge never meets itself.
    for (let round = 0; round < 3; round++)
      for (let i = 0; i < (h - 1) * w; i++) {
        const [a, b, c, d] = [i, i + 1, i + w, i + w + 1].map((k) => inside[k]);
        if (a && d && !b && !c) inside[i + 1] = 1;
        if (b && c && !a && !d) inside[i] = 1;
      }
    // From corner to corner, with the drawing on the left.
    const next = new Map<number, number>();
    inside.forEach((v, i) => {
      if (!v) return;
      const a = i + Math.floor(i / w);
      const [b, c, d] = [a + 1, a + w + 2, a + w + 1];
      if (!inside[i - w]) next.set(a, b);
      if (!inside[i + 1]) next.set(b, c);
      if (!inside[i + w]) next.set(c, d);
      if (!inside[i - 1]) next.set(d, a);
    });
    let best: Dot[] = [];
    while (next.size) {
      const loop: Dot[] = [];
      for (let i = next.keys().next().value; i !== undefined;) {
        loop.push([low[0] + (i % (w + 1)) * cell, low[1] + Math.floor(i / (w + 1)) * cell]);
        const to = next.get(i);
        next.delete(i);
        i = to;
      }
      if (loop.length > best.length) best = loop;
    }
    // The steps of the squares go away.
    for (let k = 0; k < 4; k++)
      best = best.map(([x, y], i) => {
        const [[a, b], [c, d]] = [best.at(i - 1)!, best[(i + 1) % best.length]];
        return [(a + 2 * x + c) / 4, (b + 2 * y + d) / 4];
      });
    return even(best, 0.022);
  }
  /** Everything the closed line goes around, however often it crosses itself. */
  private fill(line: Dot[]) {
    for (let j = 0; j < this.h; j++) {
      const y = this.low[1] + (j + 0.5) * this.cell;
      const cuts: [number, number][] = [];
      line.forEach((a, i) => {
        const b = line[(i + 1) % line.length];
        if (a[1] > y === b[1] > y) return;
        cuts.push([mix(a[0], b[0], (y - a[1]) / (b[1] - a[1])), b[1] > a[1] ? 1 : -1]);
      });
      cuts.sort((a, b) => a[0] - b[0]);
      let turns = 0;
      cuts.forEach(([x, way], k) => {
        turns += way;
        if (!turns || k + 1 === cuts.length) return;
        const [a, b] = [x, cuts[k + 1][0]].map((v) => Math.round((v - this.low[0]) / this.cell));
        this.inside.fill(1, j * this.w + a, j * this.w + b);
      });
    }
  }
  private stroke(line: Dot[], r: number) {
    const reach = Math.ceil(r / this.cell);
    for (const [x, y] of line) {
      const [i, j] = [(x - this.low[0]) / this.cell, (y - this.low[1]) / this.cell];
      for (let v = Math.floor(j - reach); v <= j + reach; v++)
        for (let u = Math.floor(i - reach); u <= i + reach; u++)
          if (
            u >= 0 &&
            v >= 0 &&
            u < this.w &&
            v < this.h &&
            Math.hypot(u + 0.5 - i, v + 0.5 - j) * this.cell <= r
          )
            this.inside[v * this.w + u] = 1;
    }
  }
  /** What cannot be reached from the edge of the paper is inside. A scribble becomes a body this way. */
  private close() {
    const { w, h, inside } = this;
    const out = new Uint8Array(w * h);
    const queue = [0];
    out[0] = 1;
    while (queue.length) {
      const i = queue.pop()!;
      const x = i % w;
      for (const n of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w])
        if (n >= 0 && n < w * h && !out[n] && !inside[n]) {
          out[n] = 1;
          queue.push(n);
        }
    }
    for (let i = 0; i < inside.length; i++) inside[i] = out[i] ? 0 : 1;
  }
}

/**
 * Covers the drawing with the largest circles that fit, from the thickest place to the thinnest. Their middles stay `apart`
 * radii away from each other: a whole one is enough to see how somebody is built, and half of one has no waists any more.
 */
function cover(field: Field, least: number, apart: number): { at: Dot; r: number }[] {
  const cells = Array.from(field.inside.keys())
    .filter((i) => field.depth(i) >= least)
    .sort((a, b) => field.depth(b) - field.depth(a));
  const taken = new Uint8Array(field.inside.length);
  const out: { at: Dot; r: number }[] = [];
  for (const i of cells) {
    if (taken[i]) continue;
    const [at, r] = [field.at(i), field.depth(i)];
    // None that would show nothing new.
    if (out.some((c) => far(c.at, at) + r < 1.07 * c.r)) continue;
    out.push({ at, r });
    const n = Math.ceil((apart * r) / field.cell);
    const [x, y] = [i % field.w, Math.floor(i / field.w)];
    for (let v = Math.max(0, y - n); v <= Math.min(field.h - 1, y + n); v++)
      for (let u = Math.max(0, x - n); u <= Math.min(field.w - 1, x + n); u++)
        if (Math.hypot(u - x, v - y) <= n) taken[v * field.w + u] = 1;
  }
  return out;
}

/** Joins the circles into a tree that grows out of the thickest one and never leaves the drawing. */
function grow(field: Field, circles: { at: Dot; r: number }[]): Ball[] {
  const way = (a: { at: Dot; r: number }, b: { at: Dot; r: number }) => {
    const long = far(a.at, b.at);
    const n = Math.max(2, Math.ceil(long / (field.cell * 2)));
    let [outside, neck] = [0, Math.min(a.r, b.r)];
    for (let k = 1; k < n; k++) {
      const r = field.near([0, 1].map((d) => mix(a.at[d], b.at[d], k / n)) as Dot);
      if (r < 0.3 * Math.min(a.r, b.r)) outside += long / n;
      neck = Math.min(neck, r);
    }
    return { cost: long - a.r - b.r + outside * 6, neck };
  };
  const out: Ball[] = [];
  const left = circles.map((c, i) => ({ c, cost: i ? 1e9 : -1e9, neck: 0, parent: -1 }));
  while (left.length) {
    let k = 0;
    left.forEach((o, i) => o.cost < left[k].cost && (k = i));
    const [{ c, parent, neck }] = left.splice(k, 1);
    out.push({ ...c, parent, neck });
    for (const o of left) {
      const next = way(c, o.c);
      if (next.cost < o.cost) Object.assign(o, next, { parent: out.length - 1 });
    }
  }
  return out;
}

/**
 * Keeps the pieces that a body needs in order to bend: no short steps along a limb, and no bump that hardly sticks out.
 * `wide` is how much wider than its piece the drawing is there: about 1 in an arm, 2 and more in a cheek.
 */
function simplify(balls: Ball[], wide: number[]): Ball[] {
  // How far each piece sticks out of the much thicker ones, in steps that would be worth a joint.
  const worth = (b: Ball, i: number) =>
    Math.min(
      ...balls
        .filter((c) => c.r > 1.6 * b.r)
        .map((c) => (far(b.at, c.at) + b.r - c.r) / (0.04 + 0.12 * c.r)),
      1e3,
    ) / Math.max(1, wide[i] / 1.3);
  let all = balls.map((b, i) => ({ ...b, worth: worth(b, i) }));
  for (;;) {
    const kids = all.map((): number[] => []);
    all.forEach(({ parent }, i) => parent >= 0 && kids[parent].push(i));
    let [least, which] = [1e9, -1];
    all.forEach((b, i) => {
      if (!i) return;
      const p = all[b.parent];
      let cost = b.worth;
      if (kids[i].length === 1) {
        const c = all[kids[i][0]];
        const [u, v, w] = [far(b.at, p.at), far(b.at, c.at), far(p.at, c.at)];
        // How long the joined piece would be, and how much of a corner it would cut.
        cost = (u + v) / 0.17 + ((u + v - w) / Math.max(w, 0.01)) * 2.5;
        // A head between two necks needs its own joint.
        if (Math.max(b.neck, c.neck) < 0.85 * b.r) cost += 2;
      } else if (kids[i].length) cost = far(b.at, p.at) / (0.35 * p.r);
      if (cost < least) [least, which] = [cost, i];
    });
    if (which < 0 || (least > 1 && all.length <= JOINTS)) break;
    const gone = all[which];
    const next = all.map((b) =>
      b.parent === which ? { ...b, parent: gone.parent, neck: Math.min(b.neck, gone.neck) } : b,
    );
    // Parents stay in front of their children.
    const order: number[] = [];
    const walk = (i: number) => {
      order.push(i);
      next.forEach((b, k) => k !== which && b.parent === i && walk(k));
    };
    walk(0);
    all = order.map((i) => ({ ...next[i], parent: order.indexOf(next[i].parent) }));
  }
  return all.map(({ at, r, parent, neck }) => ({ at, r, parent, neck }));
}

/**
 * A face goes where the body is thicker than on the way to its next thicker piece, and rather high up. That is a head on a
 * neck. When there is no such place, the thickest piece carries it. Of two that are equally good, the left one faces Mo.
 */
function faceOf(joints: Ball[], [left, right, top]: Figure['box']) {
  const most = joints[0].r;
  // The narrowest place on the way from each joint to a thicker one.
  const throat = (start: number) => {
    let best = 0;
    const seen = new Set([start]);
    const walk = (i: number, neck: number) => {
      if (i !== start && joints[i].r > joints[start].r) return void (best = Math.max(best, neck));
      joints.forEach((b, k) => {
        if (seen.has(k) || (b.parent !== i && joints[i].parent !== k)) return;
        seen.add(k);
        walk(k, Math.min(neck, b.parent === i ? b.neck : joints[i].neck));
      });
    };
    walk(start, 1e3);
    return best;
  };
  let [best, face] = [-1, 0];
  joints.forEach(({ at, r }, i) => {
    if (r < 0.24 * most || r < 0.05 || (i && throat(i) > 0.88 * r)) return;
    const score = Math.sqrt(r / most) * (0.35 + at[1] / top) - (0.1 * at[0]) / (right - left);
    if (score > best) [best, face] = [score, i];
  });
  return face;
}
/** Whether the straight way back to the beginning runs across the line. */
function crossed(line: Dot[]) {
  const [a, b] = [line[line.length - 1], line[0]];
  const side = (p: Dot, q: Dot, r: Dot) =>
    (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0;
  let count = 0;
  for (let i = 3; i < line.length - 3; i++) {
    const [p, q] = [line[i - 1], line[i]];
    if (side(a, b, p) !== side(a, b, q) && side(p, q, a) !== side(p, q, b)) count++;
  }
  return count > 0;
}

/** Reads a line. Nothing comes back when there is nobody in it. */
export function read(raw: Dot[]): Figure | null {
  const line = even(raw);
  const wide = (k: 0 | 1) => {
    const all = line.map((p) => p[k]);
    return Math.max(...all) - Math.min(...all);
  };
  const size = line.length > 2 ? Math.max(wide(0), wide(1)) : 0;
  if (size < 0.12 || length(line) < 0.3) return null;
  // A line that ends far from where it began and cannot get back without crossing itself is a body by itself. So is a line
  // that goes around nothing. Both are as thick as a finger.
  const string = far(line[0], line[line.length - 1]) > 0.3 * size && crossed(line);
  const thick = clamp(0.085 * size, 0.055, 0.1);
  let paper = string
    ? new Field(line, thick, false)
    : new Field(line, Math.min(LINE, 0.1 * size), true);
  const most = (f: Field) => {
    let deep = 0;
    for (let i = 0; i < f.inside.length; i++) deep = Math.max(deep, f.depth(i));
    return deep;
  };
  const empty = !string && most(paper) < 0.075 * Math.min(1, size) + 0.02 * size;
  if (empty) paper = new Field(line, thick, false);
  const least = Math.max(0.028, most(paper) * 0.07);
  const tree = grow(paper, cover(paper, least, 1));

  let [low, area] = [1e9, 0];
  paper.inside.forEach((v, i) => {
    if (!v) return;
    area += paper.cell ** 2;
    low = Math.min(low, paper.at(i)[1]);
  });
  low -= paper.cell / 2;
  // Very small people grow a little when they get up.
  const k = Math.max(1, 0.5 / size);
  const from: Dot = [tree[0].at[0], low];
  const put = ([x, y]: Dot): Dot => [(x - from[0]) * k, (y - from[1]) * k];
  const real = (b: Ball): Ball => ({ ...b, at: put(b.at), r: b.r * k, neck: b.neck * k });
  const balls = grow(paper, cover(paper, least, 0.5)).map(real);
  const joints = simplify(
    tree.map(real),
    tree.map(({ at, r }) => paper.across(at) / r),
  );
  const rows: Figure['rows'] = [];
  for (let j = paper.h - 1; j >= 0; j--) {
    const ends: number[] = [];
    for (let i = 0; i < paper.w; i++) {
      const [was, is] = [i ? paper.inside[j * paper.w + i - 1] : 0, paper.inside[j * paper.w + i]];
      if (was !== is) ends.push(put([paper.low[0] + i * paper.cell, 0])[0]);
    }
    if (ends.length) rows.push({ y: put([0, paper.low[1] + (j + 0.5) * paper.cell])[1], ends });
  }
  const all = rows.flatMap(({ ends }) => ends);
  const box: Figure['box'] = [Math.min(...all), Math.max(...all), rows[0].y];
  return {
    rim: paper.rim().map(put),
    from,
    grown: k,
    string: string || empty,
    balls,
    joints,
    area: area * k * k,
    box,
    face: faceOf(joints, box),
    rows,
    step: paper.cell * k,
  };
}
