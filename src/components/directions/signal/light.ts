import { bloom, glint, horizon } from './lake';

export type Point = { x: number; y: number; t: number };

// A demonstration for a single tap. A hand-drawn signal replaces it entirely.
export function wave(narrow: boolean): Point[] {
  const curves = [
    [
      [0.46, 0.493],
      [0.726, 0.431],
      [0.764, 0.13],
      [0.618, 0.201],
    ],
    [
      [0.618, 0.201],
      [0.496, 0.26],
      [0.611, 0.514],
      [0.741, 0.298],
    ],
  ];
  return Array.from({ length: 121 }, (_, i) => {
    const j = i < 60 ? 0 : 1,
      t = i / 60 - j;
    const coordinate = (axis: number) =>
      curves[j].reduce(
        (sum, p, k) => sum + p[axis] * (1 - t) ** (3 - k) * t ** k * [1, 3, 3, 1][k],
        0,
      );
    const x = coordinate(0),
      y = coordinate(1);
    return {
      x: narrow ? 0.095 + (x - 0.46) * 2.17 : x,
      y: narrow ? 0.406 + (y - 0.2) * 0.67 : y,
      t: i * 11,
    };
  });
}

// Preserve pauses even when a browser sends no pointer events at all between
// two samples. Interpolate only over the final frame before the next sample.
export function playTo(points: Point[], t: number) {
  const i = points.findIndex((p) => p.t > t);
  if (i < 0) return points;
  if (i === 0) return [points[0]];
  const last = points[i - 1],
    next = points[i];
  const k = Math.max(0, 1 - (next.t - t) / Math.min(1000 / 60, next.t - last.t));
  const path = points.slice(0, i);
  if (k > 0) path.push({ x: last.x + (next.x - last.x) * k, y: last.y + (next.y - last.y) * k, t });
  return path;
}

export function answer(points: Point[], narrow: boolean) {
  // Change location and apparent distance only. Keep every original timestamp.
  let x = 0,
    y = 0;
  for (const p of points) {
    x += p.x;
    y += p.y;
  }
  x /= points.length;
  y /= points.length;
  const span = narrow ? 0.46 : 0.49;
  const cx = narrow ? 0.415 : 0.69;
  const cy = narrow ? 0.571 : 0.473;
  return points.map((p) => ({ x: cx + (p.x - x) * span, y: cy + (p.y - y) * span, t: p.t }));
}

function stroke(c: CanvasRenderingContext2D, w: number, h: number, points: Point[], blue: boolean) {
  if (!points.length) return;
  const light = points[points.length - 1];
  const x = light.x * w,
    y = light.y * h;
  const factor = Math.min(w / 700, h / 825, 1.55) * (blue ? 0.67 : 1);
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.beginPath();
  points.forEach((p) => c.lineTo(p.x * w, p.y * h));
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const gradient = c.createLinearGradient(points[0].x * w, points[0].y * h, x + 0.05, y + 0.05);
  gradient.addColorStop(0, blue ? '#10aaff5c' : '#ff930076');
  gradient.addColorStop(0.46, blue ? '#2bc8ffaa' : '#ff8500c8');
  gradient.addColorStop(1, blue ? '#8deeff' : '#ffc451');
  c.strokeStyle = gradient;
  for (const [width, alpha] of [
    [30, 0.035],
    [16, 0.09],
    [7, 0.24],
    [2.7, 0.93],
  ]) {
    c.globalAlpha = alpha;
    c.lineWidth = Math.max(0.9, width * factor);
    c.stroke();
  }
  c.globalAlpha = 0.9;
  c.strokeStyle = blue ? '#a7ffff' : '#ffde9a';
  c.lineWidth = 1.05 * factor;
  c.stroke();
  for (let i = 0; i < points.length; i += Math.max(1, Math.ceil(points.length / 145))) {
    const p = points[i],
      px = p.x * w,
      py = p.y * h;
    const size = (1.35 + Math.sin(i * 13.8)) * factor;
    c.fillStyle = blue ? '#77e1ff' : '#ffbb57';
    c.globalAlpha = 0.6 + 0.35 * Math.cos(i * 6.66);
    c.fillRect(px + Math.sin(i * 31) * size * 8, py + Math.sin(i * 13) * size * 10, size, size);
    if (i % 17 === 0)
      glint(c, px + 4, py - 6, (4 + (i % 5)) * factor, blue ? '#5de9ff' : '#ffe588');
  }
  c.globalAlpha = 1;
  const halo = Math.min(168, Math.max(84, w * 0.123));
  if (blue) {
    bloom(c, x, y, halo * 0.47, ['#cffeff', '#459fff9a', '#007dff38', '#006aff00']);
    glint(c, x, y, 15 * factor, '#beffff');
    bloom(c, x, y, 12, ['#ffffff', '#54c6ffca', '#238fff00']);
  } else {
    bloom(c, x, y, halo, ['#ffae31', '#ff730089', '#ff6e002e', '#fe59000e', '#ff6a0000']);
  }
  // Their shifting highlights fall on the same water as the lighthouse.
  const shore = h * horizon(w);
  const range = (h - shore) * (0.9 - light.y * 0.65);
  const strength = (blue ? 0.66 : 1) * (0.7 + light.y);
  c.globalAlpha = 0.42 * strength;
  bloom(
    c,
    x,
    shore + range * 0.38,
    range * 0.64,
    blue ? ['#42b2ff88', '#239dff22', '#267fff00'] : ['#ff9a3099', '#ff552832', '#ff421100'],
    1.3,
  );
  for (let i = 0; i < 134; i++) {
    const t = i / 134;
    const length = (Math.cos(i * 1.3) * 0.47 + 0.54) * (4 + 30 * t) * factor;
    c.fillStyle = blue ? '#5ecbff' : i % 3 === 0 ? '#ffd978' : '#ff862f';
    c.globalAlpha = strength * (1 - t) * (0.46 + 0.3 * Math.sin(i * 6.8));
    c.fillRect(
      x + Math.sin(i * 13.35) * Math.cos(i * 6.9) * range * (t + 0.13) * 0.58 - length / 2,
      shore + t * range,
      length,
      0.7 + t * 1.52,
    );
  }
  c.restore();
}

export function illuminate(
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  call: Point[],
  reply: Point[],
) {
  const c = canvas.getContext('2d')!;
  c.clearRect(0, 0, w, h);
  stroke(c, w, h, call, false);
  stroke(c, w, h, reply, true);
}
