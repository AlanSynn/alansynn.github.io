// The sock as knitting: where every stitch sits on a tube that can bend, empty and open its mouth.
// One world unit is about as wide as the head. The drawer's front edge is y = 0, z = 0.

export const COLUMNS = 24;
export const ROWS = 56;
const HEAD_ROWS = 16;
export const WRIST = ROWS - HEAD_ROWS;
const STITCH = 0.1;
const ROW = 0.075;
export const LENGTH = ROWS * ROW;
export const WRIST_AT = WRIST * ROW;
/** Points along the middle of the sock. */
export const NODES = 25;
export const SPACING = LENGTH / (NODES - 1);
/** Rows of the leg that hold a performance, counted down from the wrist. */
export const PATTERN = { from: WRIST - 24, to: WRIST - 5, repeat: 8 };

/** Everything the painters need to know about one moment. */
export interface Pose {
  /** Position, side axis (B) and back axis (N) of each point along the sock. */
  at: Float32Array;
  side: Float32Array;
  back: Float32Array;
  /** 1 where a hand fills the sock, 0 where it is empty. */
  fill: Float32Array;
  /** How far the upper and lower jaw turn, in radians. */
  upper: number;
  lower: number;
  /** Loose threads let each button lean: two pairs of angles. */
  lean: [number, number, number, number];
  /** Root, middle and tip of each strand on top of the head. */
  hair: Float32Array;
  tongue: number;
}

export const STRANDS = 22;
export const newPose = (): Pose => ({
  at: new Float32Array(NODES * 3),
  side: new Float32Array(NODES * 3),
  back: new Float32Array(NODES * 3),
  fill: new Float32Array(NODES),
  upper: 0,
  lower: 0,
  lean: [0, 0, 0, 0],
  hair: new Float32Array(STRANDS * 9),
  tongue: 0,
});

// Rest shape. Each row has a back half and a front half; past the wrist those are the two jaws.
interface Ring {
  /** Distance from the cuff along the middle of the sock. */
  along: number;
  wide: number;
  deep: number;
}
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function jaw(length: number, deepAt: (t: number) => number, wideAt: (t: number) => number) {
  // Walk along the profile so that rows stay evenly spaced around the front of the mouth.
  const steps = 400;
  const points: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = 1 - Math.pow(1 - i / steps, 1.7);
    points.push([t * length, deepAt(t)]);
  }
  const total: number[] = [0];
  for (let i = 1; i <= steps; i++) {
    const [x, y] = points[i];
    const [u, v] = points[i - 1];
    total.push(total[i - 1] + Math.hypot(x - u, y - v));
  }
  const rows = Math.round(total[steps] / ROW);
  const rings: Ring[] = [];
  for (let row = 0, i = 0; row <= rows; row++) {
    const goal = (row / rows) * total[steps];
    while (i < steps - 1 && total[i + 1] < goal) i++;
    const f = (goal - total[i]) / (total[i + 1] - total[i] || 1);
    const x = mix(points[i][0], points[i + 1][0], f);
    rings.push({
      along: WRIST_AT + x,
      wide: wideAt(x / length),
      deep: mix(points[i][1], points[i + 1][1], f),
    });
  }
  return rings;
}
const dome = (t: number, from: number, power: number) =>
  t < from ? 1 : Math.pow(Math.max(0, 1 - Math.pow((t - from) / (1 - from), power)), 1 / power);
const leg = (back: boolean): Ring[] =>
  Array.from({ length: WRIST }, (_, row) => {
    const near = smooth(WRIST - 11, WRIST - 1, row);
    return {
      along: row * ROW,
      wide: mix(0.375, 0.4, near),
      // The heel gives the back of the head its extra cloth, and the throat leaves room for the chin.
      deep: back ? mix(0.33, 0.43, near) : mix(0.33, 0.12, near),
    };
  });
