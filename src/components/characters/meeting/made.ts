// Small things that more than one of these pages is built from.
import { type V3 } from '../stage/math';
import type { Painter } from '../stage/paint';
import { BARE, frame, type Item, type Solid } from '../stage/wood';

export interface Shape {
  data: number[];
  index: number[];
}
/** A flat sheet between two corners, facing along one of the axes. */
export function sheet([x0, y0]: [number, number], [x1, y1]: [number, number], z: number): Shape {
  return {
    data: [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ].flatMap(([x, y]) => [x, y, z, 0, 0, 1]),
    index: [0, 1, 2, 0, 2, 3],
  };
}
/** Four corners in order, and the way they face. */
export const face = (corners: V3[], n: V3): Shape => ({
  data: corners.flatMap((p) => [...p, ...n]),
  index: [0, 1, 2, 0, 2, 3],
});
export const join = (...shapes: Shape[]): Shape => {
  const out: Shape = { data: [], index: [] };
  for (const { data, index } of shapes) {
    const n = out.data.length / 6;
    out.data.push(...data);
    out.index.push(...index.map((i) => i + n));
  }
  return out;
};
export const ONE = frame([0, 0, 0], 1);

const MOST = 90;
/** What comes off a saw. */
export class Dust {
  private chips: { p: V3; v: V3; turn: number; spin: number; size: number }[] = [];
  private solid: Solid | null = null;
  constructor(private readonly tint: V3 = [0.86, 0.64, 0.38]) {}
  spray([x, y, z]: V3, along: V3 = [1, 1, 0.4]) {
    if (this.chips.length >= MOST) this.chips.shift();
    const some = () => 0.4 + Math.random();
    this.chips.push({
      p: [x, y, z],
      v: [along[0] * some() * 0.8, along[1] * some() * 1.1, along[2] * some() * 0.7],
      turn: Math.random() * 6,
      spin: (Math.random() - 0.5) * 30,
      size: 0.007 + Math.random() * 0.009,
    });
  }
  /** `floor` is where they come to rest. */
  step(seconds: number, floor: number) {
    for (const c of this.chips) {
      c.v[1] -= 5.2 * seconds;
      for (let k = 0; k < 3; k++) c.p[k] += c.v[k] * seconds;
      c.turn += c.spin * seconds;
      if (c.p[1] < floor) {
        c.p[1] = floor;
        c.v = [c.v[0] * 0.5, 0, c.v[2] * 0.5];
        c.spin *= 0.6;
        c.size -= seconds * 0.006;
      }
    }
    this.chips = this.chips.filter(({ size }) => size > 0.001);
  }
  item(painter: Painter, where: number): Item[] {
    if (!this.chips.length) return [];
    const data = new Float32Array(MOST * 24);
    this.chips.forEach(({ p, turn, size }, i) => {
      const [a, b] = [Math.cos(turn) * size, Math.sin(turn) * size];
      [
        [1, 0.5],
        [-1, 0.5],
        [-1, -0.5],
        [1, -0.5],
      ].forEach(([s, t], k) =>
        data.set(
          [
            p[0] + a * s - b * t,
            p[1] + b * s + a * t,
            p[2] + a * t,
            Math.sin(turn * 1.7) * 0.6,
            0.5,
            0.62,
          ],
          (i * 4 + k) * 6,
        ),
      );
    });
    if (this.solid) painter.recut(this.solid, data);
    else
      this.solid = painter.solid({
        data,
        index: Array.from({ length: MOST }, (_, i) =>
          [0, 1, 2, 0, 2, 3].map((k) => i * 4 + k),
        ).flat(),
      });
    return [{ solid: this.solid, at: ONE, made: BARE, tint: this.tint, gloss: 0.8, where }];
  }
}
