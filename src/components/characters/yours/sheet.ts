// A large sheet of drawing paper that stands in the grass, the line and the wax on it, and the crayons in front.
import type { View } from '../stage/camera';
import {
  Spring,
  Spring3,
  add,
  along,
  clamp,
  cross,
  dot,
  mix,
  mul,
  spin,
  sub,
  then,
  turn,
  unit,
  type Quat,
  type V3,
} from '../stage/math';
import type { Painter } from '../stage/paint';
import { INK, SHEET, frame, linear, type Item, type Solid } from '../stage/wood';
import type { Dye } from './plush';
import { even, type Dot, type Figure } from './shape';

export const PAPER = { wide: 2.3, high: 2.1 };
/** Where a line can go: from the left, from below, to the right, to the top. */
export const FIELD: [number, number, number, number] = [-1.06, 0.3, 1.06, 2.02];
const DOTS = 1400,
  SPANS = 900,
  BANDS = 9;

export interface Crayon {
  name: string;
  wax: string;
  dye: Dye;
}
export const CRAYONS: Crayon[] = [
  { name: 'raspberry', wax: '#d6305f', dye: ['#b32049', '#ff7a9e'] },
  { name: 'sun', wax: '#f0a30f', dye: ['#dc8a0c', '#ffe170'] },
  { name: 'sky', wax: '#2a6fd4', dye: ['#1a55ae', '#74b4ff'] },
  { name: 'mint', wax: '#17917b', dye: ['#0f7a69', '#6fe0c6'] },
  { name: 'cocoa', wax: '#8a4726', dye: ['#6a3415', '#d08d5c'] },
];

export class Sheet {
  x = 1.75;
  z = -0.62;
  /** How far it leans back. It gives way when somebody jumps off it. */
  readonly lean = new Spring(0.05, 9, 0.22);
  private readonly paper: Solid;
  private readonly ink: Solid;
  private readonly wax: Solid;
  /** What has been drawn, and how much of the wax is there. */
  line: Dot[] = [];
  faded = 1;
  coloured = 0;
  private tint: V3 = [0, 0, 0];
  private box: [number, number, number, number] = [0, 0, 1, 1];

  constructor(private readonly brush: Painter) {
    const { wide, high } = PAPER;
    const [across, up] = [36, 2];
    const data: number[] = [];
    const index: number[] = [];
    for (let j = 0; j <= up; j++)
      for (let i = 0; i <= across; i++) {
        const x = (i / across - 0.5) * wide;
        // Both sides curl back a little. That is how it stands.
        const k = Math.max(0, Math.abs(x) - 0.42 * wide) / (0.08 * wide);
        const slope = -Math.sign(x) * k * 0.9;
        const n = unit([-slope, 0, 1]);
        data.push(x, (j / up) * high, -0.075 * k * k, ...n, x, (j / up) * high, 0, 0);
        if (i < across && j < up) {
          const a = j * (across + 1) + i;
          index.push(a, a + 1, a + across + 2, a, a + across + 2, a + across + 1);
        }
      }
    this.paper = brush.strip(new Float32Array(data), index);
    this.ink = brush.strip(
      new Float32Array(DOTS * 20),
      Array.from({ length: DOTS - 1 }, (_, i) => [0, 1, 3, 0, 3, 2].map((k) => i * 2 + k)).flat(),
    );
    this.wax = brush.strip(
      new Float32Array(SPANS * 40),
      Array.from({ length: SPANS }, (_, i) => [0, 1, 2, 0, 2, 3].map((k) => i * 4 + k)).flat(),
    );
  }

  get turn(): Quat {
    return then(turn([0, 1, 0], -0.05), turn([1, 0, 0], -this.lean.at));
  }
  /** From the paper to the world. */
  place([x, y]: Dot, lift = 0): V3 {
    return add([this.x, 0, this.z], spin(this.turn, [x, y, lift]));
  }
  /** The place on the paper behind a place in the picture. */
  under(view: View, x: number, y: number): Dot {
    const from: V3 = [this.x, 0, this.z];
    const q = this.turn;
    const front = spin(q, [0, 0, 1]);
    const ray = sub(view.reach(x, y, from), view.eye);
    const at = along(view.eye, ray, dot(sub(from, view.eye), front) / dot(ray, front));
    const off = sub(at, from);
    return [dot(off, spin(q, [1, 0, 0])), dot(off, spin(q, [0, 1, 0]))];
  }