const upperJaw = jaw(
  1.0,
  (t) =>
    (0.43 + 0.07 * Math.sin(Math.PI * Math.min(1, t / 0.55)) - 0.17 * smooth(0.3, 1, t)) *
    dome(t, 0.62, 2.3),
  (t) => (0.4 + 0.085 * smooth(0, 0.5, t)) * dome(t, 0.45, 2.5),
);
const lowerJaw = jaw(
  0.9,
  (t) => (0.12 + 0.17 * smooth(-0.1, 0.4, t)) * dome(t, 0.55, 2.3),
  (t) => (0.4 + 0.075 * smooth(0, 0.5, t)) * dome(t, 0.45, 2.5),
);
const backRings = [...leg(true), ...upperJaw];
const frontRings = [...leg(false), ...lowerJaw];

export const enum Yarn {
  Body,
  Contrast,
  Trim,
}
export interface Stitch {
  row: number;
  back: boolean;
  /** Angles around the sock: 0 is one side, a quarter turn is the middle of the back. */
  angle: number;
  from: number;
  to: number;
  /** The same three places on an empty, flat sock, from -1 to 1. */
  flat: number;
  half: number;
  column: number;
  yarn: Yarn;
  shade: number;
}
/** Turns distance along a quarter of an ellipse into an angle, so that stitches keep their width. */
function evenly(wide: number, deep: number) {
  const steps = 48;
  const total = [0];
  for (let i = 1; i <= steps; i++) {
    const a = ((i - 0.5) / steps) * (Math.PI / 2);
    total.push(total[i - 1] + Math.hypot(wide * Math.cos(a), deep * Math.sin(a)));
  }
  return {
    length: (total[steps] / steps) * (Math.PI / 2),
    /** t runs from the middle of the back (0) to the side (1 or -1). */
    angle(t: number) {
      const goal = Math.min(1, Math.abs(t)) * total[steps];
      let i = 0;
      while (i < steps - 1 && total[i + 1] < goal) i++;
      const f = (goal - total[i]) / (total[i + 1] - total[i] || 1);
      return Math.sign(t) * ((i + f) / steps) * (Math.PI / 2);
    },
  };
}
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const stitches: Stitch[] = [];
for (const back of [true, false]) {
  const rings = back ? backRings : frontRings;
  const middle = back ? Math.PI / 2 : -Math.PI / 2;
  for (let row = 0; row < rings.length - 1; row++) {
    const { wide, deep } = rings[row];
    const next = rings[row + 1];
    const outline = evenly((wide + next.wide) / 2, (deep + next.deep) / 2);
    const count =
      row < WRIST
        ? COLUMNS / 4
        : Math.max(1, Math.min(COLUMNS / 4 + 1, Math.round(outline.length / STITCH)));
    for (let k = -count; k < count; k++) {
      const turn = (k + 0.5) / count;
      const off = Math.abs(turn);
      const heel = back && ((row - WRIST + 2.5) / 5.6) ** 2 + (off / 0.82) ** 2 < 1;
      const toe = row >= rings.length - 6;
      stitches.push({
        row,
        back,
        angle: middle + outline.angle(turn),
        from: middle + outline.angle(k / count),
        to: middle + outline.angle((k + 1) / count),
        flat: back ? -turn : turn,
        half: (back ? -0.5 : 0.5) / count,
        column: ((back ? 0 : COLUMNS / 2) + k + COLUMNS / 4 + COLUMNS) % COLUMNS,
        yarn: heel || toe ? Yarn.Contrast : Yarn.Body,
        shade: hash(row * 57 + k * 13 + (back ? 0 : 7)),
      });
    }
  }
}
const legStitches = stitches.length;
/** A crocheted edge around each lip hides where the rows stop. */
const EDGE = 44;
export const COUNT = legStitches + EDGE * 2;
for (let i = 0; i < EDGE * 2; i++) {
  stitches.push({
    row: WRIST,
    back: i < EDGE,
    angle: ((i % EDGE) + 0.5) / EDGE,
    from: 0,
    to: 0,
    flat: 0,
    half: 0,
    column: -1,
    yarn: Yarn.Trim,
    shade: hash(i * 3.7),
  });
}

