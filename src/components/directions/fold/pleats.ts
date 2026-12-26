// Two mirrored accordion shades. Points are relative to the brass pivot.
export const sheet = { width: 1000, height: 780, x: 500, y: 437 };
export const shades = [
  { direction: -1, start: 64 },
  { direction: 1, start: 95 },
];
const closed = (26 * Math.PI) / 180;
export const travel = (96 * Math.PI) / 180;
const count = 36;
const radius = 411;
const pull = radius * 0.91;
const point = (r: number, angle: number) =>
  (r * Math.sin(angle)).toFixed(2) + ',' + (-r * Math.cos(angle)).toFixed(2);

// The angle between adjacent creases is fixed in 3D. The valleys tilt
// away from the viewing plane to absorb the change in projected width.
export function unfold(value: number) {
  const opening = closed + (travel * value) / 100;
  const delta = opening / count;
  // A flat cut spans 150 degrees, so even a fully opened shade keeps its pleats.
  const flat = (150 * Math.PI) / 180 / count;
  const scale = Math.cos(flat) / Math.cos(delta);
  const depth = Math.sqrt(1 - scale * scale) / Math.sin(flat);
  const rays = Array.from({ length: count + 1 }, (_, i) =>
    point(i % 2 === 0 ? radius : radius * 0.956 * scale, i * delta),
  );
  return {
    faces: Array.from(
      { length: count / 2 },
      (_, i) => '0,0 ' + rays[i * 2] + ' ' + rays[i * 2 + 1],
    ),
    outline: '0,0 ' + rays.join(' '),
    rail: 'M0,0 L' + rays[count],
    contrast: 0.24 + 0.71 * depth,
    // The light spread is illustrative, with a fixed boundary at the spine.
    pool: 130 + 4.55 * value,
    glow: 245 + 4.58 * value,
    x: pull * Math.sin(opening),
    y: -pull * Math.cos(opening),
    angle: (opening * 180) / Math.PI,
  };
}

export function gripPosition(shape: ReturnType<typeof unfold>, direction: number) {
  return (
    'left:' +
    ((sheet.x + shape.x * direction) / sheet.width) * 100 +
    '%;top:' +
    ((sheet.y + shape.y) / sheet.height) * 100 +
    '%;--tilt:' +
    shape.angle * direction +
    'deg'
  );
}

export const arc =
  'M' + point(pull, closed) + 'A' + pull + ',' + pull + ' 0 0 1 ' + point(pull, closed + travel);
