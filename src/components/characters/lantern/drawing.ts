// The same insides as a drawing: every edge that can be seen from one side, and none that is hidden behind something else.
// `draw.ts` runs this and keeps the result in `drawing.json`.
import { sculptBori } from '../stage/bori';
import { add, along, cross, dot, long, mix, mul, sub, unit, type V3 } from '../stage/math';
import { NECK_LONG, sculptMo } from '../stage/mo';
import { tube } from '../table/shapes';
import { INSIDES, MM, type Moves, type Name } from './insides';
import { FREE, part, through } from './skeleton';

export type Point = [number, number];
export interface Figure {
  /** Left, top, width and height, in millimetres with y down. */
  box: [number, number, number, number];
  skin: string;
  ink: string;
  /** Wires and springs. */
  fine: string;
  /** Eyes and a nose. */
  dots: { at: Point; r: Point }[];
  /** Where the weight can be, from the inside outwards, and the joint it all turns on. */
  track: Point[];
  pivot: Point;
}
/** One cell of the depth picture, in millimetres. */
const CELL = 0.5;

/** Mo from the side and Bori from the front, both at the same scale. The third number is how close something is. */
const VIEW: Record<Name, { box: Figure['box']; see: (p: V3) => V3 }> = {
  mo: { box: [-140, -108, 540, 283], see: ([x, y, z]) => [z / MM, -y / MM, -x / MM] },
  bori: { box: [-88, -262, 184, 283], see: ([x, y, z]) => [x / MM, -y / MM, z / MM] },
};
const MOVES: Moves = { cam: 0.7, jaw: 0.05, pull: 0 };

interface Shape {
  at: V3[];
  index: number[];
}
function shapes(name: Name): Shape[] {
  const { see } = VIEW[name];
  const { parts, links } = INSIDES[name];
  const out: Shape[] = parts.map(({ mesh, at, x, y, z, move }) => {
    const { turn = 0, lift = 0 } = move?.(MOVES) ?? {};
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const u = add(mul(x, c), mul(y, s)),
      v = add(mul(x, -s), mul(y, c)),
      o = along(at, y, lift * MM);
    return place(mesh, o, u, v, z);
  });
  function place(
    { data, index }: { data: number[]; index: number[] },
    o: V3,
    x: V3,
    y: V3,
    z: V3,
  ): Shape {
    const at: V3[] = [];
    for (let i = 0; i < data.length; i += 6)
      at.push(
        see(along(along(along(o, x, data[i] * MM), y, data[i + 1] * MM), z, data[i + 2] * MM)),
      );
    return { at, index };
  }
  for (const link of links) {
    if (link.wound) continue; // springs are drawn as one line
    const [a, b] = [link.from[1], link.to[1]];
    const y = unit(sub(b, a)),
      look = link.face ?? ([0, 0.1, 1] as V3),
      z = unit(along(look, y, -dot(look, y)));
    out.push(
      place(
        link.mesh,
        a,
        cross(y, z),
        mul(y, link.stretch ? long(sub(b, a)) / (link.long * MM) : 1),
        z,
      ),
    );
  }
  out.push(
    place(
      tube(track(name), 1.5 * MM, 10),
      [0, 0, 0],
      [1 / MM, 0, 0],
      [0, 1 / MM, 0],
      [0, 0, 1 / MM],
    ),
  );
  return out;
}
const track = (name: Name) =>
  through(
    INSIDES[name].rail.through.map(([, p]) => p),
    6,
  );