/** Four vectors for each stitch: corner, across, along, and one spare number in each. */
export const STRIDE = 16;
/** Mouth cloth: two sheets and a tongue, as a grid of points and normals. */
export const SHEET = { across: 13, along: 13 };

const X = 0,
  Y = 1,
  Z = 2;

const flatAt = (angle: number) =>
  1 - (2 / Math.PI) * Math.acos(Math.max(-1, Math.min(1, Math.cos(angle))));

/** Turns a pose into positions. Reuses its own arrays, so one instance serves one sock. */
export class Cloth {
  readonly stitch = new Float32Array(COUNT * STRIDE);
  readonly buttons = new Float32Array(2 * 9);
  readonly sheets = [0, 1, 2].map(() => new Float32Array(SHEET.across * SHEET.along * 3));
  readonly rows = Math.max(backRings.length, frontRings.length);
  // Per row and half: centre, side axis, back axis, forward axis, width, depths, fill, turn.
  private readonly frames = [0, 1].map(() => new Float32Array(this.rows * 20));
  private readonly out = new Float32Array(3);
  private readonly hinge = new Float32Array(6);
  /** No two socks are sewn the same way round. */
  constructor(private readonly odd = false) {}

  private frame(pose: Pose, target: Float32Array, o: number, ring: Ring) {
    const { at, side, back, fill } = pose;
    const x = Math.min(NODES - 1.0001, Math.max(0, ring.along / SPACING));
    const i = Math.floor(x);
    const f = x - i;
    const a = Math.max(0, i - 1) * 3,
      b = i * 3,
      c = (i + 1) * 3,
      d = Math.min(NODES - 1, i + 2) * 3;
    const f2 = f * f,
      f3 = f2 * f;
    const w0 = -0.5 * f3 + f2 - 0.5 * f,
      w1 = 1.5 * f3 - 2.5 * f2 + 1,
      w2 = -1.5 * f3 + 2 * f2 + 0.5 * f,
      w3 = 0.5 * f3 - 0.5 * f2;
    const v0 = -1.5 * f2 + 2 * f - 0.5,
      v1 = 4.5 * f2 - 5 * f,
      v2 = -4.5 * f2 + 4 * f + 0.5,
      v3 = 1.5 * f2 - f;
    let tl = 0,
      bt = 0,
      bl = 0;
    for (let k = 0; k < 3; k++) {
      target[o + k] = at[a + k] * w0 + at[b + k] * w1 + at[c + k] * w2 + at[d + k] * w3;
      const t = at[a + k] * v0 + at[b + k] * v1 + at[c + k] * v2 + at[d + k] * v3;
      target[o + 9 + k] = t;
      tl += t * t;
      target[o + 3 + k] = mix(side[b + k], side[c + k], f);
      target[o + 6 + k] = mix(back[b + k], back[c + k], f);
    }
    tl = 1 / (Math.sqrt(tl) || 1);
    for (let k = 0; k < 3; k++) {
      target[o + 9 + k] *= tl;
      bt += target[o + 9 + k] * target[o + 3 + k];
    }
    for (let k = 0; k < 3; k++) {
      target[o + 3 + k] -= bt * target[o + 9 + k];
      bl += target[o + 3 + k] ** 2;
    }
    bl = 1 / (Math.sqrt(bl) || 1);
    for (let k = 0; k < 3; k++) target[o + 3 + k] *= bl;
    // back = side x forward
    const bx = target[o + 3],
      by = target[o + 4],
      bz = target[o + 5],
      tx = target[o + 9],
      ty = target[o + 10],
      tz = target[o + 11];
    target[o + 6] = by * tz - bz * ty;
    target[o + 7] = bz * tx - bx * tz;
    target[o + 8] = bx * ty - by * tx;
    target[o + 12] = ring.wide;
    target[o + 13] = ring.deep;
    target[o + 14] = mix(fill[i], fill[i + 1], f);
    target[o + 15] = ring.along;
  }

