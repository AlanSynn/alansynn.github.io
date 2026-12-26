// The same picture as plain SVG. It is rendered once at build time, for readers
// without scripts, and it takes over at run time where there is no fast WebGL2.

import { HALF_THICKNESS, HALF_WIDTH, LIFT } from './gesture';
import type { Gesture, Vec3 } from './gesture';
import type { Band } from './band';
import { project } from './view';
import type { Picture, RGB } from './paint-gl';

export interface Extras {
  /** Strings to the paper, then sight lines: (x, y, z, seconds) twice for each. */
  lines?: Float32Array;
  strings?: number;
  sight?: number;
  /** The gesture as it was before it was edited. */
  before?: { gesture: Gesture; band: Band } | null;
}

const hex = (c: RGB) =>
  '#' +
  c
    .map((v) =>
      Math.round(Math.min(1, Math.max(0, v)) * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const mix = (a: RGB, b: RGB, k: number) => a.map((v, i) => v + (b[i] - v) * k) as RGB;
const times = (a: RGB, k: number) => a.map((v) => v * k) as RGB;
const LIGHT: Vec3 = [0.386, 0.79, 0.478];
const GROOVE = 0.1;

/** The sample, with its fraction, at which a moment falls. */
function indexAt(g: Gesture, t: number) {
  let [lo, hi] = [0, g.t.length - 1];
  if (t >= g.t[hi]) return hi;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (g.t[m] <= t) lo = m;
    else hi = m;
  }
  const span = g.t[hi] - g.t[lo];
  return lo + (span > 1e-9 ? (t - g.t[lo]) / span : 0);
}

export function paintSVG(
  s: Picture,
  g: Gesture,
  band: Band,
  w: number,
  h: number,
  every = 6,
  { lines, strings = 0, sight = 0, before }: Extras = {},
) {
  const { camera: cam, palette: c } = s;
  const last = g.x.length - 1;
  const flat = cam.flat * cam.flat;
  const side = cam.back[0] >= 0 ? s.room.side : -s.room.side;
  const floor = s.room.floor;
  const out: string[] = [];
  const f = (v: number) => v.toFixed(1);
  const see = (p: Vec3) => project(cam, p, w, h);

  // ---------------------------------------------------------------- the room
  // Cut a wall where it passes behind the eye, then project it.
  const depthTo = (p: Vec3) =>
    (cam.eye[0] - p[0]) * cam.back[0] +
    (cam.eye[1] - p[1]) * cam.back[1] +
    (cam.eye[2] - p[2]) * cam.back[2];
  const outline = (corners: Vec3[]) => {
    const front: Vec3[] = [];
    corners.forEach((p, i) => {
      const q = corners[(i + 1) % corners.length];
      const [a, b] = [depthTo(p) - 0.3, depthTo(q) - 0.3];
      if (a > 0) front.push(p);
      if (a > 0 !== b > 0) {
        const k = a / (a - b);
        front.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]);
      }
    });
    return front.map(see).map(([x, y]) => `${f(x)} ${f(y)}`);
  };
  const far = 30;
  const wide = side < 0 ? far : -far;
  /** One wall, with a rule for every second that passes. */
  const wall = (color: RGB, corner: (across: number, z: number) => Vec3) => {
    const paint = mix(color, c.paper, flat);
    const area = outline([corner(0, 0), corner(0, far), corner(1, far), corner(1, 0)]);
    out.push(`<path d="M${area.join('L')}Z" fill="${hex(paint)}"/>`);
    let rules = '';
    for (let k = 0; k < 8; k++) {
      const z = LIFT + k * s.second;
      const line = outline([corner(0, z), corner(1, z)]);
      if (line.length > 1) rules += 'M' + line.join('L');
    }
    const tone = hex(mix(paint, times(paint, s.dark ? 1.18 : 0.88), 1 - cam.flat));
    out.push(`<path d="${rules}" fill="none" stroke="${tone}"/>`);
    return paint;
  };
  out.push(`<rect width="${w}" height="${h}" fill="${hex(c.paper)}"/>`);
  const shade = s.dark ? 0.55 : 0.8;
  let [onSide, onFloor] = ['', ''];
  if (Math.abs(cam.back[0]) > 0.02)
    onSide = hex(
      times(
        wall(c.side, (a, z) => [side, a ? far : floor, z]),
        shade,
      ),
    );
  if (cam.back[1] > 0.008)
    onFloor = hex(
      times(
        wall(c.floor, (a, z) => [a ? wide : side, floor, z]),
        shade,
      ),
    );

  // ------------------------------------------------------------- the gesture
  /** A point of the band: across it from -1 to 1, through it from -1 to 1. */
  const edge = (
    { x, y, t, second }: Gesture,
    b: Band,
    at: number,
    u: number,
    v: number,
    half?: number,
  ): Vec3 => {
    const i = Math.min(last - 1, Math.floor(at));
    const k = at - i;
    const mid = (a: Float32Array) => a[i] + (a[i + 1] - a[i]) * k;
    const reach = u * (half ?? mid(b.half));
    return [
      mid(x) + mid(b.wx) * reach + mid(b.nx) * HALF_THICKNESS * v,
      mid(y) + mid(b.wy) * reach + mid(b.ny) * HALF_THICKNESS * v,
      LIFT + mid(t) * second + mid(b.nz) * HALF_THICKNESS * v,
    ];
  };
  /** Moments that describe the shape well enough: finer at its round ends. */
  const moments = (of: Gesture) => {
    const list: number[] = [];
    for (let i = 0; i <= last; i++) {
      const step = Math.min(i, last - i) < every * 3 ? 2 : every;
      if (i % step === 0 || i === last) list.push(of.t[i]);
    }
    const end = Math.min(s.drawn, of.t[last]);
    return [...list.filter((t) => t < end), end];
  };

  // The shadow on each wall is the solid with one direction taken away.
  const cast = (onto: (p: Vec3) => Vec3, fill: string, of = g, b = band, half?: number) => {
    if (s.drawn <= 0) return;
    const at = moments(of).map((t) => indexAt(of, t));
    let d = '';
    // All pieces turn the same way, so that none of them cuts into another.
    const add = (corners: Vec3[]) => {
      const q = corners.map((p) => see(onto(p)));
      const area = q.reduce((sum, p, i) => {
        const r = q[(i + 1) % q.length];
        return sum + p[0] * r[1] - r[0] * p[1];
      }, 0);
      if (area < 0) q.reverse();
      d += 'M' + q.map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
    };
    for (let r = 0; r + 1 < at.length; r++) {
      add([
        edge(of, b, at[r], -1, 0, half),
        edge(of, b, at[r], 1, 0, half),
        edge(of, b, at[r + 1], 1, 0, half),
        edge(of, b, at[r + 1], -1, 0, half),
      ]);
    }
    if (half) {
      // The drawing was made with a round nib, so it ends in half a disc.
      for (const i of [at[0], at[at.length - 1]]) {
        const [x, y] = edge(of, b, i, 0, 0);
        const ring = Array.from({ length: 24 }, (_, k): Vec3 => {
          const a = (k / 12) * Math.PI;
          return [x + Math.cos(a) * half, y + Math.sin(a) * half, 0];
        });
        add(ring);
      }
    }
    out.push(`<path d="${d}" fill="${fill}" stroke="${fill}" stroke-width=".7"/>`);
  };
  const paper = ([x, y]: Vec3): Vec3 => [x, y, 0];
  if (onSide) cast(([, y, z]) => [side, y, z], onSide);
  if (onFloor) cast(([x, , z]) => [x, floor, z], onFloor);
  if (before && s.before > 0.01) {
    const pale = hex(mix(c.paper, c.ghost, s.before));
    cast(paper, pale, before.gesture, before.band, HALF_WIDTH);
  }
  cast(paper, hex(c.ink), g, band, HALF_WIDTH);

  // ------------------------------------------------------------- the strings
  const tie = (from: number, count: number, strength: number, style: string) => {
    if (!lines || strength < 0.01) return;
    let d = '';
    for (let i = from; i < from + count; i++) {
      const [ax, ay, az, t, bx, by, bz] = lines.subarray(i * 8, i * 8 + 8);
      if (t > s.drawn) continue;
      const [a, b] = [see([ax, ay, az]), see([bx, by, bz])];
      d += `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;
    }
    out.push(
      `<path d="${d}" stroke="${hex(c.ink)}" stroke-opacity="${strength.toFixed(2)}" ${style}/>`,
    );
  };
  tie(0, strings, s.strings, 'stroke-width=".9"');
  tie(strings, sight, s.sight, 'stroke-width="2" stroke-dasharray="7 6"');

  // --------------------------------------------------------------- the solid
  const [resting, done, visible] = s.rest;
  const grooved = visible > 0.5 && done - resting > GROOVE;
  const pieces: [number, number][] = [];
  if (s.apart > 0.004) {
    // Taken apart into instants, evenly spaced in time.
    const beat = 1 / 24;
    const share = Math.min(1, 1.2 + (0.3 - 1.2) * s.apart) / 2;
    for (let k = 0.5; k * beat < Math.min(s.drawn, s.length); k++)
      pieces.push([(k - share) * beat, (k + share) * beat]);
  } else if (s.drawn > 0) {
    const cuts = moments(g);
    // The rest is grooved, like a grip: one groove for every tenth of a second.
    for (let t = resting; grooved && t < done; t += GROOVE)
      for (const e of [t - 0.17 * GROOVE, t + 0.17 * GROOVE])
        if (e > resting && e < done && e < s.drawn) cuts.push(e);
    cuts.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i++) pieces.push([cuts[i], cuts[i + 1]]);
  }
  const wipe = s.length * 1.04 * (1 - cam.flat) - 0.02;
  const faces: { depth: number; svg: string }[] = [];
  for (const [t0, t1] of pieces) {
    if (t1 - t0 < 1e-6) continue;
    const t = (t0 + t1) / 2;
    const [a, b] = [indexAt(g, t0), indexAt(g, t1)];
    const middle = edge(g, band, (a + b) / 2, 0, 0);
    const i = Math.round((a + b) / 2);
    const n: Vec3 = [band.nx[i], band.ny[i], band.nz[i]];
    const eye = middle.map((v, k) => cam.eye[k] - v);
    const toward = n[0] * eye[0] + n[1] * eye[1] + n[2] * eye[2] > 0 ? 1 : -1;
    const lit = Math.max(0, toward * (n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]));
    let paint = t < resting ? c.front : c.back;
    if (visible > 0.5 && t > resting && t < done) {
      const k = (t - resting) / GROOVE;
      paint = grooved && Math.abs(k - Math.round(k)) < 0.17 ? times(c.rest, 0.62) : c.rest;
    }
    const near =
      s.focus[2] * Math.exp(-(((t - s.focus[0]) / Math.max(0.01, s.focus[1])) ** 2) * 2.2);
    const face = (corners: Vec3[], color: RGB, back: number) => {
      const fill = hex(t > wipe ? c.ink : mix(color, [1, 1, 1], near * 0.34));
      const p = corners.map(see);
      const d = p.map(([x, y]) => `${f(x)} ${f(y)}`).join('L');
      faces.push({
        depth: p.reduce((sum, q) => sum + q[2], 0) / 4 + back,
        svg: `<path d="M${d}Z" fill="${fill}" stroke="${fill}" stroke-width=".7"/>`,
      });
    };
    const at = (k: number, u: number, v: number) => edge(g, band, k, u, v);
    for (const u of [-1, 1])
      face([at(a, u, -1), at(a, u, 1), at(b, u, 1), at(b, u, -1)], times(c.edge, 0.93), 0.01);
    face(
      [at(a, -1, toward), at(a, 1, toward), at(b, 1, toward), at(b, -1, toward)],
      times(paint, 0.72 + 0.34 * lit),
      0,
    );
  }
  // Painted from the far end to the near one.
  faces.sort((a, b) => b.depth - a.depth);
  out.push(...faces.map((q) => q.svg));
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${out.join('')}</svg>`;
}
