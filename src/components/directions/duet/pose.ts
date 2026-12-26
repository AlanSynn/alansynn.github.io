// Both dancers use local coordinates facing right. The blue figure's stage is mirrored.
export type Hand = { x: number; y: number };
export const rest = [
  { x: 518, y: 222 },
  { x: 496, y: 262 },
];
export const near = 610;
export const far = 439;
export const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));

// The wrist and shoulder determine the elbow. Pick the hanging or lifted solution.
function elbow(ax: number, ay: number, bx: number, by: number, half: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const distance = Math.hypot(dx, dy);
  const normal =
    Math.sqrt(Math.max(0, half * half - (distance * distance) / 4)) / Math.max(1, distance);
  return { x: (ax + bx) / 2 - dy * normal, y: (ay + by) / 2 + dx * normal };
}

// Outline a foreshortened arm. Its contour pinches at the wrist, flaring at the shoulder.
function arm(x: number, y: number, wx: number, wy: number, half: number, reverse = false) {
  const e = reverse ? elbow(wx, wy, x, y, half) : elbow(x, y, wx, wy, half);
  const upper = Math.atan2(e.y - y, e.x - x);
  const lower = Math.atan2(wy - e.y, wx - e.x);
  const middle = Math.atan2(wy - y, wx - x);
  const point = (a: number, b: number, angle: number, r: number) =>
    [a - r * Math.sin(angle), b + r * Math.cos(angle)].join(' ');
  const side = (r: number) => point(x, y, upper, r);
  const bend = (r: number) => point(e.x, e.y, middle, r);
  const end = (r: number) => point(wx, wy, lower, r);
  return `M${side(19)} Q${bend(21)} ${bend(14)} Q${bend(13)} ${end(9)} L${end(-9)}
    Q${bend(-21)} ${bend(-14)} Q${bend(-11)} ${side(-19)} A19 19 0 0 0 ${side(19)}Z`;
}

export function pose(hand: Hand, look: number, blue: boolean) {
  const reach = clamp((hand.x - far) / (near - far), 0, 1);
  const up = clamp((235 - hand.y) / 145, -0.6, 1);
  const hx = 298 + reach * 63 + (blue ? 12 : 0);
  const hy = 302 + reach * 14 - up * 21;
  const sx = hx + 42 + reach * 50;
  const sy = 146 + reach * 31 - up * 29 + (blue ? -6 : 0);
  const face = (blue ? -8 : 2) + look * 12 - up * 15 + reach * 6;
  const rearX = sx - (blue ? 148 : 195) + up * 10;
  const rearY = sy + (blue ? -113 + reach * 33 : 4 - reach * 38) + up * 18;
  const wx = hand.x - 46,
    wy = hand.y + 6;
  const heel = blue ? 148 : 124;
  const toe = blue ? 468 : 447;
  const bend = hx + 101 + reach * 31;
  const sash = hy - 39 + 24 * up;
  return {
    face: `translate(${sx + 1} ${sy - 58}) rotate(${face})`,
    neck: `M${sx - 23} ${sy - 64}l28 4 -6 77 -42-7Z`,
    upper: `M${sx - 33} ${sy - 9} C${sx + 8} ${sy - 17} ${sx + 32} ${sy + 23} ${sx + 3} ${sy + 63}
      Q${hx + 38} ${hy - 31} ${hx + 48} ${hy + 15} L${hx - 49} ${hy + 9}
      Q${hx - 27} ${hy - 77} ${sx - 65} ${sy + 51} Q${sx - 78} ${sy - 3} ${sx - 33} ${sy - 9}Z`,
    backArm: arm(sx - 38, sy + 14, rearX, rearY, 98, true),
    backHand: `translate(${rearX} ${rearY}) rotate(${blue ? 226 + 14 * up : 188 + 13 * up})`,
    hand: `translate(${wx} ${wy}) rotate(${-8 - 6 * up})`,
    arm: arm(sx - 1, sy + 20, wx, wy, 86),
    sash: `M${hx - 43} ${hy - 14} C${hx - 135} ${sash - 100} ${hx - 210} ${sash + 133} -45 ${sash - 52}
      C${hx - 220} ${sash + 199} ${hx - 144} ${sash - 17} ${hx - 46} ${hy + 19}Z`,
    shadow: `M${hx - 39} ${hy - 15} Q${hx + 13} ${hy + 1} ${hx + 46} ${hy - 6} L${hx + 47} ${hy + 16} Q${hx + 9} ${hy + 22} ${hx - 47} ${hy + 3}Z`,
    backLeg: `M${hx - 39} ${hy - 10} C${hx - 118} ${hy + 72} ${heel + 116} 345 ${heel - 18} 445
      L${heel + 43} 494 Q${hx + 67} ${hy + 96} ${hx + 39} ${hy + 3}Z`,
    backShade: `M${heel + 2} 461 Q${hx - 6} ${hy + 69} ${hx - 18} ${hy + 5}L${hx + 33} ${hy + 9}
      Q${hx + 63} ${hy + 90} ${heel + 43} 494Z`,
    frontLeg: `M${hx - 41} ${hy + 3} Q${hx - 52} ${hy + 48} ${bend - 44} ${hy + 84}
      L${toe - 70} 475L${toe + 24} 475Q${bend + 51} ${hy + 60} ${bend + 14} ${hy + 38}
      L${hx + 44} ${hy - 5}Z`,
    frontShade: `M${hx + 6} ${hy + 17} Q${bend - 10} ${hy + 54} ${bend - 25} ${hy + 81}
      L${toe - 40} 475L${toe - 70} 475L${bend - 44} ${hy + 84}
      Q${hx - 51} ${hy + 49} ${hx - 41} ${hy + 3}Z`,
    feet: `translate(${toe} 475)`,
    heel: `translate(${heel} 468)`,
  };
}
