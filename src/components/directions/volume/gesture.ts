// A gesture is a place on the paper for every moment in time. Everything the
// scene shows (the solid, its three shadows, the crossing, the pause, the STL)
// is derived from these three arrays, so an edit to them is an edit to all.

export const SAMPLES = 420;
/** Depth of one second, in the same units as the paper. */
export const SECOND = 0.66;
/** Distance between the paper and the first instant of the gesture. */
export const LIFT = 0.42;
/** Half the width and half the thickness of the swept band. */
export const HALF_WIDTH = 0.172;
export const HALF_THICKNESS = 0.03;

export type Vec3 = [number, number, number];

export interface Gesture {
  x: Float32Array;
  y: Float32Array;
  /** Seconds since the pen went down. Never decreases. */
  t: Float32Array;
  /** Depth of one second. Smaller for long gestures, so that they fit the room. */
  second: number;
}

export interface Visit {
  /** Sample index of each visit to the same place on the paper. */
  first: number;
  second: number;
}

export interface Span {
  from: number;
  to: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const duration = (g: Gesture) => g.t[g.t.length - 1];
export const depthOf = (g: Gesture, i: number) => LIFT + g.t[i] * g.second;
export const pointAt = (g: Gesture, i: number): Vec3 => [g.x[i], g.y[i], depthOf(g, i)];
/** Depth of one second for a gesture of this length: the room holds five of them. */
export const secondFor = (seconds: number) => SECOND * Math.min(1, 5 / Math.max(seconds, 1e-3));

export const copyGesture = (g: Gesture): Gesture => ({
  x: g.x.slice(),
  y: g.y.slice(),
  t: g.t.slice(),
  second: g.second,
});

/** Resample timed points at equal time steps, so depth is an honest clock. */
export function resample(points: Vec3[], count = SAMPLES): Gesture {
  const g: Gesture = {
    x: new Float32Array(count),
    y: new Float32Array(count),
    t: new Float32Array(count),
    second: SECOND,
  };
  const start = points[0][2];
  const total = points[points.length - 1][2] - start;
  let k = 0;
  for (let i = 0; i < count; i++) {
    const t = (i / (count - 1)) * total;
    while (k < points.length - 2 && points[k + 1][2] - start < t) k++;
    const a = points[k];
    const b = points[k + 1];
    const span = b[2] - a[2];
    const m = span > 0 ? clamp((t - (a[2] - start)) / span, 0, 1) : 0;
    g.x[i] = lerp(a[0], b[0], m);
    g.y[i] = lerp(a[1], b[1], m);
    g.t[i] = t;
  }
  return g;
}

/**
 * Give a drawn curve human pacing: the hand slows where the path bends. Speed
 * falls with the cube root of curvature, the regularity known from studies of
 * drawing movements.
 */
function paced(curve: (u: number) => [number, number], seconds: number): Gesture {
  const M = 1600;
  let pts = Array.from({ length: M + 1 }, (_, i) => curve(i / M));
  // Even out the bends, except where the pen lands and lifts.
  for (let pass = 0; pass < 3; pass++) {
    pts = pts.map((p, i) => {
      const r = Math.min(46, i, M - i);
      if (!r) return p;
      const [a, b] = [pts[i - r], pts[i + r]];
      const [c, d] = [pts[i - (r >> 1)], pts[i + (r >> 1)]];
      return [
        (a[0] + b[0] + 2 * (c[0] + d[0] + p[0])) / 8,
        (a[1] + b[1] + 2 * (c[1] + d[1] + p[1])) / 8,
      ] as [number, number];
    });
  }
  const timed: Vec3[] = [[pts[0][0], pts[0][1], 0]];
  let t = 0;
  for (let i = 1; i <= M; i++) {
    const p = pts[Math.max(0, i - 6)];
    const q = pts[i];
    const r = pts[Math.min(M, i + 6)];
    const ax = q[0] - p[0];
    const ay = q[1] - p[1];
    const bx = r[0] - q[0];
    const by = r[1] - q[1];
    const turn = Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by));
    const reach = (Math.hypot(ax, ay) + Math.hypot(bx, by)) / 2 || 1e-6;
    const speed = Math.cbrt(1 / clamp(turn / reach, 0.35, 9));
    // A pen lands and lifts while the hand is already moving.
    const ease = 0.72 + 0.28 * Math.sin(Math.PI * clamp(i / M, 0, 1)) ** 0.5;
    t += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) / (speed * ease);
    timed.push([q[0], q[1], t]);
  }
  return resample(timed.map(([x, y, s]) => [x, y, (s / t) * seconds]));
}

