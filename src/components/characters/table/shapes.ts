// Flat shapes, and how a flat shape becomes a thick, sanded piece of wood.
//
// Every part of the character is an outline in millimetres. The scene inflates it, the printed
// sheet draws it and the cut file saves it, so all three are the same part.

export type Point = [number, number];
export type Outline = Point[];

export interface Mesh {
  data: number[]; // x y z, nx ny nz
  index: number[];
}

const TURN = Math.PI * 2;
const power = (v: number, n: number) => Math.sign(v) * Math.abs(v) ** n;

/** An egg: `n` over 2 squares it off, and `lean` over 0 makes the bottom wider than the top. */
export function egg(w: number, h: number, n = 2, lean = 0, count = 96): Outline {
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * TURN,
      c = power(Math.cos(a), 2 / n),
      s = power(Math.sin(a), 2 / n);
    return [(w / 2) * c * (1 - lean * s), (h / 2) * s];
  });
}

/** Two circles and the skin around them, the first at the origin and the second `length` along x. */
export function limb(length: number, r0: number, r1: number, count = 96): Outline {
  const lean = Math.acos((r0 - r1) / length),
    half = count / 2;
  return Array.from({ length: count }, (_, i) => {
    const far = i < half,
      t = (far ? i : i - half) / (half - 1);
    const a = far ? -lean + 2 * lean * t : lean + (TURN - 2 * lean) * t,
      r = far ? r1 : r0;
    return [(far ? length : 0) + r * Math.cos(a), r * Math.sin(a)];
  });
}

export const shift = (o: Outline, x: number, y: number): Outline =>
  o.map(([a, b]) => [a + x, b + y]);
export const turn = (o: Outline, angle: number): Outline => {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return o.map(([x, y]) => [x * c - y * s, x * s + y * c]);
};
export const middle = (o: Outline): Point => {
  const n = o.length;
  return [o.reduce((s, p) => s + p[0], 0) / n, o.reduce((s, p) => s + p[1], 0) / n];
};

/** The outline with round lugs grown out of it, wide enough to hold a pin at each point. */
export function lugs(outline: Outline, pins: Point[], r: number, count = 180): Outline {
  const [cx, cy] = middle(outline),
    far = outline
      .map(([x, y]) => [Math.atan2(y - cy, x - cx), Math.hypot(x - cx, y - cy)])
      .sort((a, b) => a[0] - b[0]);
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * TURN - Math.PI,
      k = far.findIndex((p) => p[0] >= a),
      [b, rb] = far[k < 0 ? 0 : k],
      [c, rc] = far[(k < 0 ? far.length : k || far.length) - 1];
    const gap = (b - c + TURN) % TURN || TURN,
      t = ((a - c + TURN) % TURN) / gap;
    let reach = rc + (rb - rc) * t;
    for (const [px, py] of pins) {
      const x = px - cx,
        y = py - cy,
        along = x * Math.cos(a) + y * Math.sin(a),
        off = x * Math.sin(a) - y * Math.cos(a);
      if (along > 0 && Math.abs(off) < r)
        reach = Math.max(reach, along + Math.sqrt(r * r - off * off));
    }
    return [cx + Math.cos(a) * reach, cy + Math.sin(a) * reach];
  });
}

/**
 * Rings of the outline, shrunk toward its middle and lifted by a profile. Each step of the
 * profile is how far out it is (1 is the edge), its height, and its slope as rise and run, where
 * the run is a share of the way to the middle.
 */
