// The little geometry this scene needs. Vectors are plain triples, rotations are unit quaternions.
export type V3 = [number, number, number];
export type Quat = [number, number, number, number];

export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const long = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3): V3 => mul(a, 1 / (long(a) || 1));
export const between = (a: V3, b: V3, t: number): V3 => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];
/** a + b * k */
export const along = (a: V3, b: V3, k: number): V3 => [
  a[0] + b[0] * k,
  a[1] + b[1] * k,
  a[2] + b[2] * k,
];

export const REST: Quat = [0, 0, 0, 1];
export const turn = (axis: V3, angle: number): Quat => {
  const s = Math.sin(angle / 2);
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
};
/** First b, then a. */
export const then = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
export const back = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];
export const spin = (q: Quat, v: V3): V3 => {
  const u: V3 = [q[0], q[1], q[2]];
  const t = mul(cross(u, v), 2);
  return add(along(v, t, q[3]), cross(u, t));
};
/** The shortest rotation that carries one direction onto another. */
export const swing = (from: V3, to: V3): Quat => {
  const a = unit(from),
    b = unit(to);
  const d = dot(a, b);
  if (d < -0.9999)
    return turn(unit(cross(a, Math.abs(a[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])), Math.PI);
  const c = cross(a, b);
  const q: Quat = [c[0], c[1], c[2], 1 + d];
  const n = Math.hypot(...q);
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
};
export const blend = (a: Quat, b: Quat, t: number): Quat => {
  const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  const q: Quat = [
    mix(a[0], b[0] * s, t),
    mix(a[1], b[1] * s, t),
    mix(a[2], b[2] * s, t),
    mix(a[3], b[3] * s, t),
  ];
  const n = Math.hypot(...q);
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
};
/** Turns something that looks along +z so that it looks along `ahead` with its top near `up`. */
export const facing = (ahead: V3, up: V3 = [0, 1, 0]): Quat => {
  const z = unit(ahead),
    x = unit(cross(up, z)),
    y = cross(z, x);
  const t = x[0] + y[1] + z[2];
  if (t > 0) {
    const s = Math.sqrt(t + 1) * 2;
    return [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4];
  }
  if (x[0] > y[1] && x[0] > z[2]) {
    const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2;
    return [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s];
  }
  if (y[1] > z[2]) {
    const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2;
    return [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s];
  }
  const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2;
  return [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s];
};

/** A number that chases a goal with some weight behind it. */
export class Spring {
  speed = 0;
  constructor(
    public at: number,
    private readonly pull: number,
    private readonly calm = 1,
  ) {}
  step(goal: number, seconds: number, pull = this.pull) {
    // Small fixed steps keep stiff springs stable when frames are late.
    for (let left = seconds; left > 1e-5; left -= 1 / 120) {
      const dt = Math.min(left, 1 / 120);
      this.speed += ((goal - this.at) * pull * pull - 2 * this.calm * pull * this.speed) * dt;
      this.at += this.speed * dt;
    }
    return this.at;
  }
}
export class Spring3 {
  readonly parts: [Spring, Spring, Spring];
  constructor(at: V3, pull: number, calm = 1) {
    this.parts = [
      new Spring(at[0], pull, calm),
      new Spring(at[1], pull, calm),
      new Spring(at[2], pull, calm),
    ];
  }
  get at(): V3 {
    return [this.parts[0].at, this.parts[1].at, this.parts[2].at];
  }
  get speed(): V3 {
    return [this.parts[0].speed, this.parts[1].speed, this.parts[2].speed];
  }
  step(goal: V3, seconds: number, pull?: number): V3 {
    this.parts.forEach((part, i) => part.step(goal[i], seconds, pull));
    return this.at;
  }
  /** Moves it without touching its speed. */
  shift(at: V3) {
    this.parts.forEach((part, i) => (part.at = at[i]));
  }
}