  /** Draws a line, up to a part of its length. */
  draw(raw: Dot[], tint: string, part = 1, closed = false) {
    this.line = raw;
    this.tint = mul(linear(tint), 0.86);
    const line = raw.length > 1 ? even(closed ? [...raw, raw[0]] : raw) : raw;
    const used = Math.max(0, Math.min(DOTS, Math.ceil(line.length * part)));
    const data = new Float32Array(DOTS * 20);
    for (let i = 0; i < used; i++) {
      const [a, b] = [line[Math.max(0, i - 1)], line[Math.min(used - 1, i + 1)]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const s = i * 0.014;
      const ends = Math.min(1, 0.35 + i * 0.22, 0.35 + (used - 1 - i) * 0.22);
      const w = 0.0125 * ends * (0.9 + 0.2 * Math.sin(s * 23) * Math.sin(s * 7.3));
      const [u, v] = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w];
      for (const side of [-1, 1])
        data.set(
          [line[i][0] + u * side, line[i][1] + v * side, 0.004, 0, 0, 1, s, side, 1, 0],
          (i * 2 + (side > 0 ? 1 : 0)) * 10,
        );
    }
    // What is left over lies in one point.
    for (let i = used * 2; used && i < DOTS * 2; i++)
      data.copyWithin(i * 10, (used * 2 - 1) * 10, used * 20);
    this.brush.recut(this.ink, data);
  }
  get end() {
    return this.line[this.line.length - 1];
  }
  /** Lays wax on everything inside the line, band after band, the way a hand scribbles. */
  colour({ rows, from, grown, box }: Figure, tint: string) {
    const out = ([x, y]: Dot): Dot => [from[0] + x / grown, from[1] + y / grown];
    const [left, low] = out([box[0], 0]),
      [right, top] = out([box[1], box[2]]);
    this.box = [left, low, right, top];
    this.tint = mul(linear(tint), 0.86);
    const step = (rows[0].y - rows[rows.length - 1].y) / Math.max(1, rows.length - 1) / grown;
    const data = new Float32Array(SPANS * 40);
    let n = 0;
    for (const { y, ends } of rows) {
      const high = from[1] + y / grown;
      for (let k = 0; k + 1 < ends.length && n < SPANS; k += 2, n++) {
        const [a, b] = [from[0] + ends[k] / grown, from[0] + ends[k + 1] / grown];
        [
          [a, high - step * 0.55],
          [b, high - step * 0.55],
          [b, high + step * 0.55],
          [a, high + step * 0.55],
        ].forEach(([u, v], i) =>
          data.set([u, v, 0.002, 0, 0, 1, u, v, 2, this.when(u, high)], (n * 4 + i) * 10),
        );
      }
    }
    this.brush.recut(this.wax, data);
  }
  /** When the crayon comes by, from 0 to 1. */
  private when(x: number, y: number) {
    const [left, low, right, top] = this.box;
    const v = clamp((top - y) / (top - low), 0, 0.999) * BANDS;
    const band = Math.floor(v);
    const u = clamp((x - left) / (right - left), 0, 1);
    return (band + (band % 2 ? 1 - u : u)) / BANDS;
  }
  /** Where the crayon is while it colours. */
  get scribble(): Dot {
    const [left, low, right, top] = this.box;
    const v = clamp(this.coloured, 0, 0.999) * BANDS;
    const band = Math.floor(v);
    const u = band % 2 ? 1 - (v - band) : v - band;
    return [
      mix(left, right, 0.1 + 0.8 * u),
      mix(top, low, (band + 0.5 + 0.35 * Math.sin(v * 9)) / BANDS),
    ];
  }

  get items(): Item[] {
    const q = this.turn;
    const at = frame(
      [this.x, 0, this.z],
      1,
      spin(q, [1, 0, 0]),
      spin(q, [0, 1, 0]),
      spin(q, [0, 0, 1]),
    );
    const all: Item[] = [
      { solid: this.paper, at, made: SHEET, tint: [1, 1, 1], gloss: 1, thin: true },
    ];
    if (this.coloured > 0)
      all.push({
        solid: this.wax,
        at,
        made: SHEET,
        tint: this.tint,
        gloss: this.coloured,
        thin: true,
      });
    if (this.line.length > 1 && this.faded > 0.01)
      all.push({
        solid: this.ink,
        at,
        made: SHEET,
        tint: this.tint,
        gloss: this.faded,
        thin: true,
      });
    return all;
  }
}