export function loft(
  outline: Outline,
  profile: [number, number, number, number][],
  both = true,
): Mesh {
  const [cx, cy] = middle(outline),
    n = outline.length,
    data: number[] = [],
    index: number[] = [];
  for (const side of both ? [1, -1] : [1]) {
    const start = data.length / 6;
    for (const [t, z, rise, run] of profile)
      outline.forEach(([x, y], i) => {
        const a = outline[(i + n - 1) % n],
          b = outline[(i + 1) % n],
          tx = b[0] - a[0],
          ty = b[1] - a[1];
        const nx = ty * rise,
          ny = -tx * rise,
          nz = ((x - cx) * ty - (y - cy) * tx) * run,
          long = Math.hypot(nx, ny, nz) || 1;
        data.push(
          cx + (x - cx) * t,
          cy + (y - cy) * t,
          z * side,
          nx / long,
          ny / long,
          (nz / long) * side,
        );
      });
    for (let r = 0; r < profile.length - 1; r++)
      for (let i = 0; i < n; i++) {
        const a = start + r * n + i,
          b = start + r * n + ((i + 1) % n);
        index.push(a, b, a + n, b, b + n, a + n);
      }
  }
  return { data, index };
}

/** A pillow: round at the edge, flatter in the middle the higher `flat` is. */
export function pillow(outline: Outline, thick: number, flat = 3): Mesh {
  const steps = [1, 0.997, 0.988, 0.972, 0.945, 0.905, 0.85, 0.77, 0.66, 0.52, 0.36, 0.18, 0.001],
    high = thick / 2;
  // The slope is endless at the edge, so rise and run are both multiplied by the height
  return loft(
    outline,
    steps.map((t) => {
      const f = Math.sqrt(1 - t ** flat);
      return [t, high * f, (high * flat * t ** (flat - 1)) / 2, f];
    }),
  );
}
/** How high a pillow is at a point. */
export function rise(outline: Outline, thick: number, flat: number, x: number, y: number) {
  const [cx, cy] = middle(outline),
    a = Math.atan2(y - cy, x - cx);
  let near = 9,
    reach = 1;
  for (const [px, py] of outline) {
    const d = Math.abs(
      Math.atan2(
        Math.sin(Math.atan2(py - cy, px - cx) - a),
        Math.cos(Math.atan2(py - cy, px - cx) - a),
      ),
    );
    if (d < near) {
      near = d;
      reach = Math.hypot(px - cx, py - cy);
    }
  }
  return (
    (thick / 2) *
    Math.sqrt(Math.max(0, 1 - Math.min(1, Math.hypot(x - cx, y - cy) / reach) ** flat))
  );
}

/** A piece with square sides and a small chamfer, such as a wheel or a plank. */
export function slab(outline: Outline, thick: number, chamfer = 0.6, hole = 0): Mesh {
  const [cx, cy] = middle(outline),
    reach = outline.reduce((s, [x, y]) => s + Math.hypot(x - cx, y - cy), 0) / outline.length;
  const z = thick / 2,
    k = 1 - chamfer / reach;
  return loft(outline, [
    [1, 0, 1, 0],
    [1, z - chamfer, 1, 0],
    [1, z - chamfer, 1, 1 / reach],
    [k, z, 1, 1 / reach],
    [k, z, 0, 1],
    [Math.max(hole / reach, 0.001), z, 0, 1],
  ]);
}

/** A ring, such as the rim of a wheel. `hole` is how much of it is missing. */
export function ring(outline: Outline, thick: number, hole: number, chamfer = 0.6): Mesh {
  const [cx, cy] = middle(outline),
    reach = outline.reduce((s, [x, y]) => s + Math.hypot(x - cx, y - cy), 0) / outline.length;
  const z = thick / 2,
    k = chamfer / reach,
    r = 1 / reach;
  return loft(outline, [
    [1, 0, 1, 0],
    [1, z - chamfer, 1, 0],
    [1, z - chamfer, 1, r],
    [1 - k, z, 1, r],
    [1 - k, z, 0, 1],
    [hole + k, z, 0, 1],
    [hole + k, z, -1, r],
    [hole, z - chamfer, -1, r],
    [hole, z - chamfer, -1, 0],
    [hole, 0, -1, 0],
  ]);
}
export const join = (...parts: Mesh[]): Mesh =>
  parts.reduce(
    (all, { data, index }) => {
      const n = all.data.length / 6;
      return { data: all.data.concat(data), index: all.index.concat(index.map((i) => i + n)) };
    },
    { data: [], index: [] } as Mesh,
  );