const bezier =
  (a: [number, number], b: [number, number], c: [number, number], d: [number, number]) =>
  (u: number): [number, number] => {
    const v = 1 - u;
    const at = (k: 0 | 1) =>
      v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k];
    return [at(0), at(1)];
  };

/** A smooth curve through points, evenly weighted by the distance between them. */
function spline(points: [number, number][]) {
  const n = points.length;
  const knots = [0];
  for (let i = 1; i < n; i++) {
    const d = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
    knots.push(knots[i - 1] + Math.sqrt(d));
  }
  const at = (i: number): [number, number] => {
    if (i < 0) return [2 * points[0][0] - points[1][0], 2 * points[0][1] - points[1][1]];
    if (i >= n) {
      const [p, q] = [points[n - 1], points[n - 2]];
      return [2 * p[0] - q[0], 2 * p[1] - q[1]];
    }
    return points[i];
  };
  const knot = (i: number) =>
    i < 0 ? -knots[1] : i >= n ? 2 * knots[n - 1] - knots[n - 2] : knots[i];
  return (u: number): [number, number] => {
    const k = u * knots[n - 1];
    let i = 0;
    while (i < n - 2 && knots[i + 1] < k) i++;
    const t = [knot(i - 1), knot(i), knot(i + 1), knot(i + 2)];
    const p = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const mix = (a: [number, number], b: [number, number], x: number, y: number) => {
      const m = (k - x) / (y - x || 1e-6);
      return [lerp(a[0], b[0], m), lerp(a[1], b[1], m)] as [number, number];
    };
    const a1 = mix(p[0], p[1], t[0], t[1]);
    const a2 = mix(p[1], p[2], t[1], t[2]);
    const a3 = mix(p[2], p[3], t[2], t[3]);
    return mix(mix(a1, a2, t[0], t[2]), mix(a2, a3, t[1], t[3]), t[1], t[2]);
  };
}

/** One crossing on the paper, two visits in the performance. */
export function figureEight(): Gesture {
  return paced(
    spline([
      [0.3, 1.14],
      [-0.08, 1.2],
      [-0.45, 1.0],
      [-0.52, 0.68],
      [-0.3, 0.36],
      [0.06, 0.06],
      [0.46, -0.26],
      [0.7, -0.66],
      [0.56, -1.06],
      [0.1, -1.26],
      [-0.4, -1.16],
      [-0.7, -0.8],
      [-0.56, -0.38],
      [-0.12, -0.04],
      [0.32, 0.26],
      [0.6, 0.58],
      [0.66, 0.84],
    ]),
    3.1,
  );
}

/** Raise, pause, settle. The pause has a length but leaves no mark. */
export function raisePauseSettle(): Gesture {
  const raise = bezier([-0.86, -0.98], [-1.06, 0.1], [-0.5, 0.92], [0.16, 0.86]);
  const settle = bezier([0.16, 0.86], [0.62, 0.8], [0.86, 0.42], [0.84, -0.12]);
  const smooth = (k: number) => k * k * k * (k * (k * 6 - 15) + 10);
  const pts: Vec3[] = [];
  const M = 300;
  for (let i = 0; i <= M; i++) pts.push([...raise(smooth(i / M)), (i / M) * 1.15]);
  for (let i = 1; i <= M; i++) pts.push([...settle(smooth(i / M)), 1.15 + 1.3 + (i / M) * 1.05]);
  return resample(pts);
}

/** Every place where the line on the paper meets itself, longest gap first. */
export function crossings(g: Gesture): Visit[] {
  const n = g.x.length;
  const step = 2;
  const found: Visit[] = [];
  const minGap = 0.18;
  for (let i = 0; i + step < n; i += step) {
    for (let j = i + step * 2; j + step < n; j += step) {
      if (g.t[j] - g.t[i] < minGap) continue;
      const ax = g.x[i + step] - g.x[i];
      const ay = g.y[i + step] - g.y[i];
      const bx = g.x[j + step] - g.x[j];
      const by = g.y[j + step] - g.y[j];
      const den = ax * by - ay * bx;
      if (Math.abs(den) < 1e-9) continue;
      const cx = g.x[j] - g.x[i];
      const cy = g.y[j] - g.y[i];
      const u = (cx * by - cy * bx) / den;
      const v = (cx * ay - cy * ax) / den;
      if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
      const first = Math.round(i + u * step);
      const second = Math.round(j + v * step);
      const near = (a: number, b: number) => Math.abs(g.t[a] - g.t[b]) < 0.12;
      if (found.some((f) => near(f.first, first) && near(f.second, second))) continue;
      found.push({ first, second });
    }
  }
  return found.sort((a, b) => g.t[b.second] - g.t[b.first] - (g.t[a.second] - g.t[a.first]));
}