/** What is closest at every spot of the picture. */
class Depth {
  readonly w: number;
  readonly h: number;
  readonly near: Float32Array;
  constructor(readonly box: Figure['box']) {
    [this.w, this.h] = [Math.ceil(box[2] / CELL), Math.ceil(box[3] / CELL)];
    this.near = new Float32Array(this.w * this.h).fill(-1e6);
  }
  private spot(p: V3): V3 {
    return [(p[0] - this.box[0]) / CELL, (p[1] - this.box[1]) / CELL, p[2]];
  }
  fill({ at, index }: Shape) {
    const { w, h, near } = this;
    const all = at.map((p) => this.spot(p));
    for (let i = 0; i < index.length; i += 3) {
      const [a, b, c] = [all[index[i]], all[index[i + 1]], all[index[i + 2]]];
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(area) < 1e-9) continue;
      const [x0, x1] = [
        Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))),
        Math.min(w - 1, Math.ceil(Math.max(a[0], b[0], c[0]))),
      ];
      const [y0, y1] = [
        Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))),
        Math.min(h - 1, Math.ceil(Math.max(a[1], b[1], c[1]))),
      ];
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const u = ((b[0] - x) * (c[1] - y) - (b[1] - y) * (c[0] - x)) / area,
            v = ((c[0] - x) * (a[1] - y) - (c[1] - y) * (a[0] - x)) / area,
            t = 1 - u - v;
          if (u < -1e-6 || v < -1e-6 || t < -1e-6) continue;
          const d = u * a[2] + v * b[2] + t * c[2];
          if (d > near[y * w + x]) near[y * w + x] = d;
        }
    }
  }
  /** Whether nothing stands in front of this place. */
  sees(p: V3) {
    const [x, y, d] = this.spot(p);
    const [i, j] = [Math.round(x), Math.round(y)];
    if (i < 1 || j < 1 || i > this.w - 2 || j > this.h - 2) return false;
    let least = 1e6;
    for (let b = -1; b <= 1; b++)
      for (let a = -1; a <= 1; a++) least = Math.min(least, this.near[(j + b) * this.w + i + a]);
    return d > least - 0.7;
  }
}

/** The edges of a shape where it turns away from us or has a corner. */
function edges({ at, index }: Shape): [V3, V3][] {
  const names = new Map<string, number>();
  const id = at.map((p) => {
    const key = p.map((v) => Math.round(v * 100)).join();
    if (!names.has(key)) names.set(key, names.size);
    return names.get(key)!;
  });
  const places: V3[] = [];
  at.forEach((p, i) => (places[id[i]] = p));
  const sides = new Map<number, V3[]>();
  const N = places.length;
  for (let i = 0; i < index.length; i += 3) {
    const t = [id[index[i]], id[index[i + 1]], id[index[i + 2]]];
    if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue;
    const n = cross(sub(places[t[1]], places[t[0]]), sub(places[t[2]], places[t[0]]));
    const l = long(n);
    if (l < 1e-6) continue;
    for (let k = 0; k < 3; k++) {
      const [a, b] = [t[k], t[(k + 1) % 3]];
      const key = Math.min(a, b) * N + Math.max(a, b);
      const normal = mul(n, 1 / l);
      if (sides.has(key)) sides.get(key)!.push(normal);
      else sides.set(key, [normal]);
    }
  }
  const out: [V3, V3][] = [];
  for (const [key, faces] of sides) {
    const show =
      faces.length === 1 ||
      faces[0][2] > 1e-3 !== faces[1][2] > 1e-3 ||
      dot(faces[0], faces[1]) < 0.6;
    if (show) out.push([places[Math.floor(key / N)], places[key % N]]);
  }
  return out;
}

