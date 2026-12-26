// The same wall on a 2D canvas, for browsers without WebGL. Flat light, same key, same swing.

import { Wall, branches, image, type Frame, type Look } from './wall';

const LIT = '#bccd84',
  SHADE = '#30503f',
  SHADOW = '#3d5b49';
const SPRITE = [-3.7, 7, 7.4, 18.3],
  MIDDLE = -2.4; // as in wall.ts

/** A picture as a silhouette in one colour, slightly out of focus. `from` and `share` pick a panel of it. */
function silhouette(
  picture: CanvasImageSource & { width: number; height: number },
  colour: string,
  blur: number,
  share = 1,
) {
  const w = picture.width * share,
    h = picture.height,
    c = document.createElement('canvas'),
    g = c.getContext('2d', { willReadFrequently: true })!;
  c.width = w;
  c.height = h;
  g.drawImage(picture, 0, 0, w, h, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h);
  for (let i = 0; i < d.data.length; i += 4) {
    d.data[i + 3] = Math.round((d.data[i] * d.data[i + 3]) / 255);
    d.data[i] = d.data[i + 1] = d.data[i + 2] = 0;
  }
  g.putImageData(d, 0, 0);
  const o = document.createElement('canvas'),
    q = o.getContext('2d')!;
  o.width = w;
  o.height = h;
  q.shadowColor = colour;
  q.shadowBlur = blur;
  q.shadowOffsetX = w * 2;
  q.drawImage(c, -w * 2, 0);
  return o;
}

export class PlainWall {
  private g: CanvasRenderingContext2D;
  private frame!: Frame;
  private wall = document.createElement('canvas');
  private marks: HTMLCanvasElement | null = null;
  private box = [0, 0, 1, 1];
  private pictures!: Record<
    'key' | 'shade' | 'bunch' | 'hand' | 'leaves',
    CanvasImageSource & { width: number; height: number }
  >;

