// Sweep a flat band along a gesture. The width of the band always lies in the
// plane of the paper, across the direction of travel, so seen from the front
// the solid covers its own drawing exactly.

import { HALF_THICKNESS, HALF_WIDTH, depthOf } from './gesture';
import type { Gesture, Vec3 } from './gesture';

export const STRIDE = 9;
const SIDES = 8;

export interface Band {
  /** Direction across the band, in the paper plane. */
  wx: Float32Array;
  wy: Float32Array;
  /** Facing of the band. */
  nx: Float32Array;
  ny: Float32Array;
  nz: Float32Array;
  half: Float32Array;
}

export const makeBand = (n: number): Band => ({
  wx: new Float32Array(n),
  wy: new Float32Array(n),
  nx: new Float32Array(n),
  ny: new Float32Array(n),
  nz: new Float32Array(n),
  half: new Float32Array(n),
});

/**
 * The direction across the band is a line, not an arrow: turning back on
 * yourself must not flip it. Smoothing therefore happens on doubled angles,
 * and stretches where the hand rests take their direction from both sides.
 */
export function frameBand(g: Gesture, out: Band, halfWidth = HALF_WIDTH) {
  const n = g.x.length;
  const c = new Float32Array(n);
  const s = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 2);
    const b = Math.min(n - 1, i + 2);
    const dx = g.x[b] - g.x[a];
    const dy = g.y[b] - g.y[a];
    const w = dx * dx + dy * dy;
    c[i] = dx * dx - dy * dy;
    s[i] = 2 * dx * dy;
    if (w < 1e-9) c[i] = s[i] = 0;
  }
  const angle = new Float32Array(n);
  const sure = new Uint8Array(n);
  const R = 9;
  for (let i = 0; i < n; i++) {
    let cc = 0;
    let ss = 0;
    for (let k = -R; k <= R; k++) {
      const j = Math.min(n - 1, Math.max(0, i + k));
      const w = Math.exp((-k * k) / 34);
      cc += c[j] * w;
      ss += s[j] * w;
    }
    sure[i] = cc * cc + ss * ss > 1e-11 ? 1 : 0;
    angle[i] = Math.atan2(ss, cc) / 2;
  }
  // Unwrap modulo half a turn, then bridge the rests.
  let last = -1;
  for (let i = 0; i < n; i++) {
    if (!sure[i]) continue;
    if (last >= 0) {
      angle[i] += Math.round((angle[last] - angle[i]) / Math.PI) * Math.PI;
      for (let j = last + 1; j < i; j++) {
        const k = (j - last) / (i - last);
        const e = k * k * (3 - 2 * k);
        angle[j] = angle[last] + (angle[i] - angle[last]) * e;
      }
    } else {
      for (let j = 0; j < i; j++) angle[j] = angle[i];
    }
    last = i;
  }
  for (let j = last + 1; j < n; j++) angle[j] = last >= 0 ? angle[last] : 0;

  // Length along the band, for round ends.
  const along = new Float32Array(n);
  for (let i = 1; i < n; i++) {
    along[i] =
      along[i - 1] +
      Math.hypot(g.x[i] - g.x[i - 1], g.y[i] - g.y[i - 1], depthOf(g, i) - depthOf(g, i - 1));
  }
  const total = along[n - 1];
  for (let i = 0; i < n; i++) {
    const wx = -Math.sin(angle[i]);
    const wy = Math.cos(angle[i]);
    const a = Math.max(0, i - 3);
    const b = Math.min(n - 1, i + 3);
    let tx = g.x[b] - g.x[a];
    let ty = g.y[b] - g.y[a];
    const tz = Math.max(1e-5, depthOf(g, b) - depthOf(g, a));
    // Remove any part of the travel that points across the band.
    const across = tx * wx + ty * wy;
    tx -= across * wx;
    ty -= across * wy;
    let nx = -tz * wy;
    let ny = tz * wx;
    let nz = tx * wy - ty * wx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    out.wx[i] = wx;
    out.wy[i] = wy;
    out.nx[i] = nx;
    out.ny[i] = ny;
    out.nz[i] = nz;
    const end = Math.min(along[i], total - along[i]) / halfWidth;
    out.half[i] = end < 1 ? halfWidth * Math.sqrt(Math.max(0.0004, 1 - (1 - end) ** 2)) : halfWidth;
  }
}

const CHAMFER = 0.011;

