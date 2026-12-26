// The same sock without a GPU: each leg of yarn is two short strokes, painted from back to front.
import { COUNT, SHEET, STRANDS, STRIDE } from './sock';
import { button, tangle, type Colour, type Scene, type View } from './look';
import type { Painter } from './paint-gl';

const css = (c: ArrayLike<number>, light = 1, o = 0) => {
  const v = (x: number) => {
    const y = Math.min(1, Math.max(0, x * light));
    return Math.round(255 * (y <= 0.0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - 0.055));
  };
  return `rgb(${v(c[o])} ${v(c[o + 1])} ${v(c[o + 2])})`;
};
/** Mixing a colour for every stroke is slow, so nearby shades share one. */
const mixed = new Map<number, string>();
const shade = (c: Float32Array, o: number, light: number) => {
  const step = Math.round(light * 24);
  const key =
    (Math.round(c[o] * 60) * 3600 + Math.round(c[o + 1] * 60) * 60 + Math.round(c[o + 2] * 60)) *
      64 +
    step;
  let made = mixed.get(key);
  if (!made) mixed.set(key, (made = css(c, step / 24, o)));
  return made;
};
const clear = (c: Colour, alpha: number) => css(c).replace(')', ` / ${alpha})`);
const LIGHT = [-0.42, 0.456, 0.784];

