// Only the clock differs. Both tips use the same arc-length table. The silk
// is a history of the position of the tip, with a twist around its tangent.
export const tau = Math.PI * 2;
export const start = 0.82;
export const initialPace = 0.94;
export const initialBend = 0.04;
const { sin, cos, hypot } = Math;
const resolution = 1200;
function curve(a: number) {
  const s = sin(a),
    c = cos(a);
  return {
    x: 222 + 120 * sin(2 * a + 0.24) + 36 * c - 17 * sin(3 * a + 0.45),
    y: 290 - 210 * c + 34 * sin(3 * a - 0.82) + 6 * s,
    z: 82 * s + 23 * cos(3 * a - 0.5),
  };
}
const table = Array.from({ length: resolution + 1 }, (_, i) => curve((tau * i) / resolution));
const arc = [0];
for (let i = 1; i <= resolution; i++) {
  const p = table[i - 1];
  const q = table[i];
  arc.push(arc[i - 1] + hypot(q.x - p.x, q.y - p.y));
}
function angle(fraction: number) {
  const s = (fraction - Math.floor(fraction)) * arc[resolution];
  let lo = 0,
    hi = resolution;
  while (hi - lo > 1) {
    const mid = (hi + lo) >> 1;
    if (arc[mid] > s) hi = mid;
    else lo = mid;
  }
  return ((lo + (s - arc[lo]) / (arc[hi] - arc[lo])) * tau) / resolution;
}
// A full cycle always advances one turn. Its speed is smallest at the
// chosen point and stays positive, even at the most pronounced setting.
function distance(beat: number, pace: number, bend: number) {
  return beat - (pace * sin(tau * (beat - bend))) / tau;
}
export function tip(beat: number, pace: number, bend = initialBend) {
  return curve(angle(distance(beat, pace, bend)));
}
export function closestTurn(x: number, y: number, previous?: number) {
  const length = arc[resolution];
  const last = previous === undefined ? null : tip(previous, 0);
  const chord = last ? hypot(x - last.x, y - last.y) : 0;
  let best = Infinity,
    fraction = 0;
  for (let i = 0; i < resolution; i++) {
    const p = table[i];
    // A press can choose either loop. During a drag, penalize jumping a long
    // way around the curve when the pointer barely moved at the crossing.
    const delta = previous === undefined ? 0 : Math.abs(arc[i] - previous * length);
    const excess = Math.max(0, Math.min(delta, length - delta) - chord);
    const error = (p.x - x) ** 2 + (p.y - y) ** 2 + excess ** 2;
    if (error < best) {
      best = error;
      fraction = arc[i] / length;
    }
  }
  return fraction;
}
export const path =
  Array.from({ length: 300 }, (_, i) => {
    const p = curve((tau * i) / 300);
    return (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ' ' + p.y.toFixed(1);
  }).join('') + 'Z';

export const colors = ['#f24a20', '#264ee2'];
export const samples = 260;
export type Strip = ReturnType<typeof ribbon>;
export function ribbon(t: number, pace: number, n = samples, bend = initialBend) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    const past = t - u * 0.81;
    const location = distance(past, pace, bend);
    const a = angle(location);
    const p = curve(a);
    const l = curve(a - 0.0001),
      r = curve(a + 0.0001);
    const dx = r.x - l.x,
      dy = r.y - l.y,
      dz = r.z - l.z;
    const planar = hypot(dx, dy),
      len = hypot(planar, dz);
    const tilt =
      2.1 * sin(a * 2 - 1.02) +
      1.4 * cos(a + 0.3) +
      0.56 * cos(tau * (past - 0.4 * u)) -
      0.4 +
      0.53 * sin(tau * (past - location));
    const ca = cos(tilt),
      sa = sin(tilt);
    // A frame perpendicular to the direction of the moving tip.
    const vx = (-dy * ca - (dx * sa * dz) / len) / planar;
    const vy = (dx * ca - (dy * sa * dz) / len) / planar;
    const vz = (sa * planar) / len;
    const width =
      (34 + 11 * sin(a + 0.33) + 6 * sin(3 * a + 2)) *
      (0.54 + 0.46 * Math.sin(Math.PI * Math.pow(u, 0.5))) *
      (1 - 0.32 * Math.pow(u, 4));
    return {
      x: p.x,
      y: p.y,
      z: p.z,
      wx: width * vx,
      wy: width * vy,
      wz: width * vz,
      nx: (dy * vz - dz * vy) / len,
      ny: (dz * vx - dx * vz) / len,
      nz: (dx * vy - dy * vx) / len,
      u,
    };
  });
}

export function layers(rows: Strip) {
  const point = (i: number, d: number) => [rows[i].x + d * rows[i].wx, rows[i].y + d * rows[i].wy];
  return rows
    .slice(1)
    .map((r, i) => {
      const light = Math.abs(0.33 * r.nx - 0.62 * r.ny + 0.71 * r.nz);
      const shade = light < 0.55 ? 'black' : 'white';
      const alpha = light < 0.55 ? 0.8 * (0.55 - light) : 0.69 * (light - 0.55);
      return {
        xy: [point(i, -1), point(i, 1), point(i + 1, 1), point(i + 1, -1)],
        z: r.z,
        shade,
        alpha,
      };
    })
    .sort((a, b) => a.z - b.z);
}

// A low-resolution still for script-free readers and the first paint.
export function poster(pace: number, index: number) {
  return layers(ribbon(start, pace, 96))
    .map(({ xy, shade, alpha }) => {
      const points = xy.map((p) => p.map((k) => k.toFixed(1)).join(',')).join(' ');
      const channel = (k: number) => parseInt(colors[index].slice(k, k + 2), 16);
      const color =
        '#' +
        [1, 3, 5]
          .map((k) =>
            Math.round(channel(k) * (1 - alpha) + (shade === 'white' ? 255 : 0) * alpha)
              .toString(16)
              .padStart(2, '0'),
          )
          .join('');
      return (
        '<polygon points="' +
        points +
        '" fill="' +
        color +
        '" stroke="' +
        color +
        '" stroke-width="0.85"/>'
      );
    })
    .join('');
}
