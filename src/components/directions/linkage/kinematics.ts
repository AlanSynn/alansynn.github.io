export const tau = 2 * Math.PI;
export const fixed = { x: 242, y: 574 };
export const pivot = { x: 628, y: 574 };
export const table = { x: 417, y: 312 };
export const link = 306;
export const rocker = 291;
export const limits = { min: 28, max: 112 };
export const defaults = { radius: 94, turns: 29, paper: 9, ink: 0 };
export const colors = ['#6731e5', '#df341c', '#0069d8'];
export type Settings = typeof defaults;
export type Point = { x: number; y: number };

// The distance from the moving pin to the fixed rocker pivot stays inside
// (|link - rocker|, link + rocker) over the entire adjustable range.
export function position(angle: number, radius: number) {
  const x = fixed.x + radius * Math.cos(angle);
  const y = fixed.y + radius * Math.sin(angle);
  const dx = pivot.x - x,
    dy = pivot.y - y;
  const d = Math.hypot(dx, dy);
  const along = (link * link - rocker * rocker + d * d) / (2 * d);
  const across = Math.sqrt(link * link - along * along);
  const u = (along * dx + across * dy) / (link * d);
  const v = (along * dy - across * dx) / (link * d);
  const end = { x: x + link * u, y: y + link * v };
  const point = { x: x + link * 0.58 * u + 95 * v, y: y + link * 0.58 * v - 95 * u };
  const foot = { x: x + link * 0.58 * u, y: y + link * 0.58 * v };
  return { pin: { x, y }, end, point, foot, rotation: Math.atan2(v, u) };
}

function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a;
}

export function trace(settings: Settings) {
  const { turns, paper, radius } = settings;
  const divisor = gcd(turns, paper);
  const cycles = turns / divisor;
  const revolutions = paper / divisor;
  // Transform the pen location into the paper's rotating coordinate frame.
  // Sample the faster of the two rotations, including fast paper settings.
  const samples = Math.max(cycles, revolutions) * 100;
  let path = '';
  for (let i = 0; i < samples; i++) {
    const alpha = (tau * i) / samples;
    const phi = alpha * revolutions;
    const pen = position(alpha * cycles, radius).point;
    const dx = pen.x - table.x,
      dy = pen.y - table.y;
    const x = dx * Math.cos(phi) + dy * Math.sin(phi);
    const y = dy * Math.cos(phi) - dx * Math.sin(phi);
    path += (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
  }
  return { path: path + 'Z', cycles, revolutions };
}
export const translate = (p: Point) => 'translate(' + p.x + ' ' + p.y + ')';
export const degrees = (radians: number) => (radians * 360) / tau;
export const segment = (a: Point, b: Point) => 'M' + a.x + ' ' + a.y + 'L' + b.x + ' ' + b.y;
export const initialAngle = 2.72;
