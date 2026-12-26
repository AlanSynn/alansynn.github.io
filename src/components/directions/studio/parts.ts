// Measurements taken from published MotionSmith material.
//
// The linkage and the paths come from the recommendations dialog at 2:03 in the
// demo film. Its link lengths, solved as a four-bar, trace the blue curve shown
// there to within about a pixel, so the motion on this page is that linkage's own.
// The cams are the outlines on Tom's blueprint (2:05) and Marc's templates (2:19),
// read every six degrees and divided by their smallest radius.

export type Point = [number, number];

/** The motion Tom drew for the hand, in the units of that dialog. */
export const drawn: Point[] = [
  [245.0, 350.0],
  [271.2, 344.1],
  [298.5, 332.4],
  [312.1, 323.4],
  [319.1, 310.8],
  [327.0, 280.3],
  [330.8, 250.6],
  [332.7, 220.6],
  [334.0, 190.6],
  [334.8, 160.8],
  [335.8, 130.8],
  [338.4, 104.5],
  [339.6, 107.3],
  [343.6, 137.1],
  [345.9, 166.8],
  [347.0, 196.8],
  [345.5, 226.8],
  [340.9, 256.4],
  [332.9, 285.2],
  [319.9, 312.0],
  [313.6, 322.3],
  [301.0, 331.1],
  [274.0, 343.3],
];

export const linkage = {
  crank: [166.8, 126.9] as Point,
  rocker: [29.6, 167.5] as Point,
  r2: 66.8,
  r3: 303.9,
  r4: 354.6,
  u: 187.1,
  v: -96.7,
};
export const arc = { centre: [237.3, 216.9] as Point, radius: 142.4, from: -73, to: 113 };
export const line = { x: 320.5, top: 106, bottom: 389 };

/** Radius against angle, counterclockwise from the right. Turned clockwise, each one climbs gently. */
export const cams = {
  tom: [
    1.002, 1.004, 1.017, 1.047, 1.097, 1.165, 1.248, 1.34, 1.437, 1.529, 1.612, 1.68, 1.731, 1.761,
    1.775, 1.778, 1.777, 1.778, 1.778, 1.778, 1.777, 1.777, 1.777, 1.776, 1.776, 1.774, 1.721,
    1.529, 1.26, 1.061, 1.005, 1.002, 1.003, 1.002, 1.002, 1.002, 1.002, 1.002, 1.001, 1.001, 1.001,
    1.002, 1.002, 1.002, 1.001, 1.002, 1.0, 1.001, 1.0, 1.0, 1.001, 1.001, 1.0, 1.0, 1.0, 1.001,
    1.0, 1.001, 1.002, 1.002,
  ],
  arm: [
    2.269, 2.284, 2.297, 2.304, 2.308, 2.312, 2.315, 2.318, 2.304, 2.116, 1.697, 1.289, 1.05, 1.005,
    1.001, 1.0, 1.001, 1.003, 1.005, 1.007, 1.01, 1.014, 1.02, 1.026, 1.033, 1.041, 1.048, 1.055,
    1.061, 1.066, 1.071, 1.076, 1.077, 1.076, 1.073, 1.067, 1.059, 1.051, 1.043, 1.033, 1.024,
    1.017, 1.01, 1.006, 1.007, 1.028, 1.067, 1.138, 1.244, 1.361, 1.493, 1.638, 1.866, 1.991, 2.053,
    2.107, 2.173, 2.213, 2.236, 2.254,
  ],
  leg: [
    1.457, 1.5, 1.527, 1.547, 1.554, 1.56, 1.565, 1.569, 1.572, 1.577, 1.581, 1.587, 1.593, 1.619,
    1.681, 1.648, 1.493, 1.313, 1.152, 1.081, 1.073, 1.073, 1.072, 1.071, 1.07, 1.07, 1.07, 1.07,
    1.07, 1.069, 1.066, 1.061, 1.055, 1.046, 1.037, 1.03, 1.025, 1.02, 1.016, 1.012, 1.009, 1.006,
    1.005, 1.001, 1.0, 1.0, 1.0, 1.0, 1.001, 1.001, 1.002, 1.008, 1.024, 1.053, 1.095, 1.152, 1.215,
    1.279, 1.343, 1.404,
  ],
};

