// The same night for browsers without a fast GPU: every petal is one shaded outline.
// It follows the geometry and the light of paint-gl.ts, at three points per petal instead of every pixel.
import { PETALS, petals, type Petal } from './flower';
import { SAMPLES, ease } from './stroke';
import type { Bloom, Painter, Sky } from './scene';

const FAR = 4.4;
/** Rows along one petal, crowded towards its tip. */
const ROWS = [0, 0.09, 0.2, 0.34, 0.5, 0.66, 0.8, 0.9, 0.96, 0.99, 1];
const MOON = [-0.421, 0.621, 0.661];

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (n: number) => {
  const x = Math.sin(n * 91.7 + 47.3) * 43758.5453;
  return x - Math.floor(x);
};
const screen = (c: number) => {
  const x = Math.max(0, c);
  return Math.round(
    255 * Math.pow(clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1), 1 / 2.2),
  );
};
const make = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
};
/** A soft round light. */
const lamp = (() => {
  let image: HTMLCanvasElement | null = null;
  return () => {
    if (image) return image;
    image = make(128, 128);
    const ctx = image.getContext('2d')!;
    const light = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (let i = 0; i <= 8; i++)
      light.addColorStop(
        i / 8,
        `rgba(255, ${150 - i * 6}, ${70 - i * 4}, ${Math.pow(1 - i / 8, 2.4)})`,
      );
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 128, 128);
    return image;
  };
})();