  /** A point on the cloth: half 0 is the back, 1 the front; lift moves it off the surface. */
  private point(
    half: number,
    row: number,
    angle: number,
    lift: number,
    out: Float32Array,
    o: number,
    across = flatAt(angle),
  ) {
    const f = this.frames[half];
    const i = row * 20;
    const wide = f[i + 12],
      deep = f[i + 13],
      full = f[i + 14],
      along = f[i + 15];
    const c = Math.cos(angle),
      s = Math.sin(angle);
    // An empty sock lies flat: the same length of cloth, spread sideways.
    const flat = 1 - across * across;
    const sign = s < 0 ? -1 : 1;
    const empty = 1 - full;
    const fold =
      (Math.sin(along * 7.3 + across * 2.1 + 0.6) +
        0.7 * Math.sin(along * 12.7 - across * 3.4 + 2.2)) *
      0.028 *
      empty *
      flat;
    const x = mix(wide * 1.32 * across, wide * c, full);
    const y = mix(sign * deep * 0.4 * Math.sqrt(flat) + fold, deep * s, full);
    // Lifting happens along the outline's own normal, near enough for one yarn's thickness.
    const nx = mix(across * across * across, c, full),
      ny = mix(sign * Math.sqrt(flat), s, full);
    const nl = lift / (Math.hypot(nx, ny) || 1);
    const u = x + nx * nl,
      v = y + ny * nl;
    let px = f[i] + f[i + 3] * u + f[i + 6] * v,
      py = f[i + 1] + f[i + 4] * u + f[i + 7] * v,
      pz = f[i + 2] + f[i + 5] * u + f[i + 8] * v;
    const turn = f[i + 16];
    if (turn) {
      // Turn about the line through the corners of the mouth.
      const h = this.hinge;
      const dx = px - h[0],
        dy = py - h[1],
        dz = pz - h[2];
      const kx = h[3],
        ky = h[4],
        kz = h[5];
      const cos = Math.cos(turn),
        sin = Math.sin(turn);
      const dot = (kx * dx + ky * dy + kz * dz) * (1 - cos);
      px = h[0] + dx * cos + (ky * dz - kz * dy) * sin + kx * dot;
      py = h[1] + dy * cos + (kz * dx - kx * dz) * sin + ky * dot;
      pz = h[2] + dz * cos + (kx * dy - ky * dx) * sin + kz * dot;
    }
    out[o] = px;
    out[o + 1] = py;
    out[o + 2] = pz;
  }

  shape(pose: Pose) {
    [backRings, frontRings].forEach((rings, half) => {
      const f = this.frames[half];
      for (let row = 0; row < rings.length; row++) {
        this.frame(pose, f, row * 20, rings[row]);
        const ramp = smooth(WRIST - 4, WRIST + 4, row);
        f[row * 20 + 16] = ramp * (half ? -pose.lower : pose.upper);
      }
    });
    const w = WRIST * 20;
    const f = this.frames[0];
    for (let k = 0; k < 6; k++) this.hinge[k] = f[w + k];

    const o = this.out;
    const s = this.stitch;
    for (let i = 0; i < legStitches; i++) {
      const { row, back, angle, from, to, flat, half: apart } = stitches[i];
      const half = back ? 0 : 1;
      const j = i * STRIDE;
      this.point(half, row, angle, 0, s, j, flat);
      this.point(half, row, to, 0, o, 0, flat + apart);
      const rx = o[X],
        ry = o[Y],
        rz = o[Z];
      this.point(half, row, from, 0, o, 0, flat - apart);
      s[j + 4] = rx - o[X];
      s[j + 5] = ry - o[Y];
      s[j + 6] = rz - o[Z];
      this.point(half, row + 1, angle, 0, o, 0, flat);
      s[j + 8] = o[X] - s[j];
      s[j + 9] = o[Y] - s[j + 1];
      s[j + 10] = o[Z] - s[j + 2];
    }
    this.edges();
    this.mouth(pose);
    this.sew(pose);
  }

