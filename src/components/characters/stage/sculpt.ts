// Soft bodies from a few rounded parts: a surface to stand on, and a root, a direction and a colour for every hair.
import { add, along, clamp, cross, dot, long, mix, mul, sub, unit, type V3 } from './math';

export interface Part {
  /** The bones at the beginning and the end of the part. */
  bones: [number, number];
  /** An egg around `from` with three radii, or a limb that runs to `to` with a radius at each end. */
  from: V3;
  to?: V3;
  size: number[];
  /** Squeezed along this direction to this fraction of its thickness. */
  flat?: [V3, number];
  /** Turns the egg into a box with edges this round. */
  edge?: number;
  /** Takes this part away instead of adding it. */
  cut?: boolean;
  /** How softly it melts into the parts before it. */
  melt: number;
  /** Colour at the roots and at the tips. */
  root: string;
  tip: string;
  /** How long the hair is, and which way it lies. */
  hair: number;
  lie(p: V3): V3;
}
export interface Mesh {
  at: Float32Array;
  normal: Float32Array;
  /** Colour, and how open to the sky this spot is. */
  tint: Uint8Array;
  bones: Uint8Array;
  weights: Uint8Array;
  order: Uint16Array;
}
export interface Hair {
  count: number;
  /** One record of STRIDE bytes for each hair, in random order, so that any first part of them covers everything. */
  data: ArrayBuffer;
}
export const STRIDE = 44;

const rgb = (hex: string): V3 => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as V3;