/** The parts of a line that can be seen. */
function seen(line: V3[], depth: Depth): Point[][] {
  const out: Point[][] = [];
  let run: Point[] = [];
  const push = (p: V3) => {
    if (depth.sees(p)) run.push([p[0], p[1]]);
    else if (run.length) {
      if (run.length > 1) out.push(run);
      run = [];
    }
  };
  line.slice(1).forEach((b, i) => {
    const a = line[i];
    const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.6));
    for (let k = i ? 1 : 0; k <= steps; k++)
      push([0, 1, 2].map((j) => mix(a[j], b[j], k / steps)) as V3);
  });
  if (run.length > 1) out.push(run);
  return out;
}
/** Joins short pieces that touch into long lines. */
function chain(pieces: Point[][]): Point[][] {
  const key = ([x, y]: Point) => `${Math.round(x * 8)},${Math.round(y * 8)}`;
  const seenOnce = new Set<string>();
  const list = pieces.filter((p) => {
    const [a, b] = [key(p[0]), key(p[p.length - 1])];
    const name = a < b ? a + ' ' + b : b + ' ' + a;
    if (a === b || seenOnce.has(name)) return false;
    seenOnce.add(name);
    return true;
  });
  const ends = new Map<string, number[]>();
  list.forEach((p, i) => {
    for (const e of [key(p[0]), key(p[p.length - 1])]) ends.set(e, [...(ends.get(e) ?? []), i]);
  });
  const used = new Set<number>();
  const out: Point[][] = [];
  const grow = (line: Point[]) => {
    for (;;) {
      const tip = line[line.length - 1];
      const next = (ends.get(key(tip)) ?? []).filter((i) => !used.has(i));
      if (!next.length) return;
      // Go on as straight as possible.
      const before = line[Math.max(0, line.length - 3)];
      const way = Math.atan2(tip[1] - before[1], tip[0] - before[0]);
      let [best, off] = [-1, 1.2];
      let turned: Point[] = [];
      for (const i of next) {
        const p = key(list[i][0]) === key(tip) ? list[i] : [...list[i]].reverse();
        const q = p[Math.min(2, p.length - 1)];
        const d = Math.abs(
          Math.atan2(
            Math.sin(Math.atan2(q[1] - tip[1], q[0] - tip[0]) - way),
            Math.cos(Math.atan2(q[1] - tip[1], q[0] - tip[0]) - way),
          ),
        );
        if (d < off) [best, off, turned] = [i, d, p];
      }
      if (best < 0) return;
      used.add(best);
      line.push(...turned.slice(1));
    }
  };
  list.forEach((p, i) => {
    if (used.has(i)) return;
    used.add(i);
    const line = [...p];
    grow(line);
    line.reverse();
    grow(line);
    out.push(line);
  });
  return out;
}
/** Leaves out points that a straight line would not miss. */
function simple(line: Point[], most: number): Point[] {
  if (line.length < 3) return line;
  const [a, b] = [line[0], line[line.length - 1]];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let [far, at] = [0, 0];
  for (let i = 1; i < line.length - 1; i++) {
    const [x, y] = line[i];
    const d =
      l < 1e-6
        ? Math.hypot(x - a[0], y - a[1])
        : Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / l;
    if (d > far) [far, at] = [d, i];
  }
  if (far < most) return [a, b];
  return [...simple(line.slice(0, at + 1), most).slice(0, -1), ...simple(line.slice(at), most)];
}
const short = (v: number) => String(+v.toFixed(1));
function path(lines: Point[][], most: number, least = 1.2) {
  return lines
    .filter(
      (line) =>
        line.reduce(
          (s, p, i) => s + (i ? Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0),
          0,
        ) > least,
    )
    .map((line) => {
      let [x, y] = [0, 0];
      return simple(line, most)
        .map((p, i) => {
          const [u, v] = [+p[0].toFixed(1), +p[1].toFixed(1)];
          const d = i ? `${short(u - x)} ${short(v - y)}` : `M${short(u)} ${short(v)}l`;
          [x, y] = [u, v];
          return i > 1 && !d.startsWith('-') ? ' ' + d : d;
        })
        .join('');
    })
    .join('');
}