  /** The outline of a lip from one corner of the mouth around the front to the other. */
  private lip(half: number, t: number, lift: number, out: Float32Array, o: number) {
    const rings = half ? frontRings : backRings;
    const last = rings.length - 1 - WRIST;
    const u = t * 2 * last;
    const near = u <= last;
    const x = near ? u : 2 * last - u;
    const i = Math.min(last - 1, Math.floor(x));
    const f = x - i;
    const angle = near ? 0 : half ? -Math.PI : Math.PI;
    const a = this.scratch;
    this.point(half, WRIST + i, angle, lift, a, 0);
    this.point(half, WRIST + i + 1, angle, lift, a, 3);
    for (let k = 0; k < 3; k++) out[o + k] = mix(a[k], a[3 + k], f);
  }
  private readonly scratch = new Float32Array(12);
  private readonly lipAt = new Float32Array((EDGE + 1) * 3);
  private readonly lipIn = new Float32Array((EDGE + 1) * 3);

  private edges() {
    const s = this.stitch;
    for (let half = 0; half < 2; half++) {
      for (let i = 0; i <= EDGE; i++) {
        this.lip(half, i / EDGE, 0.012, this.lipAt, i * 3);
        this.lip(half, i / EDGE, -0.09, this.lipIn, i * 3);
      }
      const up = half ? -1 : 1;
      for (let i = 0; i < EDGE; i++) {
        const j = (legStitches + half * EDGE + i) * STRIDE;
        const a = i * 3;
        for (let k = 0; k < 3; k++) {
          const across = this.lipAt[a + k] - this.lipIn[a + k];
          s[j + k] = this.lipAt[a + k] - across * 0.45;
          s[j + 4 + k] = across * 1.05 * up;
          s[j + 8 + k] = this.lipAt[a + 3 + k] - this.lipAt[a + k];
        }
      }
    }
  }