/** The longest stretch in which the hand stays put while time goes on. */
export function longestPause(g: Gesture, least = 0.16): Span | null {
  const n = g.x.length;
  const reach = 0.035;
  let best: Span | null = null;
  let from = 0;
  for (let to = 0; to < n; to++) {
    while (from < to && Math.hypot(g.x[to] - g.x[from], g.y[to] - g.y[from]) > reach) from++;
    const length = g.t[to] - g.t[from];
    if (length >= least && (!best || length > g.t[best.to] - g.t[best.from])) best = { from, to };
  }
  return best;
}

/** Smooth, and exactly zero beyond one radius: what is outside stays put. */
export const reachOf = (distance: number, radius: number) => {
  const s = distance / radius;
  return s >= 1 || s <= -1 ? 0 : (1 - s * s) ** 2;
};

/** Move the gesture around one instant and leave every other instant alone. */
export function moveInstant(
  base: Gesture,
  out: Gesture,
  index: number,
  dx: number,
  dy: number,
  radius: number,
) {
  const at = base.t[index];
  for (let i = 0; i < base.x.length; i++) {
    const w = reachOf(base.t[i] - at, radius);
    out.x[i] = base.x[i] + dx * w;
    out.y[i] = base.y[i] + dy * w;
    out.t[i] = base.t[i];
  }
  out.second = base.second;
}

/** Make a pause last. Places never change, so neither does the drawing. */
export function stretchPause(base: Gesture, out: Gesture, span: Span, seconds: number) {
  const a = base.t[span.from];
  const b = base.t[span.to];
  const k = seconds / Math.max(1e-4, b - a);
  for (let i = 0; i < base.x.length; i++) {
    const t = base.t[i];
    out.x[i] = base.x[i];
    out.y[i] = base.y[i];
    out.t[i] = i <= span.from ? t : i >= span.to ? t + seconds - (b - a) : a + (t - a) * k;
  }
  out.second = base.second;
}

/**
 * Turn pen samples (paper units and seconds) into a gesture, once where it was
 * drawn and once centred in the room.
 */
export function fromPen(pen: Vec3[]): { drawn: Gesture; centred: Gesture } | null {
  if (pen.length < 6) return null;
  const total = pen[pen.length - 1][2] - pen[0][2];
  if (total < 0.18) return null;
  const raw = resample(pen);
  const drawn = copyGesture(raw);
  // Take out sensor jitter, keep the pace.
  const r = clamp(Math.round((0.024 / total) * SAMPLES), 1, 12);
  let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < SAMPLES; i++) {
    let [sx, sy, sw] = [0, 0, 0];
    for (let k = -r * 2; k <= r * 2; k++) {
      const j = clamp(i + k, 0, SAMPLES - 1);
      const w = Math.exp((-k * k) / (2 * r * r));
      sx += raw.x[j] * w;
      sy += raw.y[j] * w;
      sw += w;
    }
    drawn.x[i] = sx / sw;
    drawn.y[i] = sy / sw;
    x0 = Math.min(x0, drawn.x[i]);
    x1 = Math.max(x1, drawn.x[i]);
    y0 = Math.min(y0, drawn.y[i]);
    y1 = Math.max(y1, drawn.y[i]);
  }
  const size = Math.max((x1 - x0) / 1.2, y1 - y0);
  if (size < 0.12) return null;
  const k = 2.3 / size;
  const centred = copyGesture(drawn);
  centred.second = secondFor(total);
  for (let i = 0; i < SAMPLES; i++) {
    centred.x[i] = (drawn.x[i] - (x0 + x1) / 2) * k;
    centred.y[i] = (drawn.y[i] - (y0 + y1) / 2) * k;
  }
  return { drawn, centred };
}

export const blend = (a: Gesture, b: Gesture, k: number, out: Gesture) => {
  for (let i = 0; i < a.x.length; i++) {
    out.x[i] = lerp(a.x[i], b.x[i], k);
    out.y[i] = lerp(a.y[i], b.y[i], k);
    out.t[i] = lerp(a.t[i], b.t[i], k);
  }
  out.second = lerp(a.second, b.second, k);
};