export function paintOnPaper(canvas: HTMLCanvasElement): Painter {
  const ctx = canvas.getContext('2d')!;
  const order = Array.from({ length: COUNT }, (_, i) => i);
  const depth = new Float32Array(COUNT);
  const strands = new Float32Array((STRANDS + 4) * 13);

  return {
    name: 'paper',
    lost: false,
    paint(view: View, scene: Scene) {
      const { width, height, unit, eye, axis } = view;
      const dpr = Math.min(1.5, view.dpr);
      const w = Math.round(width * dpr),
        h = Math.round(height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const at = (p: ArrayLike<number>, o = 0): [number, number, number] => {
        const s = (unit * eye.z) / (eye.z - p[o + 2]);
        return [axis.x + (p[o] - eye.x) * s, axis.y - (p[o + 1] - eye.y) * s, s];
      };

      // Shadows on the wall, as soft round shapes thrown down and to the right.
      const blot = (x: number, y: number, r: number, colour: string, none: string) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, colour);
        g.addColorStop(1, none);
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      };
      const dark = clear(scene.shade, 0.2),
        none = clear(scene.shade, 0);
      for (const { puppet } of scene.socks) {
        const { at: nodes } = puppet.pose;
        for (let i = 6; i < 25; i += 2) {
          const z = nodes[i * 3 + 2];
          const back = 1.7 + z;
          const [x, y, s] = at([nodes[i * 3] + back * 0.53, nodes[i * 3 + 1] - back * 0.58, -1.7]);
          blot(x, y, s * (i > 17 ? 0.62 : 0.5), dark, none);
        }
      }

      // The drawer.
      const [, rear] = at([0, 0, -1.34]);
      const [, inner] = at([0, 0, -0.16]);
      const [, edge] = at([0, 0, 0]);
      ctx.fillStyle = css(scene.wood, 0.6);
      ctx.fillRect(0, rear, width, inner - rear + 1);
      ctx.fillStyle = css(scene.wood, 1.25);
      ctx.fillRect(0, inner, width, edge - inner + 2);
      const cast = () => {
        for (const { puppet } of scene.socks) {
          const { at: nodes } = puppet.pose;
          for (let i = 8; i < 25; i++) {
            const y = nodes[i * 3 + 1],
              z = nodes[i * 3 + 2];
            if (z < 0 || y > 0.4) continue;
            const [sx, sy, s] = at([nodes[i * 3] + z * 0.7, y - z * 0.6, 0]);
            blot(sx, sy, s * 0.7, 'rgb(60 0 0 / 0.17)', 'rgb(60 0 0 / 0)');
          }
        }
      };
      const knobs = () => {
        for (const x of scene.knobs) {
          const [sx, sy, s] = at([x, scene.knobHeight, 0.2]);
          blot(sx + s * 0.1, sy + s * 0.12, s * 0.28, 'rgb(60 0 0 / 0.5)', 'rgb(60 0 0 / 0)');
          const g = ctx.createRadialGradient(sx - s * 0.05, sy - s * 0.06, 0, sx, sy, s * 0.16);
          g.addColorStop(0, css(scene.knob, 1.7));
          g.addColorStop(0.5, css(scene.knob));
          g.addColorStop(1, css(scene.knob, 0.5));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx, sy, s * 0.15, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      const sock = (which: number, up: boolean) => {
        const { puppet, tint } = scene.socks[which];
        const { cloth, pose } = puppet;
        const s = cloth.stitch;
        for (let i = 0; i < COUNT; i++) depth[i] = s[i * STRIDE + 2];
        order.sort((a, b) => depth[a] - depth[b]);
        // The mouth goes in once everything behind it is done.
        const { across, along } = SHEET;
        let mouthAt = 0;
        for (const sheet of cloth.sheets) mouthAt += sheet[(6 * across + 6) * 3 + 2] / 3;
        let mouthDone = pose.upper + pose.lower < 0.12;
        const mouth = () => {
          mouthDone = true;
          cloth.sheets.forEach((sheet, k) => {
            const colour = k === 2 ? tint.tongue : tint.mouth;
            for (let j = 0; j < along - 1; j++) {
              ctx.fillStyle = ctx.strokeStyle = css(
                colour,
                k === 2 ? 0.85 : 0.35 + (0.65 * j) / along,
              );
              ctx.lineWidth = 1;
              ctx.beginPath();
              for (let i = 0; i < across; i++) {
                const [x, y] = at(sheet, (j * across + i) * 3);
                if (i) ctx.lineTo(x, y);
                else ctx.moveTo(x, y);
              }
              for (let i = across - 1; i >= 0; i--)
                ctx.lineTo(
                  ...(at(sheet, ((j + 1) * across + i) * 3).slice(0, 2) as [number, number]),
                );
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
          });
        };
        for (const i of order) {
          const o = i * STRIDE;
          if (!mouthDone && depth[i] > mouthAt) mouth();
          const [cx, cy, cz] = [s[o + 4], s[o + 5], s[o + 6]];
          const [rx, ry, rz] = [s[o + 8], s[o + 9], s[o + 10]];
          let nx = ry * cz - rz * cy,
            ny = rz * cx - rx * cz,
            nz = rx * cy - ry * cx;
          const nl = Math.hypot(nx, ny, nz) || 1;
          nx /= nl;
          ny /= nl;
          nz /= nl;
          const [x, y] = [s[o], s[o + 1]];
          const facing = nx * (eye.x - x) + ny * (eye.y - y) + nz * (eye.z - s[o + 2]);
          if (facing < 0) continue;
          // Whatever still lies in the drawer stays hidden behind its front.
          if (!up && s[o + 1] < 0.02 && s[o + 2] < -0.14) continue;
          const wide = Math.hypot(cx, cy, cz);
          const light = 0.5 + 0.62 * Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
          const t = i * 4;
          const lift = wide * (0.25 + tint.data[t + 3] * 0.3);
          const put = (a: number, b: number) =>
            at([
              s[o] + cx * a + rx * b + nx * lift,
              s[o + 1] + cy * a + ry * b + ny * lift,
              s[o + 2] + cz * a + rz * b + nz * lift,
            ]);
          const px = wide * unit;
          for (const [thick, bright, move] of [
            [0.74, 0.42, 0],
            [0.48, 0.98, 0],
            [0.16, 1.45, -0.07],
          ]) {
            ctx.strokeStyle = shade(tint.data, t, light * bright);
            ctx.lineWidth = px * thick;
            ctx.beginPath();
            for (const side of [-1, 1]) {
              const a = put(side * 0.1 + move, 0.06),
                b = put(side * 0.33 + move, 0.92);
              ctx.moveTo(a[0], a[1]);
              ctx.lineTo(b[0], b[1]);
            }
            ctx.stroke();
          }
        }
        if (!mouthDone) mouth();
        for (let k = 0; k < 2; k++) {
          const o = k * 9;
          const b = cloth.buttons;
          const [x, y, scale] = at(b, o);
          const n = b[o + 5];
          if (n < 0.05) continue;
          const r = button.sizes[k] * scale;
          const turn = Math.atan2(-b[o + 4], b[o + 3]);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(turn);
          ctx.scale(Math.max(0.25, n), 1);
          ctx.rotate(-turn);
          const c = tint.buttons[k];
          for (const [size, light, lift] of [
            [1, 0.45, 0.07],
            [1, 1, 0],
            [0.78, 0.72, 0],
            [0.7, 0.92, 0.03],
          ]) {
            ctx.fillStyle = css(c, light);
            ctx.beginPath();
            ctx.arc(0, r * lift, r * size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = css(c, 0.08);
          for (let q = 0; q < button.holes[k]; q++) {
            const a = button.holes[k] > 3 ? Math.PI / 4 + (q * Math.PI) / 2 : q * Math.PI;
            ctx.beginPath();
            ctx.arc(Math.cos(a) * r * 0.27, Math.sin(a) * r * 0.27, r * 0.115, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        strands.set(new Float32Array(strands.length));
        tangle(cloth.buttons, strands, 0, 13);
        for (let i = 0; i < 4; i++) {
          const o = i * 13;
          const k = i < 2 ? 0 : 1;
          if (cloth.buttons[k * 9 + 5] < 0.15) continue;
          const a = at(strands, o),
            b = at(strands, o + 3),
            c = at(strands, o + 6);
          ctx.strokeStyle = '#1d1d1f';
          ctx.lineWidth = Math.max(1.4, strands[o + 12] * 2 * a[2]);
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]);
          ctx.stroke();
        }
        for (let i = 0; i < STRANDS; i++) {
          const a = at(pose.hair, i * 9),
            b = at(pose.hair, i * 9 + 3),
            c = at(pose.hair, i * 9 + 6);
          for (const [thick, light] of [
            [0.05, 0.45],
            [0.032, 1.05],
          ]) {
            ctx.strokeStyle = css(tint.hair, light);
            ctx.lineWidth = thick * a[2];
            ctx.beginPath();
            ctx.moveTo(a[0], a[1]);
            ctx.quadraticCurveTo(b[0], b[1], c[0], c[1]);
            ctx.stroke();
          }
        }
      };

      // An arm comes up behind the front; an empty sock hangs over it.
      const inside = scene.socks.map(({ puppet }) => puppet.reach > 2.4 && puppet.head.y > 0.35);
      inside.forEach((yes, i) => yes && sock(i, true));
      ctx.fillStyle = css(scene.wood);
      ctx.fillRect(0, edge + 2, width, height);
      cast();
      knobs();
      inside.forEach((yes, i) => !yes && sock(i, false));
    },
  };
}
