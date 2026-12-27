// Keep time even where the hand stopped. A pause can be the part a person meant.
export type Mark = { t: number; x: number; y: number };
export type Take = Mark[];
export const names = ['bori', 'pip', 'kit'] as const;
export type Role = (typeof names)[number];
export const clamp = (x: number, lo = 0, hi = 1) => Math.max(lo, Math.min(x, hi));
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;
export const end = (take: Take) => take[take.length - 1].t;
export const smooth = (t: number) => t * t * (3 - 2 * t);

// A resting paw, a tiny hesitation and two arcs. Only the example uses key poses.
const keys = [
  [0, 0.34, 0.1],
  [0.32, 0.31, 0.067],
  [0.57, 0.69, 0.59],
  [0.86, 0.76, 0.68],
  [1.13, 0.77, 0.67],
  [1.47, 0.34, 0.98],
  [1.79, 0.96, 0.78],
  [2.11, 0.34, 0.99],
  [2.48, 0.87, 0.8],
  [2.78, 0.73, 0.85],
  [3.02, 0.79, 0.69],
  [3.47, 0.35, 0.12],
  [3.73, 0.34, 0.1],
];
export const sample: Take = [];
for (let i = 0; i < keys.length - 1; i++) {
  const [t, x, y] = keys[i],
    [t1, x1, y1] = keys[i + 1];
  for (let j = 0; j < 10; j++) {
    const w = j / 10,
      u = smooth(w);
    sample.push({
      t: mix(t, t1, w),
      x: mix(x, x1, u),
      y: mix(y, y1, u) + 0.1 * Math.sin(Math.PI * u) * Math.abs(x1 - x),
    });
  }
}
const [t, x, y] = keys[keys.length - 1];
sample.push({ t, x, y });

// A recording preserves exact event times until sharing. Resample against
// wall time for a compact, portable link independent of screen resolution.
export function at(take: Take, seconds: number) {
  if (seconds <= take[0].t) return take[0];
  if (seconds >= end(take)) return take[take.length - 1];
  let lo = 0,
    hi = take.length - 1;
  while (hi - lo > 1) {
    const i = (hi + lo) >> 1;
    if (take[i].t > seconds) hi = i;
    else lo = i;
  }
  const a = take[lo],
    b = take[hi],
    u = (seconds - a.t) / (b.t - a.t);
  return { t: seconds, x: mix(a.x, b.x, u), y: mix(a.y, b.y, u) };
}

export function encode(take: Take, role: Role) {
  const ms = Math.round(end(take) * 1000);
  const n = Math.min(600, Math.max(3, Math.ceil(ms / 24)));
  const bytes = [names.indexOf(role), ms >> 8, ms & 255];
  for (let i = 0; i < n; i++) {
    const p = at(take, (end(take) * i) / (n - 1));
    bytes.push(Math.round(clamp(p.x) * 255), Math.round(clamp(p.y) * 255));
  }
  return (
    '#wave=' +
    btoa(String.fromCharCode(...bytes))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replace(/=+$/, '')
  );
}
export function decode(hash: string) {
  if (!/^#wave=[A-Za-z0-9_-]{12,1604}$/.test(hash)) return;
  try {
    const bytes = Uint8Array.from(
      atob(hash.slice(6).replaceAll('-', '+').replaceAll('_', '/')),
      (s) => s.charCodeAt(0),
    );
    const role = names[bytes[0]],
      seconds = (bytes[1] * 256 + bytes[2]) / 1000,
      n = (bytes.length - 3) / 2;
    if (!role || !Number.isInteger(n) || n < 3 || seconds < 0.05 || seconds > 14) return;
    const take = Array.from({ length: n }, (_, i) => ({
      t: (seconds * i) / (n - 1),
      x: bytes[3 + i * 2] / 255,
      y: bytes[4 + i * 2] / 255,
    }));
    return { role, take };
  } catch {
    return;
  }
}

export const bodies = {
  bori: {
    shoulder: 0.69,
    height: 1.72,
    arm: 0.75,
    forearm: 0.9,
    head: 2.82,
    lag: 0.112,
    weight: 1,
  },
  pip: {
    shoulder: 0.89,
    height: 1.53,
    arm: 0.46,
    forearm: 0.7,
    head: 2.52,
    lag: 0.058,
    weight: 0.84,
  },
  kit: {
    shoulder: 0.79,
    height: 1.67,
    arm: 0.63,
    forearm: 0.78,
    head: 2.73,
    lag: 0.04,
    weight: 1.18,
  },
};

// Planar two-link IK in a shoulder plane. Only the robot has hard elbow stops.
export function pose(role: Role, take: Take, seconds: number) {
  const b = bodies[role],
    metal = role === 'kit';
  const p = at(take, seconds),
    old = at(take, seconds - b.lag),
    settle = at(take, seconds - b.lag * 2.8);
  const dx = p.x - old.x,
    dy = p.y - old.y;
  const effort = (old.y - 0.35) / b.weight;
  const bend = metal ? 0.065 : 0.155;
  const turn = clamp(bend * (old.x - 0.1) + 0.13 * dx, -0.12, 0.26);
  const lift = (metal ? 0.085 : 0.19) * effort + 0.12 * (old.y - settle.y);
  const shoulderX = -b.shoulder - 0.14 * old.x,
    shoulderY = b.height + lift - turn * b.shoulder;
  const x = -0.36 - p.x * 1.44,
    y = -0.61 + p.y * 2.21;
  const u = b.arm,
    v = b.forearm;
  const reach = Math.hypot(x, y) * ((u + v) / 1.65);
  const cos = (reach * reach - u * u - v * v) / (2 * u * v);
  const elbowAngle = clamp(Math.acos(clamp(cos, -1, 1)), metal ? 0.32 : 0.04, metal ? 1.78 : 2.28);
  const angle = Math.atan2(y, -x);
  const upper = angle - Math.atan2(v * Math.sin(elbowAngle), u + v * Math.cos(elbowAngle));
  const elbowX = shoulderX - u * Math.cos(upper),
    elbowY = shoulderY + u * Math.sin(upper);
  const fore = upper + elbowAngle;
  const pawX = elbowX - v * Math.cos(fore),
    pawY = elbowY + v * Math.sin(fore);
  const headAngle = metal
    ? -0.08 + 0.12 * old.y
    : turn * 1.05 - 0.22 * (old.y - settle.y) + 0.08 * (0.52 - old.y);
  const blinkCenter = 0.36 * end(take);
  const blink = 1 - 0.93 * Math.exp(-(((seconds - blinkCenter) / 0.063) ** 2));
  return {
    shoulderX,
    shoulderY,
    elbowX,
    elbowY,
    pawX,
    pawY,
    fore,
    turn,
    lift,
    headAngle,
    blink,
    look: p.x,
    focus: p.y,
    ear: clamp(0.71 * (old.y - settle.y) - 0.83 * dx - 0.35 * dy, -0.65, 0.65),
    swing: clamp((old.x - settle.x) * 0.48 + (old.y - settle.y) * 0.42, -0.4, 0.4),
    tilt: clamp(0.11 + 0.7 * dx + 0.05 * dy, -0.28, 0.42),
  };
}
export type Pose = ReturnType<typeof pose>;