  private mouth(pose: Pose) {
    const { across, along } = SHEET;
    const a = this.scratch;
    for (let half = 0; half < 2; half++) {
      const rings = half ? frontRings : backRings;
      const last = rings.length - 1 - WRIST;
      const sheet = this.sheets[half];
      for (let j = 0; j < along; j++) {
        const r = 0.06 + (j / (along - 1)) * (last - 0.06);
        const i = Math.min(last - 1, Math.floor(r));
        const f = r - i;
        const far = half ? -Math.PI : Math.PI;
        // The edge of the felt tucks under the crocheted lip.
        this.point(half, WRIST + i, 0, -0.065, a, 0);
        this.point(half, WRIST + i + 1, 0, -0.065, a, 3);
        this.point(half, WRIST + i, far, -0.065, a, 6);
        this.point(half, WRIST + i + 1, far, -0.065, a, 9);
        for (let k = 0; k < across; k++) {
          const u = k / (across - 1);
          const o = (j * across + k) * 3;
          for (let c = 0; c < 3; c++)
            sheet[o + c] = mix(mix(a[c], a[3 + c], f), mix(a[6 + c], a[9 + c], f), u);
        }
      }
    }
    // The tongue lies on the lower sheet and lifts a little as the jaw moves.
    const lower = this.sheets[1];
    const upper = this.sheets[0];
    const tongue = this.sheets[2];
    for (let j = 0; j < along; j++) {
      // Rows crowd towards the tip, where the outline turns.
      const t = 1 - Math.pow(1 - j / (along - 1), 2);
      const reach = 0.1 + t * 0.64;
      const width =
        0.44 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, (t - 0.55) / 0.45), 2.2)));
      const r = reach * (along - 1);
      const i = Math.min(along - 2, Math.floor(r));
      const f = r - i;
      for (let k = 0; k < across; k++) {
        const u = 0.5 + (k / (across - 1) - 0.5) * width;
        const c = u * (across - 1);
        const q = Math.min(across - 2, Math.floor(c));
        const g = c - q;
        const o = (j * across + k) * 3;
        const u2 = Math.abs((k / (across - 1)) * 2 - 1);
        // Full in the middle of each side, with a stitched crease between them.
        const crown =
          0.035 + 0.05 * Math.sqrt(Math.max(0, 1 - u2 * u2)) - 0.03 * Math.exp(-u2 * u2 * 60);
        const rise = (crown + pose.tongue * t * t) * smooth(0, 0.2, t + 0.05);
        for (let d = 0; d < 3; d++) {
          const at = (sheet: Float32Array) =>
            mix(
              mix(sheet[(i * across + q) * 3 + d], sheet[(i * across + q + 1) * 3 + d], g),
              mix(
                sheet[((i + 1) * across + q) * 3 + d],
                sheet[((i + 1) * across + q + 1) * 3 + d],
                g,
              ),
              f,
            );
          const base = at(lower);
          this.gap[d] = at(upper) - base;
          tongue[o + d] = base;
        }
        // Rise towards the other jaw, but never through it.
        const g0 = this.gap;
        const open = Math.hypot(g0[0], g0[1], g0[2]);
        const h = Math.min(rise, open * 0.6) / (open || 1);
        for (let d = 0; d < 3; d++) tongue[o + d] += g0[d] * h;
      }
    }
  }
  private readonly gap = new Float32Array(3);

  private sew(pose: Pose) {
    const b = this.buttons;
    for (let i = 0; i < 2; i++) {
      const angle = Math.PI / 2 + (i ? 0.72 : -0.74) * (this.odd ? -1 : 1);
      const row = WRIST + (i ? 4 : 5);
      const a = this.scratch;
      this.point(0, row, angle, 0.095, a, 0);
      this.point(0, row + 1, angle, 0.095, a, 3);
      this.point(0, row, angle + 0.2, 0.095, a, 6);
      const o = i * 9;
      const f = [a[3] - a[0], a[4] - a[1], a[5] - a[2]];
      const s = [a[6] - a[0], a[7] - a[1], a[8] - a[2]];
      const fl = Math.hypot(f[0], f[1], f[2]) || 1;
      const sl = Math.hypot(s[0], s[1], s[2]) || 1;
      for (let k = 0; k < 3; k++) {
        f[k] /= fl;
        s[k] /= sl;
      }
      let n = [f[1] * s[2] - f[2] * s[1], f[2] * s[0] - f[0] * s[2], f[0] * s[1] - f[1] * s[0]];
      const lx = pose.lean[i * 2],
        ly = pose.lean[i * 2 + 1];
      // With a hand inside, the buttons look forward; on an empty sock they lie flat.
      const turn = 0.12 + 0.62 * pose.fill[18];
      n = n.map((v, k) => v + s[k] * lx + f[k] * (ly + turn));
      for (let k = 0; k < 3; k++) a[k] += f[k] * turn * -0.02 + n[k] * turn * (i ? 0.05 : 0.07);
      const nl = Math.hypot(n[0], n[1], n[2]) || 1;
      n = n.map((v) => v / nl);
      const d = f[0] * n[0] + f[1] * n[1] + f[2] * n[2];
      const up = f.map((v, k) => v - n[k] * d);
      const ul = Math.hypot(up[0], up[1], up[2]) || 1;
      for (let k = 0; k < 3; k++) {
        b[o + k] = a[k];
        b[o + 3 + k] = n[k];
        b[o + 6 + k] = up[k] / ul;
      }
    }
  }

  /** Where the strands on top of the head start, and which way they point. */
  root(i: number, at: Float32Array, direction: Float32Array) {
    const t = i / (STRANDS - 1) - 0.5;
    const row = WRIST + ((i * 5) % 3);
    const angle = Math.PI / 2 + t * 0.95;
    const a = this.scratch;
    this.point(0, row, angle, 0, a, 0);
    this.point(0, row, angle, 0.1, a, 3);
    for (let k = 0; k < 3; k++) {
      at[k] = a[k];
      direction[k] = (a[3 + k] - a[k]) / 0.1;
    }
  }
}
