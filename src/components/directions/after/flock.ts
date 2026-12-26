import { randomSeed, type Brush } from './sky';

export const period = 18;
export const firstFrame = 4.1;
export const wrap = (t: number) => ((t % period) + period) % period;
const tau = Math.PI * 2;
const { sin, cos } = Math;
const seed = randomSeed(107);
const noise = () => seed() + seed() + seed() - 1.5;
// The flock follows a travelling bend. Every bird has a lateral orbit, depth,
// wingbeat and lead time. The formation can be revisited at any instant.
const birds = Array.from({ length: 2300 }, () => {
  const depth = noise();
  return {
    along: (2 * seed() - 1) * (0.78 + seed() * 0.34),
    across: noise() * (seed() > 0.9 ? 1.65 : 1),
    phase: seed() * tau,
    wheel: seed() * tau,
    depth,
    size: 0.65 + seed() * 0.55 + depth * 0.18,
    frequency: 43 + Math.floor(25 * seed()),
  };
}).sort((a, b) => a.depth - b.depth);

export function drawFlock(
  ctx: Brush,
  w: number,
  h: number,
  seconds: number,
  narrow = w < h * 1.08,
) {
  ctx.clearRect(0, 0, w, h);
  const t = (seconds * tau) / period;
  const midX = narrow ? w * 0.5 : w * 0.727;
  const midY = h * (narrow ? 0.555 : 0.397);
  const span = Math.min(w * (narrow ? 0.425 : 0.222), h * 0.55);
  const height = Math.min(h * (narrow ? 0.142 : 0.26), span * 0.85);
  const a = sin(t - 0.5),
    b = cos(2 * t + 0.84),
    turn = sin(3 * t + 0.32);
  const shear = 0.53 * cos(t * 2 + 0.15);
  const dz = 0.18 * cos(2 * t - 0.52);
  const centerX = midX + span * 0.053 * cos(t * 2);
  const centerY = midY + height * 0.12 * turn;
  const screen = narrow ? w / 330 : Math.min(w / 695, h / 280);
  let layer = -1;
  for (const bird of birds) {
    const index = bird.depth < -0.28 ? 0 : bird.depth < 0.3 ? 1 : 2;
    if (index !== layer) {
      if (layer >= 0) ctx.fill();
      layer = index;
      ctx.fillStyle = ['#513746ad', '#261f34ed', '#14182b'][layer];
      ctx.beginPath();
    }
    const p = bird.along;
    const orbit = t * 2 + bird.wheel + 2 * p;
    const s = p + 0.077 * sin(orbit) + 0.075 * sin(3 * t + 3.7 * p);
    const spread =
      (0.43 + 0.275 * sin(4.5 * s - 2 * t) + 0.19 * cos(2.5 * s + t)) * (1.02 - 0.46 * p * p);
    const lateral = bird.across * cos(orbit * 0.5) + bird.depth * sin(orbit * 0.5);
    const z = bird.depth * cos(orbit * 0.5) - bird.across * sin(orbit * 0.5);
    const X =
      s + 0.15 * sin(4 * s + t) + 0.13 * a * z + dz * lateral - 0.1 * b * sin(6 * s - 2 * t);
    const Y =
      0.46 * sin(3.8 * s + 2 * t) +
      0.205 * cos(7.3 * s - 2 * t) +
      0.32 * cos(2.8 * s - 1.6 + t) +
      spread * lateral +
      shear * s +
      0.07 * sin(bird.phase + t * 3);
    const x = centerX + span * 1.26 * Math.tanh(0.96 * X);
    const y = centerY + height * 1.18 * Math.tanh(0.98 * Y);
    const scale = screen * bird.size * (1 + 0.25 * z);
    const slope =
      0.45 * cos(3.8 * s + 2 * t) - 0.22 * sin(7.3 * s - 2 * t) + 0.29 * shear + 0.25 * sin(orbit);
    const beat = sin(bird.phase + bird.frequency * t);
    // The silhouette turns with its local section of the flock. Far birds merge.
    const half = (2.14 + 0.8 * beat) * scale;
    const rise = (1.02 + beat * 1.58) * scale;
    const edge = slope * half;
    ctx.moveTo(x - half, y - rise - edge);
    ctx.lineTo(x - 0.48 * scale, y - 0.67 * scale);
    ctx.lineTo(x + 0.55 * scale, y - 0.57 * scale);
    ctx.lineTo(x + half, y - rise + edge);
    ctx.lineTo(x, y + 1.12 * scale);
    ctx.closePath();
  }
  ctx.fill();
}