/** A repeatable sequence of numbers between 0 and 1. */
export const dice = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export class Sculpture {
  private readonly each: Float32Array;
  private readonly colours: [V3, V3][];

  constructor(readonly parts: Part[]) {
    this.each = new Float32Array(parts.length);
    this.colours = parts.map(({ root, tip }) => [rgb(root), rgb(tip)]);
  }

  private one({ from, to, size, flat, edge }: Part, p: V3) {
    let q = sub(p, from);
    let thin = 1;
    if (flat) {
      const [way, amount] = flat;
      q = along(q, way, dot(q, way) * (1 / amount - 1));
      thin = (1 + amount) / 2;
    }
    if (edge !== undefined) {
      const o = q.map((x, k) => Math.abs(x) - size[k] + edge) as V3;
      return Math.hypot(...o.map((x) => Math.max(x, 0))) + Math.min(0, Math.max(...o)) - edge;
    }
    if (!to) {
      const [a, b, c] = size;
      const k = Math.hypot(q[0] / a, q[1] / b, q[2] / c);
      const g = Math.hypot(q[0] / (a * a), q[1] / (b * b), q[2] / (c * c));
      return (g ? (k * (k - 1)) / g : -Math.min(a, b, c)) * thin;
    }
    // A limb is a row of balls whose radius changes evenly.
    const way = sub(to, from);
    const h = clamp(dot(q, way) / dot(way, way), 0, 1);
    return (long(along(q, way, -h)) - mix(size[0], size[1], h)) * thin;
  }

  /** How far a point is from the surface; below zero inside. */
  distance(p: V3) {
    let d = 1e3;
    this.parts.forEach((part, i) => {
      const e = this.one(part, p);
      const { melt } = part;
      if (part.cut) {
        this.each[i] = 1e3;
        const h = clamp(0.5 - (0.5 * (d + e)) / melt, 0, 1);
        d = mix(d, -e, h) + melt * h * (1 - h);
        return;
      }
      this.each[i] = e;
      const h = clamp(0.5 + (0.5 * (d - e)) / melt, 0, 1);
      d = mix(d, e, h) - melt * h * (1 - h);
    });
    return d;
  }
  normal(p: V3): V3 {
    const e = 0.004;
    return unit([
      this.distance([p[0] + e, p[1], p[2]]) - this.distance([p[0] - e, p[1], p[2]]),
      this.distance([p[0], p[1] + e, p[2]]) - this.distance([p[0], p[1] - e, p[2]]),
      this.distance([p[0], p[1], p[2] + e]) - this.distance([p[0], p[1], p[2] - e]),
    ]);
  }

  /** Everything a spot on the surface takes from the parts around it. */
  spot(p: V3) {
    this.distance(p);
    const near = Math.min(...this.each);
    const bones = new Map<number, number>();
    const [root, tip]: [V3, V3] = [
      [0, 0, 0],
      [0, 0, 0],
    ];
    let lie: V3 = [0, 0, 0];
    let [hair, total, sharp] = [0, 0, 0];
    this.parts.forEach((part, i) => {
      const away = this.each[i] - near;
      const w = Math.exp(-away / (part.melt * 0.42));
      if (w < 0.002) return;
      // Colours change over a shorter distance than the way the body bends.
      const c = Math.exp(-away / (part.melt * 0.16));
      let h = 0;
      if (part.to) {
        const way = sub(part.to, part.from);
        h = clamp(dot(sub(p, part.from), way) / dot(way, way), 0, 1);
      }
      bones.set(part.bones[0], (bones.get(part.bones[0]) ?? 0) + w * (1 - h));
      bones.set(part.bones[1], (bones.get(part.bones[1]) ?? 0) + w * h);
      const [a, b] = this.colours[i];
      for (let k = 0; k < 3; k++) {
        root[k] += a[k] * c;
        tip[k] += b[k] * c;
      }
      hair += part.hair * c;
      lie = along(lie, unit(part.lie(p)), c);
      total += w;
      sharp += c;
    });
    const four = [...bones].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const sum = four.reduce((a, [, w]) => a + w, 0);
    while (four.length < 4) four.push([0, 0]);
    return {
      bones: four.map(([bone]) => bone),
      weights: four.map(([, w]) => Math.round((w / sum) * 255)),
      root: mul(root, 1 / sharp),
      tip: mul(tip, 1 / sharp),
      hair: hair / sharp,
      lie,
    };
  }

  /** How open a spot is to the light around it, from 0 to 1. */
  private open(p: V3, n: V3) {
    let shut = 0;
    for (const [d, k] of [
      [0.05, 0.34],
      [0.12, 0.3],
      [0.24, 0.26],
      [0.42, 0.2],
    ])
      shut += clamp((d - this.distance(along(p, n, d))) / d, 0, 1) * k;
    return clamp(1 - shut, 0.08, 1);
  }

  /** Surface nets: one vertex in every cell that the surface passes through. */
  mesh(low: V3, high: V3, cell: number): Mesh {
    const n = [0, 1, 2].map((k) => Math.ceil((high[k] - low[k]) / cell) + 1);
    const [nx, ny, nz] = n;
    const value = new Float32Array(nx * ny * nz);
    const id = (x: number, y: number, z: number) => x + nx * (y + ny * z);
    const at = (x: number, y: number, z: number): V3 => [
      low[0] + x * cell,
      low[1] + y * cell,
      low[2] + z * cell,
    ];
    for (let z = 0; z < nz; z++)
      for (let y = 0; y < ny; y++)
        for (let x = 0; x < nx; x++) value[id(x, y, z)] = this.distance(at(x, y, z));
    const index = new Int32Array(nx * ny * nz).fill(-1);
    const points: V3[] = [];
    for (let z = 0; z < nz - 1; z++)
      for (let y = 0; y < ny - 1; y++)
        for (let x = 0; x < nx - 1; x++) {
          let [inside, cuts] = [0, 0];
          let sum: V3 = [0, 0, 0];
          const corner = (k: number) => value[id(x + (k & 1), y + ((k >> 1) & 1), z + (k >> 2))];
          for (let k = 0; k < 8; k++) if (corner(k) < 0) inside++;
          if (!inside || inside === 8) continue;
          for (let k = 0; k < 8; k++)
            for (const bit of [1, 2, 4]) {
              if (k & bit) continue;
              const [a, b] = [corner(k), corner(k | bit)];
              if (a < 0 === b < 0) continue;
              const t = a / (a - b);
              sum = add(sum, [
                (k & 1) + (bit === 1 ? t : 0),
                ((k >> 1) & 1) + (bit === 2 ? t : 0),
                (k >> 2) + (bit === 4 ? t : 0),
              ]);
              cuts++;
            }
          let p = add(at(x, y, z), mul(sum, cell / cuts));
          p = along(p, this.normal(p), -this.distance(p));
          index[id(x, y, z)] = points.length;
          points.push(p);
        }
    const order: number[] = [];
    const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
      if (Math.min(a, b, c, d) < 0) return;
      if (flip) order.push(a, c, b, a, d, c);
      else order.push(a, b, c, a, c, d);
    };
    for (let z = 1; z < nz - 1; z++)
      for (let y = 1; y < ny - 1; y++)
        for (let x = 1; x < nx - 1; x++) {
          const v = value[id(x, y, z)] < 0;
          if (v !== value[id(x + 1, y, z)] < 0)
            quad(
              index[id(x, y - 1, z - 1)],
              index[id(x, y, z - 1)],
              index[id(x, y, z)],
              index[id(x, y - 1, z)],
              !v,
            );
          if (v !== value[id(x, y + 1, z)] < 0)
            quad(
              index[id(x - 1, y, z - 1)],
              index[id(x - 1, y, z)],
              index[id(x, y, z)],
              index[id(x, y, z - 1)],
              !v,
            );
          if (v !== value[id(x, y, z + 1)] < 0)
            quad(
              index[id(x - 1, y - 1, z)],
              index[id(x, y - 1, z)],
              index[id(x, y, z)],
              index[id(x - 1, y, z)],
              !v,
            );
        }
    const count = points.length;
    const out: Mesh = {
      at: new Float32Array(count * 3),
      normal: new Float32Array(count * 3),
      tint: new Uint8Array(count * 4),
      bones: new Uint8Array(count * 4),
      weights: new Uint8Array(count * 4),
      order: new Uint16Array(order),
    };
    points.forEach((p, i) => {
      const normal = this.normal(p);
      const { bones, weights, root, tip } = this.spot(p);
      out.at.set(p, i * 3);
      out.normal.set(normal, i * 3);
      out.tint.set([...root.map((c, k) => mix(c, tip[k], 0.4)), this.open(p, normal) * 255], i * 4);
      out.bones.set(bones, i * 4);
      out.weights.set(weights, i * 4);
    });
    return out;
  }

  /**
   * Plants hairs evenly over a mesh. Hairs that share a `lock` lean towards each other and hang together.
   * `comb` says how wide a hair is there (from 0 to 1), how densely it grows and how much of its length is left.
   */
  grow(
    mesh: Mesh,
    count: number,
    lock: number,
    seed: number,
    comb: (p: V3) => [number, number, number],
  ): Hair {
    const roll = dice(seed);
    const { at, normal, order, tint } = mesh;
    const point = (i: number, from: Float32Array): V3 => [
      from[i * 3],
      from[i * 3 + 1],
      from[i * 3 + 2],
    ];
    const areas = new Float32Array(order.length / 3);
    let total = 0;
    for (let t = 0; t < areas.length; t++) {
      const [a, b, c] = [0, 1, 2].map((k) => point(order[t * 3 + k], at));
      const [u, v] = [sub(b, a), sub(c, a)];
      const middle = mul(add(add(a, b), c), 1 / 3);
      // Finer hair needs more of it.
      const { hair } = this.spot(middle);
      areas[t] = (long(cross(u, v)) * comb(middle)[1]) / Math.sqrt(Math.max(0.012, hair));
      total += areas[t];
    }
    const roots: { p: V3; n: V3; open: number }[] = [];
    let owed = 0;
    areas.forEach((area, t) => {
      owed += (area / total) * count;
      for (; owed >= 1; owed--) {
        let [u, v] = [roll(), roll()];
        if (u + v > 1) [u, v] = [1 - u, 1 - v];
        const w = [1 - u - v, u, v];
        let [p, n]: [V3, V3] = [
          [0, 0, 0],
          [0, 0, 0],
        ];
        let open = 0;
        for (let k = 0; k < 3; k++) {
          const i = order[t * 3 + k];
          p = along(p, point(i, at), w[k]);
          n = along(n, point(i, normal), w[k]);
          open += (tint[i * 4 + 3] / 255) * w[k];
        }
        if (comb(p)[1]) roots.push({ p, n: unit(n), open });
      }
    });
    for (let i = roots.length - 1; i > 0; i--) {
      const j = Math.floor(roll() * (i + 1));
      [roots[i], roots[j]] = [roots[j], roots[i]];
    }
    const data = new ArrayBuffer(roots.length * STRIDE);
    const [floats, signed, bytes] = [
      new Float32Array(data),
      new Int8Array(data),
      new Uint8Array(data),
    ];
    const mark = (x: number, y: number, z: number) => {
      const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
      return s - Math.floor(s);
    };
    roots.forEach(({ p, n, open }, i) => {
      const spot = this.spot(p);
      const o = i * STRIDE;
      // The middle of the lock this hair belongs to: the nearest point of a shaken grid.
      let [best, pull, name]: [number, V3, number] = [1e3, [0, 0, 0], 0];
      const base = p.map((x) => Math.floor(x / lock));
      for (let k = 0; k < 27; k++) {
        const [x, y, z] = [
          base[0] + (k % 3) - 1,
          base[1] + (Math.floor(k / 3) % 3) - 1,
          base[2] + Math.floor(k / 9) - 1,
        ];
        const m = mark(x, y, z);
        const middle: V3 = [
          (x + 0.15 + 0.7 * m) * lock,
          (y + 0.15 + 0.7 * mark(y, z, x)) * lock,
          (z + 0.15 + 0.7 * mark(z, x, y)) * lock,
        ];
        const d = long(sub(middle, p));
        if (d < best) [best, pull, name] = [d, sub(middle, p), m];
      }
      pull = along(pull, n, -dot(pull, n));
      const lie = unit(along(spot.lie, n, -dot(spot.lie, n)));
      const [wide, , left] = comb(p);
      floats.set([...p, spot.hair * left * (0.72 + 0.5 * roll())], o / 4);
      signed.set([...n.map((x) => x * 127), open * 127], o + 16);
      signed.set([...lie.map((x) => x * 127), (roll() * 2 - 1) * 127], o + 20);
      signed.set([...pull.map((x) => clamp(x / lock, -1, 1) * 127), (name * 2 - 1) * 127], o + 24);
      // No two hairs in a coat have quite the same colour.
      const shade = 0.9 + 0.2 * roll();
      bytes.set(
        [...spot.root.map((c) => clamp(c * shade, 0, 255)), clamp(wide * 255, 1, 255)],
        o + 28,
      );
      bytes.set([...spot.tip.map((c) => clamp(c * shade, 0, 255)), roll() * 255], o + 32);
      bytes.set(spot.bones, o + 36);
      bytes.set(spot.weights, o + 40);
    });
    return { count: roots.length, data };
  }
}

