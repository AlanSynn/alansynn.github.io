// One move of a hand, reduced to what a petal needs: where it went, when, and how fast.

export interface Point {
  /** Pixels from where the hand landed, y upwards. */
  x: number;
  y: number;
  /** Seconds since it landed. */
  t: number;
}

export const SAMPLES = 144;
/** A spark burns for this long at most. */
export const BURNS = 3;
/** Moving less than this counts as holding still. */
const STILL = 14;

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Nobody holds a pointer perfectly steady: average each point with its neighbours. */
function steady(points: Point[]) {
  let list = points;
  for (let round = 0; round < 3; round++)
    list = list.map((p, i) => {
      if (!i || i === list.length - 1) return p;
      const a = list[i - 1],
        b = list[i + 1];
      return { x: (a.x + 2 * p.x + b.x) / 4, y: (a.y + 2 * p.y + b.y) / 4, t: p.t };
    });
  return list;
}

/** A quick hand leaves only a few points: run a smooth curve through them. */
function curved(points: Point[]) {
  const list = [points[0]];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[Math.max(0, i - 1)],
      b = points[i],
      c = points[i + 1],
      d = points[Math.min(points.length - 1, i + 2)];
    const long = Math.hypot(c.x - b.x, c.y - b.y);
    const steps = Math.min(24, Math.ceil(long / 5));
    // Tangents scaled to this step, so that uneven steps cannot overshoot.
    const slope = (p: Point, q: Point, r: Point, key: 'x' | 'y') => {
      const span = Math.hypot(q.x - p.x, q.y - p.y) + Math.hypot(r.x - q.x, r.y - q.y);
      return span ? ((r[key] - p[key]) / span) * long : 0;
    };
    const [bx, by, cx, cy] = [
      slope(a, b, c, 'x'),
      slope(a, b, c, 'y'),
      slope(b, c, d, 'x'),
      slope(b, c, d, 'y'),
    ];
    for (let k = 1; k <= steps; k++) {
      const f = k / steps,
        [f2, f3] = [f * f, f * f * f];
      const [h1, h2, h3, h4] = [2 * f3 - 3 * f2 + 1, f3 - 2 * f2 + f, 3 * f2 - 2 * f3, f3 - f2];
      list.push({
        x: h1 * b.x + h2 * bx + h3 * c.x + h4 * cx,
        y: h1 * b.y + h2 * by + h3 * c.y + h4 * cy,
        t: mix(b.t, c.t, f),
      });
    }
    if (!steps) list.push(c);
  }
  return list;
}

/** A spark that nobody moves falls. */
const falling = (from: Point): Point[] =>
  Array.from({ length: 22 }, (_, i) => {
    const t = (i / 21) * 0.5;
    return {
      x: from.x + 10 * Math.sin(t * 9) * t,
      y: from.y - 420 * t * t - 40 * t,
      t: from.t + t,
    };
  });

export class Stroke {
  /** Per sample: along the move's own direction, across it, seconds, half the petal's width before its tip closes. */
  readonly data = new Float32Array(SAMPLES * 4);
  /** Direction of the move, and how far it got from its start, in pixels. */
  readonly angle: number;
  readonly reach: number;
  readonly seconds: number;
  /** Path length as a multiple of the reach: 1 is straight. */
  readonly winding: number;
  /** Whether the hand moved at all. */
  readonly moved: boolean;
  /** How sharp the end is: low when the hand came to a stop, 1 when it flicked away. */
  point = 1;

  /** While a hand is still down, a spark that has not moved stays where it is. */
  constructor(
    readonly points: Point[],
    down = false,
  ) {
    const raw = points.length > 1 ? points : [points[0], points[0]];
    const span = Math.max(...raw.map(({ x, y }) => Math.hypot(x - raw[0].x, y - raw[0].y)));
    this.moved = span >= STILL;
    const path = curved(steady(this.moved || down ? raw : falling(raw[0])));
    let far = path[0],
      reach = 0;
    for (const p of path) {
      const d = Math.hypot(p.x, p.y);
      if (d > reach) [far, reach] = [p, d];
    }
    this.reach = reach || 1;
    this.angle = Math.atan2(far.y, far.x);
    this.seconds = Math.max(0.12, path[path.length - 1].t - path[0].t);

    const along = [0];
    for (let i = 1; i < path.length; i++)
      along.push(along[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y));
    const length = along[along.length - 1] || 1;
    this.winding = length / this.reach;
    const cos = Math.cos(this.angle),
      sin = Math.sin(this.angle);
    const { data } = this;
    for (let i = 0, k = 0; i < SAMPLES; i++) {
      const goal = (i / (SAMPLES - 1)) * length;
      while (k < path.length - 2 && along[k + 1] < goal) k++;
      const f = clamp((goal - along[k]) / (along[k + 1] - along[k] || 1), 0, 1);
      const x = mix(path[k].x, path[k + 1].x, f) / this.reach,
        y = mix(path[k].y, path[k + 1].y, f) / this.reach;
      data[i * 4] = x * cos + y * sin;
      data[i * 4 + 1] = y * cos - x * sin;
      data[i * 4 + 2] = mix(path[k].t, path[k + 1].t, f) - path[0].t;
    }
    this.widen(length);
  }