/** A plank with its edges eased. Give it where it starts and ends along each axis. */
export function plank([x0, x1]: Point, [y0, y1]: Point, [z0, z1]: Point, ease = 1): Mesh {
  const c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2],
    h = [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2],
    data: number[] = [],
    index: number[] = [];
  for (let axis = 0; axis < 3; axis++)
    for (const side of [-1, 1]) {
      const a = (axis + 1) % 3,
        b = (axis + 2) % 3,
        start = data.length / 6,
        lines = (k: number) => [
          -h[k],
          -h[k] + ease * 0.35,
          -h[k] + ease,
          h[k] - ease,
          h[k] - ease * 0.35,
          h[k],
        ];
      for (const u of lines(a))
        for (const v of lines(b)) {
          const p = [0, 0, 0];
          p[axis] = h[axis] * side;
          p[a] = u;
          p[b] = v;
          const q = p.map((x, k) => Math.max(-h[k] + ease, Math.min(h[k] - ease, x))),
            d = p.map((x, k) => x - q[k]),
            l = Math.hypot(...d);
          data.push(...q.map((x, k) => c[k] + x + (d[k] / l) * ease), ...d.map((x) => x / l));
        }
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 5; j++) {
          const k = start + i * 6 + j;
          index.push(k, k + 1, k + 6, k + 1, k + 7, k + 6);
        }
    }
  return { data, index };
}

/** A round bar along a path, with a rounded end. */
export function tube(path: [number, number, number][], r: number, sides = 12): Mesh {
  const data: number[] = [],
    index: number[] = [];
  const sub = (a: number[], b: number[]) => a.map((v, i) => v - b[i]),
    unit = (v: number[]) => {
      const l = Math.hypot(...v) || 1;
      return v.map((x) => x / l);
    };
  const cross = (a: number[], b: number[]) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  let u: number[] | null = null;
  path.forEach((p, i) => {
    const along = unit(sub(path[Math.min(i + 1, path.length - 1)], path[Math.max(i - 1, 0)]));
    // Carry the last ring over and only straighten it up, so the bar never twists
    const from: number[] = u ?? (Math.abs(along[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]),
      lean = along[0] * from[0] + along[1] * from[1] + along[2] * from[2];
    u = unit(from.map((x, j) => x - along[j] * lean));
    const v = cross(along, u),
      first = u;
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * TURN,
        n = first.map((x, j) => x * Math.cos(a) + v[j] * Math.sin(a));
      data.push(p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r, ...n);
      if (i) {
        const c = (i - 1) * sides + k,
          d = (i - 1) * sides + ((k + 1) % sides);
        index.push(c, d, c + sides, d, d + sides, c + sides);
      }
    }
  });
  for (const i of [0, path.length - 1]) {
    const at = data.length / 6,
      n = unit(sub(path[i], path[i ? i - 1 : 1]));
    data.push(
      path[i][0] + n[0] * r * 0.7,
      path[i][1] + n[1] * r * 0.7,
      path[i][2] + n[2] * r * 0.7,
      ...n,
    );
    for (let k = 0; k < sides; k++) index.push(i * sides + k, i * sides + ((k + 1) % sides), at);
  }
  return { data, index };
}

/** Soft corners for a path of straight runs. */
export function bend(path: [number, number, number][], r: number): [number, number, number][] {
  const out: [number, number, number][] = [path[0]];
  for (let i = 1; i < path.length - 1; i++) {
    const p = path[i],
      a = path[i - 1],
      b = path[i + 1];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1], a[2] - p[2]),
      lb = Math.hypot(b[0] - p[0], b[1] - p[1], b[2] - p[2]);
    const ka = Math.min(r / la, 0.5),
      kb = Math.min(r / lb, 0.5);
    for (let k = 0; k <= 6; k++) {
      const t = k / 6,
        u = (1 - t) ** 2 * ka,
        v = t * t * kb;
      out.push(
        [0, 1, 2].map((j) => p[j] + (a[j] - p[j]) * u + (b[j] - p[j]) * v) as [
          number,
          number,
          number,
        ],
      );
    }
  }
  out.push(path[path.length - 1]);
  return out;
}
