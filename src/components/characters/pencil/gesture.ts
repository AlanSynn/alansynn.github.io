import { bori, leadPoints, type Joint, type Mark, type Point } from './bori';

export type Sample = Point & { t: number };
export type Matrix = [number, number, number, number, number, number];
export type Frame = { matrices: Record<string, Matrix>; grip: Point; outline?: string };
export interface Character {
  marks: Mark[];
  groundOffset?: number;
  choose: (where: Point) => void;
  pose: (at: (lag: number) => Point, blink: number) => Frame;
}

export function transform(
  x: number,
  y: number,
  angle: number,
  dx = 0,
  dy = 0,
  sx = 1,
  sy = 1,
): Matrix {
  const c = Math.cos(angle),
    s = Math.sin(angle);
  return [
    c * sx,
    s * sx,
    -s * sy,
    c * sy,
    x + dx - x * c * sx + y * s * sy,
    y + dy - x * s * sx - y * c * sy,
  ];
}
export function move(m: Matrix, p: Point): Point {
  return { x: m[0] * p.x + m[2] * p.y + m[4], y: m[1] * p.x + m[3] * p.y + m[5] };
}
function compose([a, b, c, d, x, y]: Matrix, [e, f, g, h, u, v]: Matrix): Matrix {
  return [
    a * e + c * f,
    b * e + d * f,
    a * g + c * h,
    b * g + d * h,
    a * u + c * v + x,
    b * u + d * v + y,
  ];
}

export function rabbit(long = false): Character {
  let lead: Joint = 'paw';
  return {
    marks: bori,
    choose(where) {
      const distance = (key: Joint) =>
        Math.hypot(leadPoints[key].x - where.x, leadPoints[key].y - where.y);
      lead = (Object.keys(leadPoints) as Joint[]).sort((a, b) => distance(a) - distance(b))[0];
    },
    pose(at, blink) {
      const hub = at(lead === 'body' ? 0 : 42);
      const aim = at(0);
      const nod = at(lead === 'head' ? 0 : 61);
      const ear = at(lead === 'ear' ? 0 : long ? 148 : 109);
      const flap = at(lead === 'flap' ? 0 : long ? 185 : 139);
      const weight = at(lead === 'bag' ? 0 : 213);
      const body = transform(
        252,
        495,
        hub.x * 0.0014 - hub.y * 0.00065,
        hub.x * 0.035,
        0,
        1 + hub.y * 0.00043,
        1 - hub.y * 0.00067,
      );
      const lean = lead === 'paw' ? Math.max(0, -nod.y) * 0.24 : 0;
      const head = compose(
        body,
        transform(
          240,
          341,
          nod.x * 0.001 + nod.y * 0.0018,
          lead === 'head' ? nod.x * 0.26 : lean,
          lead === 'head' ? nod.y * 0.26 : 0,
        ),
      );
      // Lengthen the arm only along the shoulder-to-wrist line. The paw
      // keeps its shape and finishes each wave a little after the arm.
      const reach = lead === 'paw' ? aim : hub;
      const dx = reach.x * (lead === 'paw' ? 0.43 : 0.11),
        dy = reach.y * (lead === 'paw' ? 0.84 : 0.25);
      const x = -96 + dx,
        y = -67 + dy;
      const arm = compose(
        transform(181, 380, Math.atan2(y, x), 0, 0, Math.hypot(x, y) / Math.hypot(96, 67), 1),
        transform(181, 380, -Math.atan2(-67, -96)),
      );
      const tilt = lead === 'paw' ? aim.x * 0.003 + at(55).x * 0.0045 : -hub.y * 0.002;
      const matrices: Record<string, Matrix> = {
        fixed: [1, 0, 0, 1, 0, 0],
        body,
        head,
        eyes: compose(head, transform(237, 238, 0, 0, 0, 1, blink)),
        ear: compose(
          head,
          transform(
            200,
            172,
            (lead === 'ear' ? aim.x * 0.005 : 0) + (nod.x - ear.x) * 0.0035 - ear.y * 0.002,
            0,
            0,
            1,
            (long ? 1.22 : 1) - (lead === 'ear' ? 0.0019 * aim.y : 0),
          ),
        ),
        flap: compose(
          head,
          transform(
            312,
            148,
            (lead === 'flap' ? aim.y * 0.006 : 0) + (flap.y - nod.y) * 0.0038 + flap.x * 0.002,
            0,
            0,
            long ? 1.13 : 1,
            long ? 1.2 : 1,
          ),
        ),
        arm: compose(body, arm),
        paw: compose(body, transform(85, 313, tilt, dx, dy)),
        bag: compose(
          body,
          transform(
            324,
            394,
            (hub.x - weight.x) * 0.004 - weight.y * 0.0028 - (lead === 'bag' ? aim.x * 0.006 : 0),
            lead === 'bag' ? aim.x * 0.2 : 0,
            lead === 'bag' ? aim.y * 0.29 : weight.y * 0.061,
          ),
        ),
      };
      return { matrices, grip: move(matrices[lead], leadPoints[lead]) };
    },
  };
}

export const greeting: Sample[] = [
  { t: 0, x: 0, y: 0 },
  { t: 220, x: -38, y: 49 },
  { t: 516, x: 67, y: -76 },
  { t: 786, x: -39, y: -48 },
  { t: 993, x: 48, y: -71 },
  { t: 1350, x: 6, y: -2 },
  { t: 1510, x: 0, y: 0 },
];
export function lengthOf(take: Sample[]) {
  return take[take.length - 1].t + 280;
}

// Interpolate the visitor's movement in its original time, including the still
// part before release. A delayed sample at each joint carries the follow-through.
export function frame(model: Character, take: Sample[], t: number, final = true): Frame {
  const cache = new Map<number, Point>();
  function at(lag: number) {
    const saved = cache.get(lag);
    if (saved) return saved;
    const now = t - lag;
    if (now <= 0) return take[0];
    let lo = 0,
      hi = take.length - 1;
    if (now >= take[hi].t) return take[hi];
    while (hi - lo > 1) {
      const mid = (lo + hi) >>> 1;
      if (take[mid].t > now) hi = mid;
      else lo = mid;
    }
    const a = take[lo],
      b = take[hi];
    const u = (now - a.t) / Math.max(1, b.t - a.t);
    const f = take === greeting ? u * u * (3 - 2 * u) : u;
    const value = { x: a.x + f * (b.x - a.x), y: a.y + f * (b.y - a.y) };
    cache.set(lag, value);
    return value;
  }
  const blink = final ? 1 - 0.91 * Math.exp(-(((t - 188) / 55) ** 2)) : 1;
  return model.pose(at, blink);
}

export function settle(take: Sample[], t: number) {
  const end = take[take.length - 1];
  const pause = Math.min(1, (t - end.t) / 22);
  if (t > end.t) take.push({ ...end, t });
  for (let i = 1; i <= 22; i++) {
    const u = i / 22;
    const k = Math.cos(u * 5.7) * (1 - u) ** (2.2 + pause);
    take.push({ x: end.x * k, y: end.y * k, t: t + i * 25 });
  }
}

export function studyTimes(take: Sample[]) {
  let furthest = take[0];
  for (const p of take) if (Math.hypot(p.x, p.y) > Math.hypot(furthest.x, furthest.y)) furthest = p;
  let contrast = take[0];
  for (const p of take)
    if (
      Math.hypot(p.x - furthest.x, p.y - furthest.y) >
      Math.hypot(contrast.x - furthest.x, contrast.y - furthest.y)
    )
      contrast = p;
  return [Math.min(furthest.t, contrast.t), Math.max(furthest.t, contrast.t)];
}