/** The outline of the soft body around it all. */
function skin(name: Name): Point[][] {
  const { box, see } = VIEW[name];
  const { mesh } = name === 'mo' ? sculptMo(8) : sculptBori(8);
  const at: V3[] = [];
  for (let i = 0; i < mesh.at.length; i += 3)
    at.push(see([mesh.at[i], mesh.at[i + 1], mesh.at[i + 2]]));
  const wide: Figure['box'] = [box[0] - 10, box[1] - 10, box[2] + 20, box[3] + 20];
  const depth = new Depth(wide);
  depth.fill({ at, index: [...mesh.order] });
  const { w, h, near } = depth;
  const inside = (i: number, j: number) =>
    i > 0 && j > 0 && i < w && j < h && near[j * w + i] > -1e5;
  // Walks around the filled spots.
  const next = new Map<string, Point>();
  for (let j = 0; j <= h; j++)
    for (let i = 0; i <= w; i++) {
      if (!inside(i, j)) continue;
      const step = (a: Point, b: Point) => next.set(a.join(), b);
      if (!inside(i, j - 1)) step([i, j], [i + 1, j]);
      if (!inside(i + 1, j)) step([i + 1, j], [i + 1, j + 1]);
      if (!inside(i, j + 1)) step([i + 1, j + 1], [i, j + 1]);
      if (!inside(i - 1, j)) step([i, j + 1], [i, j]);
    }
  const loops: Point[][] = [];
  while (next.size) {
    let [here] = next.keys();
    const loop: Point[] = [];
    for (let to = next.get(here); to; to = next.get(here)) {
      next.delete(here);
      loop.push(to);
      here = to.join();
    }
    if (loop.length > 200) loops.push(loop);
  }
  return loops.map((loop) => {
    const n = loop.length;
    const soft = loop.map((_, i): Point => {
      let [x, y, all] = [0, 0, 0];
      for (let k = -9; k <= 9; k++) {
        const e = Math.exp((-k * k) / 28);
        const p = loop[(i + k + n) % n];
        [x, y, all] = [x + p[0] * e, y + p[1] * e, all + e];
      }
      return [(x / all) * CELL + wide[0], (y / all) * CELL + wide[1]];
    });
    return [...soft, soft[0]];
  });
}

export function figure(name: Name): Figure {
  const { box, see } = VIEW[name];
  const all = shapes(name);
  const depth = new Depth(box);
  for (const shape of all) depth.fill(shape);
  const { links, lines } = INSIDES[name];
  const thin: V3[][] = lines.map(({ through: places }) =>
    through(
      places.map(([, p]) => p),
      6,
    ).map(see),
  );
  for (const { from, to, wound } of links) {
    if (!wound) continue;
    // A spring, as one line that winds around its axis.
    const [r, turns] = wound;
    const [a, b] = [from[1], to[1]];
    const y = unit(sub(b, a)),
      x = unit(cross(y, [0.2, 0.1, 1])),
      z = cross(x, y);
    thin.push(
      Array.from({ length: turns * 12 + 1 }, (_, i) => {
        const t = i / (turns * 12),
          c = (i / 12) * Math.PI * 2;
        return see(
          along(along(along(a, sub(b, a), t), x, Math.cos(c) * r * MM), z, Math.sin(c) * r * MM),
        );
      }),
    );
  }
  const eyes: [V3, Point][] =
    name === 'mo'
      ? [
          [
            [-0.215, 0.075, NECK_LONG + 0.47],
            [0.032, 0.052],
          ],
          [
            [0, 0.028, NECK_LONG + 0.81],
            [0.062, 0.07],
          ],
        ]
      : [
          [
            [-0.142, 0.815, 0.276],
            [0.027, 0.039],
          ],
          [
            [0.142, 0.815, 0.276],
            [0.027, 0.039],
          ],
          [
            [0, 0.778, 0.345],
            [0.026, 0.0175],
          ],
        ];
  const way = track(name);
  const [px, py] = see(INSIDES[name].rail.pivot);
  return {
    box,
    skin: path(skin(name), 0.25),
    ink: path(chain(all.flatMap((shape) => edges(shape).flatMap((e) => seen(e, depth)))), 0.16),
    fine: path(
      thin.flatMap((line) => seen(line, depth)),
      0.14,
    ),
    dots: eyes.map(([p, [a, b]]) => {
      const [x, y] = see(p);
      return {
        at: [+x.toFixed(1), +y.toFixed(1)],
        r: [+(a / MM).toFixed(1), +(b / MM).toFixed(1)],
      };
    }),
    track: Array.from({ length: 21 }, (_, i) => {
      const [x, y] = see(part(way, mix(FREE, 1 - FREE, i / 20)).at);
      return [+x.toFixed(1), +y.toFixed(1)];
    }),
    pivot: [+px.toFixed(1), +py.toFixed(1)],
  };
}
