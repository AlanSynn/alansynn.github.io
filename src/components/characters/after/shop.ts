// What things in the clearing are made of. Shapes are in millimetres and the grain of the wood runs along y, so that a
// log shows its rings at both ends. A pose says where something is, in the units of the clearing.
import { REST, add, cross, long, spin, sub, then, unit, type Quat, type V3 } from '../stage/math';
import type { Painter } from '../stage/paint';
import { BARE, STAINED, frame, linear, type Item, type Solid } from '../stage/wood';

/** A millimetre in the clearing. */
export const U = 0.005;
export interface Shape {
  data: number[];
  index: number[];
}
export interface Pose {
  at: V3;
  turn: Quat;
}
export const pose = (at: V3, turn: Quat = REST): Pose => ({ at, turn });
/** Something that is fixed to something else: `at` in units, seen from there. */
export const within = (a: Pose, at: V3, turn: Quat = REST): Pose => ({
  at: add(a.at, spin(a.turn, at)),
  turn: then(a.turn, turn),
});
/** For the painter. `stretch` makes a shape longer or thicker along its own axes. */
export const matrix = ({ at, turn }: Pose, stretch: V3 = [1, 1, 1], size = U) => {
  const m = frame(at, size, spin(turn, [1, 0, 0]), spin(turn, [0, 1, 0]), spin(turn, [0, 0, 1]));
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) m[c * 4 + r] *= stretch[c];
  return m;
};

/** A surface: two numbers between 0 and 1 become a place on it. */
export function skin(at: (u: number, v: number) => V3, across: number, along: number): Shape {
  const data: number[] = [],
    index: number[] = [];
  const e = 1e-3;
  for (let j = 0; j <= along; j++)
    for (let i = 0; i <= across; i++) {
      const [u, v] = [i / across, j / along];
      // A pole has no direction of its own, so it takes the one next to it.
      const w = Math.min(1 - 2 * e, Math.max(2 * e, v));
      const n = cross(sub(at(u + e, w), at(u - e, w)), sub(at(u, w + e), at(u, w - e)));
      data.push(...at(u, v), ...(long(n) > 1e-12 ? unit(n) : [0, 1, 0]));
      if (i < across && j < along) {
        const k = j * (across + 1) + i;
        index.push(k, k + 1, k + across + 1, k + 1, k + across + 2, k + across + 1);
      }
    }
  return { data, index };
}
export const both = (...shapes: Shape[]): Shape => {
  const out: Shape = { data: [], index: [] };
  for (const { data, index } of shapes) {
    const n = out.data.length / 6;
    for (const v of data) out.data.push(v);
    for (const i of index) out.index.push(i + n);
  }
  return out;
};
/** A shape somewhere else, turned. */
export const moved = ({ data, index }: Shape, at: V3, turn: Quat = REST): Shape => {
  const out = data.slice();
  for (let i = 0; i < out.length; i += 6) {
    const p = add(at, spin(turn, [data[i], data[i + 1], data[i + 2]]));
    const n = spin(turn, [data[i + 3], data[i + 4], data[i + 5]]);
    out.splice(i, 6, ...p, ...n);
  }
  return { data: out, index };
};

/** Turned on a lathe: how thick it is at each height. Corners stay sharp where a height comes twice. */
export function turned(line: [number, number][], sides = 28): Shape {
  const data: number[] = [],
    index: number[] = [];
  line.slice(1).forEach(([r1, y1], i) => {
    const [r0, y0] = line[i];
    const l = Math.hypot(r1 - r0, y1 - y0) || 1;
    const [nr, ny] = [(y1 - y0) / l, (r0 - r1) / l];
    const start = data.length / 6;
    for (let k = 0; k <= sides; k++) {
      const a = (k / sides) * Math.PI * 2;
      const [c, s] = [Math.cos(a), Math.sin(a)];
      data.push(r0 * c, y0, r0 * s, nr * c, ny, nr * s, r1 * c, y1, r1 * s, nr * c, ny, nr * s);
      if (k < sides) {
        const p = start + k * 2;
        index.push(p, p + 1, p + 2, p + 2, p + 1, p + 3);
      }
    }
  });
  return { data, index };
}
/** A round bar along y with its edges eased. */
export const bar = (r: number, from: number, to: number, ease = 1, sides = 24) =>
  turned(
    [
      [0, from],
      [r - ease, from],
      [r, from + ease],
      [r, to - ease],
      [r - ease, to],
      [0, to],
    ],
    sides,
  );

/** The bark of a log along y, uneven like bark is, and its two sawn ends. */
export function log(r: number, high: number, seed = 1) {
  const rough = (a: number, y: number) =>
    1 +
    0.05 * Math.sin(a * 2 + seed) +
    0.03 * Math.sin(a * 5 + seed * 3 + y * 0.012) +
    0.022 * Math.sin(a * 17 + 2 * Math.sin(y * 0.05 + seed)) +
    0.016 * Math.sin(a * 31 + 3 * Math.sin(y * 0.03 + a * 3));
  const at = (u: number, v: number): V3 => {
    const a = u * Math.PI * 2;
    const k = r * rough(a, v * high);
    return [k * Math.cos(a), v * high, k * Math.sin(a)];
  };
  const end = (y: number) =>
    skin(
      (u, v) => {
        const [x, , z] = at(u, y / high);
        return [x * v * 0.985, y, z * v * 0.985];
      },
      64,
      2,
    );
  return { bark: skin(at, 128, 24), ends: both(end(0), end(high)) };
}

export const BARK: V3 = linear('#5b4331'),
  SAWN: V3 = linear('#d8b27c');

/** Everything that has been made once and can stand in several places. */
export class Shop {
  private readonly goods = new Map<string, Omit<Item, 'at'>>();
  constructor(readonly brush: Painter) {}
  add(name: string, shape: Shape, made: number, tint: V3, gloss = 0.55) {
    this.goods.set(name, { solid: this.brush.solid(shape), made, tint, gloss });
    return this;
  }
  /** Bark and sawn ends under one name. */
  log(name: string, r: number, high: number, seed = 1) {
    const { bark, ends } = log(r, high, seed);
    this.add(name, bark, STAINED, BARK, 0.92);
    return this.add(name + ' ends', ends, BARE, SAWN, 0.8);
  }
  solid(name: string): Solid {
    return this.goods.get(name)!.solid;
  }
  put(name: string, at: Pose | Float32Array, stretch?: V3, other?: Partial<Item>): Item {
    const place = at instanceof Float32Array ? at : matrix(at, stretch);
    return { ...this.goods.get(name)!, at: place, ...other };
  }
  putLog(name: string, at: Pose): Item[] {
    return [this.put(name, at), this.put(name + ' ends', at)];
  }
}
