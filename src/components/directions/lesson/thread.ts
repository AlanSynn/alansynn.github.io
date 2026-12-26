// Orthographic side view. Positive pull angles are above the horizontal.
export const rim = 200;
const core = rim / 2;
const foreshortening = 0.83;
export const startAngle = 30;

export function thread(angle: number, spin = 0) {
  const a = (angle * Math.PI) / 180;
  const s = Math.sin(a);
  const c = Math.cos(a);
  const x = 435 + foreshortening * core * s;
  const y = 311 + core * c;
  // A clockwise turn winds this much thread back onto the underside.
  const length = 430 - 198 * s * s - (core * spin * Math.PI) / 180;
  return { x, y, tipX: x + foreshortening * length * c, tipY: y - length * s };
}

// The moment arm of a unit pull about the contact point is R cos(a) − r.
// Displacement after a fixed time is proportional to it for rolling from rest.
export function pull(angle: number) {
  const arm = rim * Math.cos((angle * Math.PI) / 180) - core;
  const distance = Math.abs(arm) < 1e-10 ? 0 : arm * 1.22;
  return { travel: foreshortening * distance, spin: ((distance / rim) * 180) / Math.PI };
}

// View the pull square-on to see its signed distance from the pivot.
export function profile(angle: number) {
  const a = (angle * Math.PI) / 180;
  const s = Math.sin(a);
  const c = Math.cos(a);
  const x = 220 + core * s;
  const y = 241 + core * c;
  return {
    solid: `M${x} ${y}l${230 * c} ${-230 * s}`,
    extension: `M${x} ${y}l${-247 * c} ${247 * s}`,
  };
}