export function paintOnPaper(canvas: HTMLCanvasElement): Painter {
  const ctx = canvas.getContext('2d', { alpha: false })!;
  let sky: HTMLCanvasElement | null = null;
  let drawn = '';

  /** The night does not change, so paint it once. */
  const backdrop = (width: number, height: number, scale: number, words: Float32Array) => {
    const key = [width, height, scale, ...words].join();
    if (sky && drawn === key) return sky;
    drawn = key;
    sky = make(width * scale, height * scale);
    const c = sky.getContext('2d')!;
    c.scale(scale, scale);
    const night = c.createLinearGradient(0, 0, 0, height);
    night.addColorStop(0, '#130f24');
    night.addColorStop(1, '#271944');
    c.fillStyle = night;
    c.fillRect(0, 0, width, height);
    for (let i = 0; i < (width * height) / 5200; i++) {
      const [x, y] = [hash(i) * width, Math.pow(hash(i + 0.3), 1.35) * height];
      let free = true;
      for (let k = 0; k < 12; k += 4)
        if (x > words[k] && x < words[k + 2] && y > words[k + 1] && y < words[k + 3]) free = false;
      if (!free) continue;
      c.globalAlpha = 0.25 + 0.6 * hash(i + 0.6) ** 2;
      c.fillStyle = '#dcd8ff';
      c.beginPath();
      c.arc(x, y, 0.5 + 0.7 * hash(i + 0.8), 0, 7);
      c.fill();
    }
    return sky;
  };

  /** Everything about one flower that its petals share. */
  const flower = (bloom: Bloom) => {
    const { data } = bloom.stroke;
    const { x, y, reach, leanX, leanY, fall, raise } = bloom;
    const [cx, sx, cy, sy] = [Math.cos(leanX), Math.sin(leanX), Math.cos(leanY), Math.sin(leanY)];
    const lean = (p: number[]) => {
      const a = p[0] * cx + p[2] * sx,
        b = -p[0] * sx + p[2] * cx;
      return [a, p[1] * cy - b * sy, p[1] * sy + b * cy];
    };
    // The camera stays equally far away from a stroke that has only just begun.
    const far = FAR * Math.max(1, 120 / reach);
    const project = (p: number[]): [number, number] => {
      const k = (far - p[2]) / far;
      return [x + (p[0] * reach) / k, y - (p[1] * reach) / k];
    };
    const shut = 1 - ease(0.1, 0.85, fall);
    const petal = (own: boolean, c: Petal) => {
      const turn = c.turn + bloom.stroke.angle;
      const [ca, sa, ce, se] = [Math.cos(turn), Math.sin(turn), Math.cos(c.rise), Math.sin(c.rise)];
      const out = [ca * ce, sa * ce, se],
        side = [-sa, ca, 0],
        up = [-se * ca, -se * sa, ce];
      return (s: number, w: number, wide: number) => {
        const f = clamp(s, 0, 1) * (SAMPLES - 1),
          i = Math.min(SAMPLES - 2, Math.floor(f)),
          k = f - i,
          a = i * 4;
        const u = mix(data[a], data[a + 4], k),
          v = mix(data[a + 1], data[a + 5], k);
        const from = Math.max(0, i - 2) * 4,
          to = Math.min(SAMPLES - 1, i + 3) * 4;
        const [dx, dy] = [data[to] - data[from], data[to + 1] - data[from + 1]];
        const long = Math.hypot(dx, dy) || 1;
        const half =
          mix(data[a + 3], data[a + 7], k) * bloom.stroke.tip(clamp(s, 0, 1)) * wide * shut;
        const px = u - (dy / long) * w * half,
          py = v + (dx / long) * w * half;
        const bend = c.curl * px * Math.abs(px) + w * w * half * 0.75 + s * 0.012;
        let at = [0, 1, 2].map((n) => (out[n] * px + side[n] * py + up[n] * bend) * c.size);
        at[2] += c.lift + (own ? raise * (0.58 - 0.3 * Math.min(1, px * px + py * py)) : 0);
        if (fall > 0) {
          const g = fall * (0.75 + 0.5 * c.seed),
            t = g * (c.seed - 0.5) * 5;
          const mid = out.map((o) => o * 0.5 * c.size);
          const [ax, ay] = [at[0] - mid[0], at[1] - mid[1]];
          at = [
            mid[0] + ax * Math.cos(t) - ay * Math.sin(t) + out[0] * g * 0.5,
            mid[1] + ax * Math.sin(t) + ay * Math.cos(t) + out[1] * g * 0.5 - 0.8 * g * g,
            at[2] + out[2] * g * 0.5,
          ];
        }
        return lean(at);
      };
    };
    const own = petal(true, petals[0]);
    const lights = [0, 1, 2, 3, 4].map((k) => {
      const p = own(bloom.heads[0] * (0.1 + 0.225 * k), 0, 0);
      return [p[0], p[1], p[2] + 0.09];
    });
    return { petal, project, own, lights };
  };

  const fire = (h: number) =>
    h < 0.004 ? [0, 0, 0] : [1.7 * h ** 0.75, 1.05 * h ** 1.6, 0.55 * h ** 3.2];

  const drawCopies = (bloom: Bloom, { petal, project, lights }: ReturnType<typeof flower>) => {
    const { data } = bloom.stroke;
    const dark = 1 - 0.85 * ease(0, 0.8, bloom.fall);
    for (let i = 1; i < PETALS; i++) {
      const head = bloom.heads[i];
      if (head < 0.02) continue;
      const c = petals[i];
      const at = petal(false, c);
      const now = (bloom.age - c.delay) * bloom.rate;
      const wide = (s: number) => {
        const since = now - data[Math.round(s * (SAMPLES - 1)) * 4 + 2];
        return (
          mix(0.09, 1, ease(0.02, 1.15, since)) *
          (head < 0.9995 ? ease(0, 0.12, head - s) : 1) *
          ease(0, 0.06, head)
        );
      };
      // One smooth curve through the points on both edges.
      const edge = [
        ...ROWS.map((s) => project(at(s * head, 1, wide(s * head)))),
        ...ROWS.slice(1, -1)
          .reverse()
          .map((s) => project(at(s * head, -1, wide(s * head)))),
      ];
      ctx.beginPath();
      edge.forEach(([px, py], k) => {
        const [nx, ny] = edge[(k + 1) % edge.length];
        if (!k) ctx.moveTo((px + nx) / 2, (py + ny) / 2);
        else ctx.quadraticCurveTo(px, py, (px + nx) / 2, (py + ny) / 2);
      });
      ctx.closePath();
      const [from, to] = [at(0, 0, 0), at(head, 0, 0)];
      const tissue = ctx.createLinearGradient(...project(from), ...project(to));
      for (const s of [0.08, 0.46, 0.76, 0.98]) {
        const p = at(s * head, 0, 1);
        const [a, b] = [at(s * head + 0.02, 0, 1), at(s * head, 0.3, 1)];
        const [ux, uy, uz, vx, vy, vz] = [
          a[0] - p[0],
          a[1] - p[1],
          a[2] - p[2],
          b[0] - p[0],
          b[1] - p[1],
          b[2] - p[2],
        ];
        let n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
        const long = Math.hypot(...n) || 1;
        n = n.map((q) => (q / long) * (n[2] < 0 ? -1 : 1));
        const face = Math.max(0, n[0] * MOON[0] + n[1] * MOON[1] + n[2] * MOON[2]);
        const deep =
          mix(0.16, 1, ease(0.02, 0.6, s)) * mix(0.55, 1, ease(0.02, 0.45, Math.hypot(p[0], p[1])));
        // Neighbours on the far side of the moon stand in each other's light.
        const open =
          mix(0.16, 1, ease(0.3, 1, s)) * mix(0.62, 1, ease(-0.7, 0.7, -p[0] * 0.5 + p[1] * 0.6));
        const light = [0, 0, 0];
        for (const l of lights) {
          const [dx, dy, dz] = [l[0] - p[0], l[1] - p[1], l[2] - p[2]];
          const r2 = dx * dx + dy * dy + dz * dz + 0.03;
          const d = (n[0] * dx + n[1] * dy + n[2] * dz) / Math.sqrt(r2);
          const reach = (0.047 * bloom.light) / (0.03 + r2);
          const [front, back] = [Math.max(d, 0), 0.16 + 0.55 * Math.max(-d, 0)];
          light[0] += (front + back) * reach;
          light[1] += (0.5 * front + 0.2 * back) * reach;
          light[2] += (0.17 * front + 0.13 * back) * reach;
        }
        const ember =
          (0.034 * Math.min(1, bloom.core / 1.5)) /
          (0.1 + 3.4 * (p[0] * p[0] + p[1] * p[1] + (p[2] - 0.16) ** 2));
        light[0] += ember;
        light[1] += ember * 0.2;
        light[2] += ember * 0.12;
        const since = now - data[Math.round(s * head * (SAMPLES - 1)) * 4 + 2];
        const heat = Math.max(
          Math.exp(-Math.max(since, 0) / 0.36),
          head < 0.9995 ? Math.exp(-(head - s * head) * 16) : 0,
        );
        const glow = fire(heat);
        const t = ease(0.05, 0.9, s);
        const shade = 0.9 + 0.18 * c.seed;
        const cloth = [
          mix(0.95, 1, t) * shade,
          mix(0.42, 0.84, t) * shade,
          mix(0.55, 0.86, t) * shade,
        ];
        const night = [
          0.13 * face * open + 0.024,
          0.2 * face * open + 0.022,
          0.62 * face * open + 0.09,
        ];
        const colour = [0, 1, 2].map((q) => {
          const lit =
            cloth[q] * (night[q] * deep + light[q] * mix(0.3, 1, deep) * mix(0.72, 1, open));
          return screen((mix(lit, 0, clamp(heat * 1.4, 0, 1)) + glow[q]) * dark * 1.12);
        });
        tissue.addColorStop(s, `rgb(${colour.join()})`);
      }
      // The shade it casts on the petals below, then the petal.
      if (c.size > 0.36) {
        ctx.strokeStyle = '#1d0830';
        ctx.globalAlpha = 0.2 * clamp(now / 2, 0, 1);
        ctx.lineWidth = bloom.reach * 0.02;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = tissue;
      ctx.fill();
    }
    // It is dark between the innermost petals.
    const [mx, my] = project(petal(false, { ...petals[0], lift: 0 })(0, 0, 0));
    const deep = ctx.createRadialGradient(mx, my, 0, mx, my, bloom.reach * 0.13);
    deep.addColorStop(0, '#5c1030');
    deep.addColorStop(0.35, 'rgba(110, 26, 62, 0.75)');
    deep.addColorStop(1, 'rgba(140, 50, 90, 0)');
    ctx.fillStyle = deep;
    ctx.globalAlpha = Math.min(1, bloom.core / 2.4) * dark;
    ctx.fillRect(
      mx - bloom.reach * 0.13,
      my - bloom.reach * 0.13,
      bloom.reach * 0.26,
      bloom.reach * 0.26,
    );
    ctx.globalAlpha = 1;
  };

  /** The visitor's own move: threads of light, added to whatever is behind them. */
  const drawThread = (bloom: Bloom, { own, project }: ReturnType<typeof flower>) => {
    const shown = 1 - ease(0.3, 0.9, bloom.fall);
    if (shown <= 0) return;
    const size = bloom.reach;
    ctx.globalCompositeOperation = 'lighter';
    const image = lamp();
    for (let k = 0; k <= 9; k++) {
      const [x, y] = project(own(k / 9, 0, 0));
      const near = bloom.bead * Math.exp(-(((bloom.run - k / 9) / 0.14) ** 2));
      const r = Math.min(size, 340) * (0.36 + 0.14 * near);
      ctx.globalAlpha = shown * (0.13 + 0.16 * near) * bloom.light;
      ctx.drawImage(image, x - r, y - r, r * 2, r * 2);
    }
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const [w, wide, colour, alpha] of [
      [0, 0.055, '#ff6a14', 0.16],
      [0, 0.026, '#ff8a2a', 0.36],
      [0.5, 0.004, '#ff9a3c', 0.6],
      [-0.42, 0.004, '#ff8a2a', 0.5],
      [0, 0.012, '#ffd27a', 0.9],
      [0, 0.006, '#fff6dc', 1],
    ] as const) {
      ctx.beginPath();
      for (let k = 0; k <= 72; k++) {
        const s = k / 72;
        ctx[k ? 'lineTo' : 'moveTo'](
          ...project(own(s, w * (0.7 + 0.3 * Math.sin(s * 9 + w * 8)), 1)),
        );
      }
      ctx.globalAlpha = alpha * shown;
      ctx.strokeStyle = colour;
      ctx.lineWidth = Math.max(1, wide * Math.max(size, 90));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };

  /** Burning tips, and what they throw off. */
  const drawSparks = (bloom: Bloom, { petal, project }: ReturnType<typeof flower>) => {
    const { live, stroke, held, age, rate, heads, reach } = bloom;
    if (bloom.fall || (!live && age > stroke.seconds / rate + 1.4)) return;
    ctx.globalCompositeOperation = 'lighter';
    const image = lamp();
    for (let i = live ? 0 : 1; i < (live ? 1 : PETALS); i++) {
      if (!live && (heads[i] <= 0 || heads[i] > 0.9995)) continue;
      const [x, y] = project(petal(live, petals[i])(heads[i], 0, 0));
      const r = live ? 26 : 5;
      ctx.drawImage(image, x - r, y - r, r * 2, r * 2);
    }
    ctx.lineWidth = 1.3;
    for (let k = 0; k < (live ? 110 : 480); k++) {
      const c = live ? 0 : k % PETALS;
      const [r, r2, r3] = [hash(k + 0.17), hash(k + 0.43), hash(k + 0.77)];
      const now = live ? held : (age - petals[c].delay) * rate;
      const every = 0.55;
      const born = (Math.floor((now + r * every) / every) - r) * every;
      const old = now - born,
        life = every * (0.35 + 0.65 * r2);
      if (born < 0 || old > life || (!live && born > stroke.seconds + 0.12)) continue;
      const from = petal(!c, petals[c])(
        live && born >= stroke.data[(SAMPLES - 1) * 4 + 2] ? 1 : stroke.at(born),
        0,
        0,
      );
      const speed = (live ? 90 / reach : 0.34) * (0.35 + 1.3 * r * r) * 3.2;
      const [turn, tall] = [r2 * 44, r3 * 2 - 1];
      const flat = Math.sqrt(1 - tall * tall) * speed;
      const where = (t: number) => {
        const far = (1 - Math.exp(-5.5 * t)) / 5.5;
        return project([
          from[0] + Math.cos(turn) * flat * far,
          from[1] + Math.sin(turn) * flat * far - 0.9 * (live ? 90 / reach : 1) * t * t,
          from[2] + tall * speed * far,
        ]);
      };
      const fade = 1 - old / life;
      ctx.globalAlpha = fade;
      ctx.strokeStyle = fade > 0.6 ? '#ffe9b0' : '#ff8a2a';
      ctx.beginPath();
      ctx.moveTo(...where(Math.max(0, old - 0.045)));
      ctx.lineTo(...where(old));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  };

  return {
    name: 'paper',
    lost: false,
    paint({ width, height, dpr, words }: Sky, blooms: Bloom[]) {
      const scale = Math.min(dpr, 1.5);
      const [w, h] = [Math.round(width * scale), Math.round(height * scale)];
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(backdrop(width, height, scale, words), 0, 0);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      for (const bloom of blooms) {
        const shared = flower(bloom);
        if (!bloom.live) drawCopies(bloom, shared);
        drawThread(bloom, shared);
        drawSparks(bloom, shared);
      }
    },
  };
}