/** Corner k of the cross-section at sample i: a flat bar with broken edges. */
function corner(half: number, k: number): [number, number] {
  const c = Math.min(CHAMFER, half * 0.6);
  const a = half;
  const b = HALF_THICKNESS;
  switch (k % SIDES) {
    case 0:
      return [-a + c, b];
    case 1:
      return [a - c, b];
    case 2:
      return [a, b - c];
    case 3:
      return [a, -b + c];
    case 4:
      return [a - c, -b];
    case 5:
      return [-a + c, -b];
    case 6:
      return [-a, -b + c];
    default:
      return [-a, b - c];
  }
}
const D = Math.SQRT1_2;
const FACE: [number, number, number][] = [
  [0, 1, 0],
  [D, D, 2],
  [1, 0, 2],
  [D, -D, 2],
  [0, -1, 1],
  [-D, -D, 2],
  [-1, 0, 2],
  [-D, D, 2],
];

export const vertexCount = (n: number) => n * SIDES * 2;

/** position, normal, time, across, face (0 front, 1 back, 2 edge) */
export function fillVertices(g: Gesture, band: Band, out: Float32Array) {
  const n = g.x.length;
  let o = 0;
  for (let i = 0; i < n; i++) {
    const { wx, wy, nx, ny, nz, half } = band;
    const px = g.x[i];
    const py = g.y[i];
    const pz = depthOf(g, i);
    for (let f = 0; f < SIDES; f++) {
      const [fu, fv, kind] = FACE[f];
      const mx = wx[i] * fu + nx[i] * fv;
      const my = wy[i] * fu + ny[i] * fv;
      const mz = nz[i] * fv;
      for (let e = 0; e < 2; e++) {
        const [u, v] = corner(half[i], f + e);
        out[o++] = px + wx[i] * u + nx[i] * v;
        out[o++] = py + wy[i] * u + ny[i] * v;
        out[o++] = pz + nz[i] * v;
        out[o++] = mx;
        out[o++] = my;
        out[o++] = mz;
        out[o++] = g.t[i];
        out[o++] = u / HALF_WIDTH;
        out[o++] = kind;
      }
    }
  }
}

export function bandIndices(n: number) {
  const out = new Uint16Array((n - 1) * SIDES * 6);
  let o = 0;
  for (let i = 0; i < n - 1; i++) {
    for (let f = 0; f < SIDES; f++) {
      const a = (i * SIDES + f) * 2;
      const b = a + SIDES * 2;
      out[o++] = a;
      out[o++] = a + 1;
      out[o++] = b;
      out[o++] = b;
      out[o++] = a + 1;
      out[o++] = b + 1;
    }
  }
  return out;
}

/** The solid as one closed surface, written as a binary STL in millimetres. */
export function toSTL(g: Gesture, band: Band, millimetres: number): ArrayBuffer {
  const n = g.x.length;
  const ring = (i: number, k: number): Vec3 => {
    // Keep the ends wide enough to stay a proper surface.
    const [u, v] = corner(Math.max(band.half[i], 0.03), k);
    return [
      g.x[i] + band.wx[i] * u + band.nx[i] * v,
      g.y[i] + band.wy[i] * u + band.ny[i] * v,
      depthOf(g, i) + band.nz[i] * v,
    ];
  };
  // Drop samples that sit on top of each other, for example in a removed pause.
  const rows: number[] = [0];
  for (let i = 1; i < n; i++) {
    const j = rows[rows.length - 1];
    if (depthOf(g, i) - depthOf(g, j) > 1e-3 || i === n - 1) rows.push(i);
  }
  const count = (rows.length - 1) * SIDES * 2 + (SIDES - 2) * 2;
  const buffer = new ArrayBuffer(84 + count * 50);
  const view = new DataView(buffer);
  view.setUint32(80, count, true);
  let o = 84;
  const put = (a: Vec3, b: Vec3, c: Vec3) => {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    const m: Vec3 = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    const l = Math.hypot(...m) || 1;
    for (const k of m) {
      view.setFloat32(o, k / l, true);
      o += 4;
    }
    for (const p of [a, b, c]) {
      for (const k of p) {
        view.setFloat32(o, k * millimetres, true);
        o += 4;
      }
    }
    o += 2;
  };
  for (let r = 0; r < rows.length - 1; r++) {
    for (let k = 0; k < SIDES; k++) {
      const a = ring(rows[r], k);
      const b = ring(rows[r], k + 1);
      const c = ring(rows[r + 1], k);
      const d = ring(rows[r + 1], k + 1);
      put(a, c, b);
      put(c, d, b);
    }
  }
  const first = rows[0];
  const last = rows[rows.length - 1];
  for (let k = 1; k < SIDES - 1; k++) {
    put(ring(first, 0), ring(first, k), ring(first, k + 1));
    put(ring(last, 0), ring(last, k + 1), ring(last, k));
  }
  return buffer;
}