/** Something without hair. `finish` tells the painter what it is made of. */
export interface Thing {
  mesh: Mesh;
  finish: 'eye' | 'thread' | 'cloth' | 'gold' | 'skin';
}
export interface Creature {
  mesh: Mesh;
  hair: Hair;
  things: Thing[];
}
type Bare = Omit<Part, 'melt' | 'hair' | 'lie' | 'root'> & { melt?: number };
export function thing(parts: Bare[], cell: number, finish: Thing['finish']): Thing {
  const sculpture = new Sculpture(
    parts.map((part) => ({ melt: 0.012, hair: 0, lie: () => [0, -1, 0], root: part.tip, ...part })),
  );
  const low: V3 = [1e3, 1e3, 1e3],
    high: V3 = [-1e3, -1e3, -1e3];
  for (const { from, to = from, size } of parts)
    for (let k = 0; k < 3; k++) {
      const r = Math.max(...size) + cell * 2;
      low[k] = Math.min(low[k], from[k] - r, to[k] - r);
      high[k] = Math.max(high[k], from[k] + r, to[k] + r);
    }
  return { mesh: sculpture.mesh(low, high, cell), finish };
}
/** A flat band along a closed line of points that lies on a body. `out` points away from the body. */
export function band(
  line: { at: V3; out: V3 }[],
  width: number,
  thick: number,
  skin: Sculpture,
  tint: string,
): Mesh {
  const count = line.length;
  const colour = rgb(tint);
  const mesh: Mesh = {
    at: new Float32Array(count * 12),
    normal: new Float32Array(count * 12),
    tint: new Uint8Array(count * 16),
    bones: new Uint8Array(count * 16),
    weights: new Uint8Array(count * 16),
    order: new Uint16Array(count * 18),
  };
  line.forEach(({ at, out }, i) => {
    const way = sub(line[(i + 1) % count].at, line[(i + count - 1) % count].at);
    const side = unit(cross(way, out));
    const { bones, weights } = skin.spot(at);
    const next = (i + 1) % count;
    for (const [k, across, high, tilt] of [
      [0, -0.5, 0, -1.6],
      [1, -0.42, 1, -0.35],
      [2, 0.42, 1, 0.35],
      [3, 0.5, 0, 1.6],
    ]) {
      const v = i * 4 + k;
      mesh.at.set(along(along(at, side, across * width), out, high * thick), v * 3);
      mesh.normal.set(unit(along(out, side, tilt)), v * 3);
      mesh.tint.set([...colour, 235], v * 4);
      mesh.bones.set(bones, v * 4);
      mesh.weights.set(weights, v * 4);
      if (k < 3)
        mesh.order.set(
          [v, v + 1, next * 4 + k, v + 1, next * 4 + k + 1, next * 4 + k],
          (i * 3 + k) * 6,
        );
    }
  });
  return mesh;
}
/** Two meshes as one. */
export function join(a: Mesh, b: Mesh): Mesh {
  const both = <T extends Float32Array | Uint8Array | Uint16Array>(x: T, y: T): T => {
    const out = new (x.constructor as new (n: number) => T)(x.length + y.length);
    out.set(x);
    out.set(y, x.length);
    return out;
  };
  const first = a.at.length / 3;
  return {
    at: both(a.at, b.at),
    normal: both(a.normal, b.normal),
    tint: both(a.tint, b.tint),
    bones: both(a.bones, b.bones),
    weights: both(a.weights, b.weights),
    order: both(
      a.order,
      b.order.map((i) => i + first),
    ),
  };
}