  /** Slow parts grow wide, fast parts stay thin. Stopping rounds the tip; flicking sharpens it. */
  private widen(length: number) {
    const { data, seconds, reach, winding } = this;
    const mean = length / reach / seconds;
    const near = 10;
    const speed = (i: number) => {
      const a = clamp(i - near, 0, SAMPLES - 1),
        b = clamp(i + near, 0, SAMPLES - 1);
      const time = data[b * 4 + 2] - data[a * 4 + 2];
      return ((b - a) / (SAMPLES - 1)) * winding * (1 / Math.max(time, 1e-3));
    };
    const end = clamp(speed(SAMPLES - 1) / mean, 0, 2);
    this.point = mix(0.34, 1, ease(0.4, 1.5, end));
    const full = 0.112 / Math.sqrt(Math.max(1, winding * 0.85));
    let pace = Array.from(
      { length: SAMPLES },
      (_, i) => clamp(1 / (0.45 + 0.75 * clamp(speed(i) / mean, 0, 3)), 0, 1.6) / 1.2,
    );
    // A petal swells and narrows gradually, however abruptly the hand changed its pace.
    for (let round = 0; round < 2; round++)
      pace = pace.map((_, i) => {
        const near = pace.slice(Math.max(0, i - 12), i + 13);
        return near.reduce((a, b) => a + b) / near.length;
      });
    for (let i = 0; i < SAMPLES; i++) {
      const s = i / (SAMPLES - 1);
      const body = mix(0.36, 1, ease(0, 0.55, s)) * Math.sqrt(ease(-0.012, 0.05, s));
      data[i * 4 + 3] = full * body * mix(0.62, 1.12, pace[i]);
    }
  }
  /** How the end of the petal closes. The painters repeat this line, because samples would leave corners. */
  tip(s: number) {
    return Math.pow(
      Math.max(0, 1 - Math.pow(s, mix(9, 4.2, this.point))),
      mix(0.5, 0.78, this.point),
    );
  }

  /** How far along the path the spark was at this moment, from 0 to 1. */
  at(seconds: number) {
    const { data } = this;
    if (seconds <= 0) return 0;
    if (seconds >= data[(SAMPLES - 1) * 4 + 2]) return 1;
    let low = 0,
      high = SAMPLES - 1;
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (data[mid * 4 + 2] <= seconds) low = mid;
      else high = mid;
    }
    const a = data[low * 4 + 2],
      b = data[high * 4 + 2];
    return (low + clamp((seconds - a) / (b - a || 1), 0, 1)) / (SAMPLES - 1);
  }

  /** Thirty steps a second, one byte for each direction. */
  toString() {
    const { points } = this;
    const size = Math.max(1, ...points.map(({ x, y }) => Math.max(Math.abs(x), Math.abs(y))));
    const last = points[points.length - 1].t - points[0].t;
    const count = Math.max(2, Math.round(last * 30) + 1);
    const bytes = [Math.min(255, Math.round(size / 4)), Math.min(255, Math.round(last * 60))];
    for (let i = 0, k = 0; i < count; i++) {
      const t = points[0].t + (i / (count - 1)) * last;
      while (k < points.length - 2 && points[k + 1].t < t) k++;
      const a = points[k],
        b = points[Math.min(k + 1, points.length - 1)];
      const f = clamp((t - a.t) / (b.t - a.t || 1), 0, 1);
      for (const v of [mix(a.x, b.x, f), mix(a.y, b.y, f)])
        bytes.push(Math.round((v / size) * 127) + 128);
    }
    return btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  static parse(text: string) {
    let bytes: string;
    try {
      bytes = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
    } catch {
      return null;
    }
    const count = (bytes.length - 2) / 2;
    if (!Number.isInteger(count) || count < 2 || count > BURNS * 30 + 6) return null;
    const size = Math.max(1, bytes.charCodeAt(0) * 4),
      last = bytes.charCodeAt(1) / 60;
    return new Stroke(
      Array.from({ length: count }, (_, i) => ({
        x: ((bytes.charCodeAt(2 + i * 2) - 128) / 127) * size,
        y: ((bytes.charCodeAt(3 + i * 2) - 128) / 127) * size,
        t: (i / (count - 1)) * last,
      })),
    );
  }
}