  constructor(readonly canvas: HTMLCanvasElement) {
    this.g = canvas.getContext('2d')!;
  }
  async load(base: string) {
    const [key, shape, bunch, hand] = await Promise.all(
      ['key', 'key-shape', 'bunch', 'hand'].map((n) => image(`${base}${n}.webp`)),
    );
    this.pictures = {
      key,
      shade: silhouette(shape, SHADOW, 7, 0.5),
      bunch: silhouette(bunch, SHADOW, 5),
      hand: silhouette(hand, SHADOW, 9),
      leaves: silhouette(branches(), SHADOW, 7),
    };
  }
  set(frame: Frame) {
    const { width: W, height: H, nail, cm, edges, leaves: l = [-16.6, -8.3, 46, 46] } = frame,
      res = Math.min(devicePixelRatio, 2);
    this.frame = frame;
    for (const c of [this.canvas, this.wall]) {
      c.width = Math.round(W * res);
      c.height = Math.round(H * res);
    }
    // The patch of sun: the page and a little more, cut along each of the light's edges
    const l0 = -nail[0] / cm - 6,
      r0 = (W - nail[0]) / cm + 6,
      t0 = -nail[1] / cm - 6,
      b0 = (H - nail[1]) / cm + 6,
      aside = W + 900;
    let patch: [number, number][] = [
      [l0, t0],
      [r0, t0],
      [r0, b0],
      [l0, b0],
    ];
    for (const [nx, ny, d] of edges) {
      patch = patch.flatMap((p, i) => {
        const q = patch[(i + 1) % patch.length],
          a = p[0] * nx + p[1] * ny - d,
          b = q[0] * nx + q[1] * ny - d,
          t = a / (a - b);
        const cut: [number, number] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
        return [...(a >= 0 ? [p] : []), ...(a >= 0 !== b >= 0 ? [cut] : [])];
      });
    }
    const g = this.wall.getContext('2d')!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = SHADE;
    g.fillRect(0, 0, this.wall.width, this.wall.height);
    g.setTransform(cm * res, 0, 0, cm * res, nail[0] * res, nail[1] * res);
    g.save();
    g.shadowColor = LIT;
    g.shadowBlur = 1.8 * cm * res;
    g.shadowOffsetX = aside * res; // only its blur lands on the page
    g.beginPath();
    patch.forEach(([x, y]) => g.lineTo(x - aside / cm, y));
    g.closePath();
    g.fill();
    g.restore();
    g.globalAlpha = 0.75;
    g.translate(l[0], l[1]);
    g.scale(l[2] / 512, l[3] / 512);
    g.drawImage(this.pictures.leaves, 0, 0);
    g.globalAlpha = 1;
  }
  pencil(picture: HTMLCanvasElement, box: [number, number, number, number]) {
    const c = (this.marks ??= document.createElement('canvas')),
      g = c.getContext('2d')!;
    c.width = picture.width;
    c.height = picture.height;
    this.box = box;
    g.drawImage(picture, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#29332f';
    g.fillRect(0, 0, c.width, c.height);
  }
  draw({ key, shadow, hand = 0 }: Look) {
    const {
        g,
        frame: { nail, cm, width },
        pictures: p,
        box,
      } = this,
      res = this.canvas.width / width,
      set = () => g.setTransform(cm * res, 0, 0, cm * res, nail[0] * res, nail[1] * res);
    const cord = (length: number, wide: number, colour: string) => {
      g.strokeStyle = colour;
      g.lineWidth = wide;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, length);
      g.stroke();
    };
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(this.wall, 0, 0);
    set();
    if (this.marks) g.drawImage(this.marks, box[0], box[1], box[2], box[3]);
    if (hand) {
      const big = Math.max(0.8, hand),
        keys = big * 1.2,
        end = shadow.length * hand;
      g.save();
      g.rotate(shadow.angle * 0.05);
      g.scale(big, big);
      g.drawImage(p.hand, -34, -21, 38, 23);
      g.restore();
      g.rotate(-shadow.angle);
      cord(end - 4.2 * keys, 0.22, SHADOW);
      g.translate(0, end);
      g.scale(keys, keys);
      g.drawImage(p.bunch, -5, -5.2, 10, 10.4);
      return;
    }
    g.strokeStyle = SHADOW;
    g.lineWidth = 0.32;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(1.8, 1.44);
    g.stroke();
    g.save();
    g.translate(2.25, 1.8);
    g.rotate(-shadow.angle);
    cord(shadow.length + MIDDLE - SPRITE[1] + 0.1, 0.32, SHADOW);
    g.drawImage(p.shade, SPRITE[0], shadow.length + MIDDLE - SPRITE[1], SPRITE[2], SPRITE[3]);
    g.restore();
    if (key) {
      g.save();
      g.rotate(-key.angle);
      cord(key.length + MIDDLE - SPRITE[1] + 0.1, 0.4, '#e9e2c6');
      g.scale(Math.cos(key.turn), 1);
      g.drawImage(p.key, SPRITE[0], key.length + MIDDLE - SPRITE[1], SPRITE[2], SPRITE[3]);
      g.restore();
    }
    g.fillStyle = '#3c4446';
    g.beginPath();
    g.arc(0, 0, 0.46, 0, 7);
    g.fill();
    g.fillStyle = '#aab4b4';
    g.beginPath();
    g.arc(-0.12, -0.14, 0.15, 0, 7);
    g.fill();
  }
}

/** WebGL when the browser has it, and the plain wall when it does not or takes it away. */
export async function wallOn(canvas: HTMLCanvasElement, base: string, swapped: () => void) {
  const plain = async () => {
    const next = canvas.cloneNode() as HTMLCanvasElement,
      wall = new PlainWall(next);
    await wall.load(base);
    canvas.replaceWith(next);
    return wall;
  };
  try {
    const wall = new Wall(canvas);
    await wall.load(base);
    const now = { wall: wall as Wall | PlainWall };
    canvas.addEventListener(
      'webglcontextlost',
      async () => {
        now.wall = await plain();
        swapped();
      },
      { once: true },
    );
    return now;
  } catch {
    return { wall: (await plain()) as Wall | PlainWall };
  }
}