/** Read a closed outline at any angle in degrees. */
export function radius(outline: ArrayLike<number>, degrees: number) {
  const n = outline.length,
    t = ((((degrees / 360) % 1) + 1) % 1) * n,
    i = Math.floor(t);
  return outline[i] + (outline[(i + 1) % n] - outline[i]) * (t - i);
}

/** Where the linkage holds the hand when its crank stands at `turn` radians. */
export function solve(turn: number) {
  const { crank, rocker, r2, r3, r4, u, v } = linkage;
  const a: Point = [crank[0] + r2 * Math.cos(turn), crank[1] + r2 * Math.sin(turn)];
  const dx = rocker[0] - a[0],
    dy = rocker[1] - a[1],
    d = Math.hypot(dx, dy);
  const along = (r3 * r3 - r4 * r4 + d * d) / (2 * d),
    off = Math.sqrt(r3 * r3 - along * along);
  const b: Point = [a[0] + (dx * along + dy * off) / d, a[1] + (dy * along - dx * off) / d];
  const x = (b[0] - a[0]) / r3,
    y = (b[1] - a[1]) / r3;
  const hand: Point = [a[0] + x * u - y * v, a[1] + y * u + x * v];
  return { a, b, hand };
}

/** Angle of the big gear, `t` turns in: there and back at one speed. */
export function gearAngle(t: number) {
  const s = 1 - Math.abs(((((t * 2) % 2) + 2) % 2) - 1);
  return ((arc.to + (arc.from - arc.to) * s) * Math.PI) / 180;
}
/** Where each machine holds the hand, `t` turns in. */
export const holds: Record<'bars' | 'gears' | 'cam', (t: number) => Point> = {
  bars: (t) => solve(-t * 2 * Math.PI).hand,
  gears: (t) => {
    const a = gearAngle(t);
    return [arc.centre[0] + arc.radius * Math.cos(a), arc.centre[1] + arc.radius * Math.sin(a)];
  },
  cam: (t) => [
    line.x,
    line.bottom - ((radius(cams.tom, 90 + 360 * t) - 1) / 0.778) * (line.bottom - line.top),
  ],
};

// Server-rendered diagrams and the running animation share one pose.
export const firstTurn = 0.06;
export function pose(t: number) {
  const { a, b, hand } = solve(-t * 2 * Math.PI);
  const big = (gearAngle(t) * 180) / Math.PI;
  return {
    a,
    b,
    hands: { bars: hand, gears: holds.gears(t), cam: holds.cam(t) },
    big,
    small: 18 - (big * 24) / 10,
    disc: 360 * t,
  };
}

/** A smooth closed path through points. */
export function closed(points: Point[]) {
  const n = points.length,
    at = (i: number) => points[(i + n) % n],
    f = (v: number) => v.toFixed(2);
  let d = `M${f(at(0)[0])} ${f(at(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const [p, q, r, s] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${f(q[0] + (r[0] - p[0]) / 6)} ${f(q[1] + (r[1] - p[1]) / 6)} ${f(r[0] - (s[0] - q[0]) / 6)} ${f(r[1] - (s[1] - q[1]) / 6)} ${f(r[0])} ${f(r[1])}`;
  }
  return d + 'Z';
}

/** An open hand of cut paper. 100 wide, the wrist ends at (50, 124). */
const fingers =
  'M31 124V96C24 88 14 77 7 66C3 58 11 51 18 57L31 68L25 27C24 17 36 15 38 25L44 55L45 12C45 2 58 2 58 12L60 54L69 20C71 10 83 13 81 23L74 60L86 41C91 33 101 38 97 47L82 86C79 93 74 98 71 103V124';
export const hand = fingers + 'Z';

// Keep a single, closed cutting line from the fingertips to the elbow.
// In millimetres the paper arm is 12 wide and the pivot is 88 from the top.
const scale = 0.36;
const elbow = 88 / scale;
const half = 6 / scale;
export const paperArm = {
  d: fingers + `H${50 + half}V${elbow}A${half} ${half} 0 0 1 ${50 - half} ${elbow}V124Z`,
  transform: `translate(${-50 * scale} -88) scale(${scale})`,
};