/** Turns a row of radii and heights around the upright axis. */
function lathe(profile: [number, number][], count = 28) {
  const data: number[] = [];
  const index: number[] = [];
  profile.forEach(([r, y], j) => {
    const [a, b] = [profile[Math.max(0, j - 1)], profile[Math.min(profile.length - 1, j + 1)]];
    const [dr, dy] = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(dr, dy) || 1;
    for (let i = 0; i <= count; i++) {
      const t = (i / count) * Math.PI * 2;
      data.push(
        r * Math.cos(t),
        y,
        r * Math.sin(t),
        (dy / l) * Math.cos(t),
        -dr / l,
        (dy / l) * Math.sin(t),
      );
      if (j && i < count) {
        const k = j * (count + 1) + i;
        index.push(k - count - 1, k, k + 1, k - count - 1, k + 1, k - count);
      }
    }
  });
  return { data, index };
}
const LONG = 0.62;

/** Five crayons. One of them is in the hand, or stands out a little higher than the others. */
export class Crayons {
  chosen = 0;
  /** The crayon under the pointer. */
  near = -1;
  private readonly wax: Solid;
  private readonly sleeve: Solid;
  private readonly rings: Solid;
  private readonly tips: Spring3[];
  private readonly ways: Spring3[];
  /** Where they stand, from left to right. */
  homes: V3[] = CRAYONS.map(() => [0, 0, 0]);
  /** The tip of the one in the hand, and whether it touches the paper. */
  hand: V3 | null = null;
  exact = false;

  constructor(brush: Painter) {
    const r = 0.052;
    this.wax = brush.solid(
      lathe([
        [0.001, 0],
        [r * 0.94, 0.002],
        [r * 0.94, 0.46],
        [r * 0.86, 0.472],
        [r * 0.74, 0.476],
        [0.017, LONG - 0.012],
        [0.012, LONG - 0.003],
        [0.001, LONG],
      ]),
    );
    this.sleeve = brush.solid(
      lathe([
        [r * 0.94, 0.03],
        [r, 0.032],
        [r, 0.436],
        [r * 0.94, 0.438],
      ]),
    );
    this.rings = brush.solid(
      lathe([
        [r, 0.076],
        [r * 1.012, 0.077],
        [r * 1.012, 0.094],
        [r, 0.095],
        [r * 0.9, 0.096],
        [r * 0.9, 0.375],
        [r, 0.376],
        [r * 1.012, 0.377],
        [r * 1.012, 0.394],
        [r, 0.395],
      ]),
    );
    this.tips = CRAYONS.map(() => new Spring3([0, 0, 0], 17, 0.72));
    this.ways = CRAYONS.map(() => new Spring3([0, 1, 0], 15, 0.7));
  }
  /** Puts them down where they belong, without any flying around. */
  settle() {
    this.homes.forEach((_, i) => {
      this.tips[i].shift(this.goal(i)[0]);
      this.ways[i].shift(this.goal(i)[1]);
    });
  }
  /** Where the tip should be, and which way it points. */
  private goal(i: number): [V3, V3] {
    if (this.hand && i === this.chosen) return [this.hand, unit([-0.44, -0.7, -0.52])];
    const [x, y, z] = this.homes[i];
    const up = 0.4 + (i === this.near ? 0.07 : 0) + (i === this.chosen ? 0.09 : 0);
    const tilt: V3 = [Math.sin(i * 2.4 + 0.6) * 0.11, 1, 0.05 + 0.06 * Math.cos(i * 1.9)];
    return [add([x, y, z], mul(unit(tilt), up)), unit(tilt)];
  }
  step(seconds: number) {
    CRAYONS.forEach((_, i) => {
      const [tip, way] = this.goal(i);
      if (this.hand && i === this.chosen && this.exact) {
        this.tips[i].shift(tip);
        this.tips[i].parts.forEach((p) => (p.speed = 0));
      } else this.tips[i].step(tip, seconds, this.hand && i === this.chosen ? 26 : undefined);
      this.ways[i].step(way, seconds);
    });
  }
  at(i: number) {
    return this.tips[i].at;
  }
  get items(): Item[] {
    return CRAYONS.flatMap(({ wax }, i) => {
      const up = unit(this.ways[i].at);
      const right = unit(cross(up, Math.abs(up[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]));
      const at = frame(along(this.tips[i].at, up, -LONG), 1, right, up, cross(right, up));
      const tint = linear(wax);
      return [
        { solid: this.wax, at, made: INK, tint, gloss: 0.42 },
        { solid: this.sleeve, at, made: INK, tint: mul(tint, 0.62), gloss: 0.8 },
        { solid: this.rings, at, made: INK, tint: [0.02, 0.016, 0.014] as V3, gloss: 0.8 },
      ];
    });
  }
}
