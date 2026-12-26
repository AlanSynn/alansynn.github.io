// The same flower by daylight: pressed flat on paper, with only the visitor's own petal taped down.
// Every copy can be brushed away. Under them is the rule that placed them, in pencil.
import { GOLDEN, PETALS, petals } from './flower';
import { SAMPLES, ease, type Stroke } from './stroke';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Lengths are multiples of the flower's reach, with y upwards from its middle. */
interface Leaf {
  x: number;
  y: number;
  turn: number;
  vx: number;
  vy: number;
  spin: number;
  /** How far it is off the paper, from 0 to 1. */
  up: number;
  shown: number;
  /** Flying petals leave the page; sliding ones come to rest on it. */
  flying: boolean;
  gone: boolean;
  /** On its way back to its place: where from, and how far along. */
  back: { x: number; y: number; turn: number; wait: number; t: number } | null;
}
interface Place {
  /** Middle and reach in CSS pixels, and device pixels per CSS pixel. */
  x: number;
  y: number;
  reach: number;
  dpr: number;
  width: number;
  height: number;
}
interface Sprite {
  image: HTMLCanvasElement;
  shadow: HTMLCanvasElement;
  /** Left and top edge, and pixels per unit. */
  left: number;
  top: number;
  scale: number;
}

/** Tissue colours from the base of a petal to its tip. */
const TINTS = [
  ['#a8236b', '#ea7fb4', '#f9d3e6'],
  ['#8f2a8c', '#dc83c9', '#f3d2ef'],
  ['#b32a5b', '#f08fab', '#fbdcdf'],
  ['#6d3aa8', '#b98be0', '#e6d5f6'],
  ['#983090', '#d889d6', '#f0daf3'],
  ['#5a43b8', '#a394e6', '#dcd8f8'],
];
const OWN = ['#e0301e', '#ff8a1f', '#ffcf5a'];
const PENCIL = '#5a5670';
export const PAPER = '#fafafc';

const make = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(width));
  canvas.height = Math.max(1, Math.ceil(height));
  return canvas;
};
const noise = (() => {
  let tile: HTMLCanvasElement | null = null;
  return () => {
    if (tile) return tile;
    tile = make(220, 220);
    const ctx = tile.getContext('2d')!;
    // Short pale and dark fibres.
    for (let i = 0; i < 520; i++) {
      const [x, y, a] = [Math.random() * 220, Math.random() * 220, Math.random() * Math.PI];
      const long = 3 + Math.random() * 9;
      ctx.strokeStyle = Math.random() < 0.5 ? 'rgba(70,60,110,0.032)' : 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(
        x + Math.cos(a) * long,
        y + Math.sin(a) * long,
        x + Math.cos(a + 0.5) * long * 1.6,
        y + Math.sin(a + 0.5) * long * 1.6,
      );
      ctx.stroke();
    }
    return tile;
  };
})();

/** One petal's flat shape, and the lines that run along it. */
class Shape {
  readonly mid: [number, number];
  readonly box = { left: 0, right: 0, top: 0, bottom: 0 };
  private readonly side: [number, number][] = [];

  constructor(readonly stroke: Stroke) {
    const { data } = stroke;
    let [x, y, total] = [0, 0, 0];
    for (let i = 0; i < SAMPLES; i++) {
      const a = Math.max(0, i - 2) * 4,
        b = Math.min(SAMPLES - 1, i + 2) * 4;
      const [dx, dy] = [data[b] - data[a], data[b + 1] - data[a + 1]];
      const long = Math.hypot(dx, dy) || 1;
      this.side.push([-dy / long, dx / long]);
      const [u, v, w] = [
        data[i * 4],
        data[i * 4 + 1],
        data[i * 4 + 3] * stroke.tip(i / (SAMPLES - 1)),
      ];
      this.box.left = Math.min(this.box.left, u - w);
      this.box.right = Math.max(this.box.right, u + w);
      this.box.bottom = Math.min(this.box.bottom, v - w);
      this.box.top = Math.max(this.box.top, v + w);
      x += u * w;
      y += v * w;
      total += w;
    }
    this.mid = [x / total, y / total];
  }
  /** Position at s along the move and w across it. */
  at(s: number, w: number): [number, number] {
    const { data } = this.stroke;
    const f = clamp(s, 0, 1) * (SAMPLES - 1),
      i = Math.min(SAMPLES - 2, Math.floor(f)),
      k = f - i;
    const read = (o: number) => mix(data[i * 4 + o], data[(i + 1) * 4 + o], k);
    const [nx, ny] = [
      mix(this.side[i][0], this.side[i + 1][0], k),
      mix(this.side[i][1], this.side[i + 1][1], k),
    ];
    const wide = read(3) * this.stroke.tip(clamp(s, 0, 1)) * w;
    return [read(0) + nx * wide, read(1) + ny * wide];
  }
  line(to: (p: [number, number]) => [number, number], w: number, from = 0, end = 1) {
    const path = new Path2D();
    for (let i = 0; i <= 60; i++)
      path[i ? 'lineTo' : 'moveTo'](...to(this.at(mix(from, end, i / 60), w)));
    return path;
  }
  outline(to: (p: [number, number]) => [number, number]) {
    const path = new Path2D();
    // Points crowd towards both ends, where the outline turns fastest.
    const s = (i: number) => 1 - Math.pow(0.5 + 0.5 * Math.cos((Math.PI * i) / 90), 1.6);
    for (let i = 0; i <= 90; i++) path[i ? 'lineTo' : 'moveTo'](...to(this.at(s(i), 1)));
    for (let i = 90; i >= 0; i--) path.lineTo(...to(this.at(s(i), -1)));
    path.closePath();
    return path;
  }
  /** Just the end of the petal, as a pencil would hint at it. */
  tip(to: (p: [number, number]) => [number, number]) {
    const path = new Path2D();
    const far = 20;
    for (let i = -far; i <= far; i++)
      path[i > -far ? 'lineTo' : 'moveTo'](
        ...to(this.at(1 - 0.17 * Math.abs(i / far) ** 2.6, Math.sign(i) || 0)),
      );
    return path;
  }
}

/** Paints one petal once; the page then stamps it three hundred times. */
function stamp(shape: Shape, [deep, middle, pale]: string[], scale: number, own = false): Sprite {
  const { box } = shape;
  const rim = 9 / scale;
  const left = box.left - rim,
    top = box.top + rim;
  const image = make(
    (box.right - box.left + rim * 2) * scale,
    (box.top - box.bottom + rim * 2) * scale,
  );
  const to = ([u, v]: [number, number]): [number, number] => [
    (u - left) * scale,
    (top - v) * scale,
  ];
  const ctx = image.getContext('2d')!;
  const path = shape.outline(to);
  const line = Math.max(0.6, scale / 420);

  // A thin shade under the edge lifts each petal off the one below.
  ctx.save();
  ctx.shadowColor = 'rgba(70, 20, 80, 0.34)';
  ctx.shadowBlur = Math.min(8, scale * 0.016);
  ctx.shadowOffsetY = Math.min(3, scale * 0.005);
  const tissue = ctx.createLinearGradient(...to([0, 0]), ...to([1, 0]));
  tissue.addColorStop(0, deep);
  tissue.addColorStop(0.16, deep);
  tissue.addColorStop(own ? 0.55 : 0.46, middle);
  tissue.addColorStop(1, pale);
  ctx.fillStyle = tissue;
  ctx.fill(path);
  ctx.restore();

  ctx.save();
  ctx.clip(path);
  // Pressing drives the colour outwards into the rim and leaves the veins behind.
  ctx.globalCompositeOperation = 'multiply';
  ctx.strokeStyle = middle;
  for (const [wide, alpha] of [
    [0.05, 0.16],
    [0.026, 0.24],
    [0.01, 0.5],
  ]) {
    ctx.globalAlpha = alpha;
    ctx.lineWidth = wide * scale;
    ctx.stroke(path);
  }
  ctx.strokeStyle = own ? '#d4541a' : deep;
  for (let k = -3; k <= 3; k++) {
    ctx.globalAlpha = k ? 0.17 : 0.3;
    ctx.lineWidth = line * (k ? 1 : 1.5);
    ctx.stroke(shape.line(to, k * 0.25, 0.04, 0.97 - Math.abs(k) * 0.05));
  }
  ctx.globalAlpha = 0.9;
  ctx.globalCompositeOperation = 'source-atop';
  ctx.fillStyle = ctx.createPattern(noise(), 'repeat')!;
  ctx.fillRect(0, 0, image.width, image.height);
  ctx.restore();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = own ? '#c2410c' : deep;
  ctx.lineWidth = line * 0.8;
  ctx.stroke(path);

  // The same shape, dark and out of focus.
  const shadow = make(image.width, image.height);
  const soft = shadow.getContext('2d')!;
  soft.shadowColor = 'rgba(50, 20, 80, 0.5)';
  soft.shadowBlur = Math.min(18, scale * 0.045);
  soft.shadowOffsetX = image.width * 2;
  soft.translate(-image.width * 2, 0);
  soft.fill(path);
  return { image, shadow, left, top, scale };
}

interface Options {
  root: HTMLElement;
  /** Called when the number of copies still lying in the flower changes. */
  left(copies: number): void;
}

export class Pressed {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly spot: HTMLElement;
  private stroke: Stroke | null = null;
  private shape!: Shape;
  private leaves: Leaf[] = [];
  private place: Place = { x: 0, y: 0, reach: 1, dpr: 1, width: 0, height: 0 };
  private sprites: { full: Sprite; half: Sprite }[] = [];
  private own: Sprite | null = null;
  private paper: HTMLCanvasElement | null = null;
  private made = '';
  private frame = 0;
  private then = 0;
  private seen = false;
  /** Enough of the flower is in view to lay it down. */
  private ready = false;
  private fresh = false;
  private hand: { id: number; x: number; y: number; at: number } | null = null;
  private near: { x: number; y: number } | null = null;
  private wind = { x: 1, y: 0 };
  private time = 0;
  /** Copies still where the flower put them. */
  copies = PETALS - 1;

  constructor(private readonly options: Options) {
    const { root } = options;
    this.canvas = root.querySelector('canvas')!;
    this.ctx = this.canvas.getContext('2d')!;
    this.spot = root.querySelector<HTMLElement>('[data-flower]')!;
    new ResizeObserver(() => this.measure()).observe(root);
    new IntersectionObserver(
      ([{ isIntersecting, intersectionRatio }]) => {
        this.seen = isIntersecting;
        this.ready = intersectionRatio > 0.3;
        this.wake();
      },
      { threshold: [0, 0.31] },
    ).observe(this.spot);
    this.listen();
    // The numbers in pencil need their typeface before they are drawn.
    document.fonts.load('500 16px "IBM Plex Mono"').then(() => {
      this.made = '';
      this.ahead();
      this.wake();
    });
  }

  private measure() {
    const { clientWidth: width, clientHeight: height } = this.options.root;
    const { spot } = this;
    if (!width) return;
    this.place = {
      width,
      height,
      dpr: Math.min(2, window.devicePixelRatio || 1),
      reach: Math.min(spot.offsetWidth, spot.offsetHeight) / 2,
      x: spot.offsetLeft + spot.offsetWidth / 2,
      y: spot.offsetTop + spot.offsetHeight / 2,
    };
    this.ahead();
    this.wake();
  }

  /** Lays a new flower down the next time this page is in view. */
  press(stroke: Stroke) {
    if (stroke === this.stroke) return;
    this.stroke = stroke;
    this.shape = new Shape(stroke);
    this.made = '';
    this.leaves = petals.map(() => ({
      x: 0,
      y: 0,
      turn: 0,
      vx: 0,
      vy: 0,
      spin: 0,
      up: 0,
      shown: 1,
      flying: false,
      gone: false,
      back: null,
    }));
    this.later = [];
    this.leaves.forEach((leaf, i) => {
      this.home(i);
      leaf.shown = 0;
    });
    this.fresh = true;
    this.count();
    this.ahead();
    this.wake();
  }

  private spotOf(i: number) {
    const { size, turn } = petals[i];
    const a = turn + this.stroke!.angle;
    const [u, v] = this.shape.mid;
    return {
      x: (u * Math.cos(a) - v * Math.sin(a)) * size,
      y: (u * Math.sin(a) + v * Math.cos(a)) * size,
      turn: a,
    };
  }
  private home(i: number) {
    Object.assign(this.leaves[i], this.spotOf(i), {
      vx: 0,
      vy: 0,
      spin: 0,
      up: 0,
      shown: 1,
      flying: false,
      gone: false,
      back: null,
    });
  }

  /** Brings every petal back, from above when the flower is new and from where they went otherwise. */
  return(above = false) {
    this.leaves.forEach((leaf, i) => {
      const home = this.spotOf(i);
      if (calm.matches || (!i && !above)) return this.home(i);
      const { seed } = petals[i];
      const a = seed * 40;
      const from = above
        ? { x: home.x * 1.16, y: home.y * 1.16 + 0.05, turn: home.turn + (seed - 0.5) * 0.5 }
        : leaf.gone
          ? {
              x: home.x + Math.cos(a) * 0.5 + this.wind.x * 1.3,
              y: home.y + Math.sin(a) * 0.5 + this.wind.y * 1.3,
              turn: home.turn + (seed - 0.5) * 6,
            }
          : { x: leaf.x, y: leaf.y, turn: leaf.turn };
      if (above || leaf.gone) leaf.shown = 0;
      Object.assign(leaf, { ...from, vx: 0, vy: 0, spin: 0, gone: false, flying: false });
      leaf.back = {
        ...from,
        wait: (above ? 0.0042 : 0.0026) * (i || PETALS + 30) + 0.05 * seed,
        t: 0,
      };
    });
    this.copies = PETALS - 1;
    this.options.left(this.copies);
    this.wake();
  }
  /** One long breath across the whole page. */
  blow() {
    if (calm.matches) for (const leaf of this.leaves.slice(1)) leaf.gone = true;
    this.leaves.forEach((leaf, i) => {
      if (!i || leaf.gone) return;
      const { seed } = petals[i];
      leaf.back = null;
      leaf.flying = false;
      this.later.push({ i, at: this.time + (leaf.x + 1) * 0.36 + seed * 0.24 });
    });
    this.wind = { x: 1, y: 0.25 };
    this.count();
    this.wake();
  }
  private later: { i: number; at: number }[] = [];

  private count() {
    let copies = 0;
    this.leaves.forEach((leaf, i) => {
      if (!i || leaf.gone || leaf.flying) return;
      const home = this.spotOf(i);
      if (leaf.back || Math.hypot(leaf.x - home.x, leaf.y - home.y) < 0.3) copies++;
    });
    if (copies === this.copies) return;
    this.copies = copies;
    this.options.left(copies);
  }

  private wake() {
    if (this.frame || !this.seen || !this.stroke || document.hidden) return;
    this.then = performance.now();
    this.frame = requestAnimationFrame((now) => this.tick(now));
  }
  private tick(now: number) {
    this.frame = 0;
    const seconds = clamp((now - this.then) / 1000, 0, 0.04);
    this.then = now;
    this.time += seconds;
    if (this.fresh && (this.ready || calm.matches)) {
      this.fresh = false;
      this.return(true);
    }
    const moving = this.move(seconds);
    this.draw(this.ctx, this.place);
    if (moving && this.seen) this.frame = requestAnimationFrame((next) => this.tick(next));
  }

  private move(seconds: number) {
    let moving = !!this.later.length;
    this.later = this.later.filter(({ i, at }) => {
      if (at > this.time) return true;
      const leaf = this.leaves[i],
        { seed } = petals[i];
      Object.assign(leaf, {
        vx: 2.6 + seed * 2.4,
        vy: 0.4 + Math.sin(seed * 60) * 1.1,
        spin: (seed - 0.5) * 16,
        flying: true,
      });
      return false;
    });
    const { width, height, reach, x, y } = this.place;
    this.leaves.forEach((leaf, i) => {
      if (leaf.gone) return;
      const { back } = leaf;
      if (back) {
        moving = true;
        if (back.wait > 0) return void (back.wait -= seconds);
        back.t = Math.min(1, back.t + seconds / 0.62);
        const home = this.spotOf(i);
        const k = 1 - Math.pow(1 - back.t, 3);
        leaf.x = mix(back.x, home.x, k);
        leaf.y = mix(back.y, home.y, k);
        leaf.turn = mix(back.turn, home.turn, k);
        leaf.up = Math.sin(Math.PI * Math.pow(back.t, 0.7)) * 0.9 * (1 - back.t);
        leaf.shown = Math.max(leaf.shown, ease(0, 0.4, back.t));
        if (back.t === 1) this.home(i);
        return;
      }
      const speed = Math.hypot(leaf.vx, leaf.vy);
      // A petal under a resting pointer trembles, to show that it is loose.
      const near =
        this.near && !this.hand && i
          ? 1 - ease(0.05, 0.2, Math.hypot(leaf.x - this.near.x, leaf.y - this.near.y))
          : 0;
      const goal = leaf.flying ? 1 : Math.max(clamp(speed / 3, 0, 0.7), near * 0.24);
      if (Math.abs(goal - leaf.up) > 0.004) {
        leaf.up += (goal - leaf.up) * (1 - Math.exp(-seconds * 11));
        moving = true;
      }
      if (speed < 0.01 && Math.abs(leaf.spin) < 0.02) return;
      moving = true;
      if (leaf.flying) {
        // Off the paper it tumbles in the air for a moment and is gone.
        leaf.vy += (0.8 + Math.sin(this.time * 9 + i) * 2.4) * seconds;
        leaf.shown -= seconds * 0.95;
      }
      const drag = leaf.flying ? 0.7 : 2.4,
        rub = leaf.flying ? 0 : 5.5;
      const keep = Math.max(0, 1 - drag * seconds - (rub * seconds) / Math.max(speed, 1e-3));
      leaf.vx *= keep;
      leaf.vy *= keep;
      leaf.spin *= leaf.flying ? 1 - 0.5 * seconds : Math.exp(-seconds * 7);
      leaf.x += leaf.vx * seconds;
      leaf.y += leaf.vy * seconds;
      leaf.turn += leaf.spin * seconds;
      const [px, py] = [x + leaf.x * reach, y - leaf.y * reach];
      const out = reach * 0.6;
      if (leaf.shown <= 0 || px < -out || px > width + out || py < -out || py > height + out)
        leaf.gone = true;
    });
    this.count();
    // Nobody has to chase the last few.
    if (
      this.copies > 0 &&
      this.copies <= 14 &&
      !this.later.length &&
      !this.leaves.some(({ back }) => back)
    )
      this.gust();
    return moving || this.later.length > 0;
  }
  private gust() {
    this.leaves.forEach((leaf, i) => {
      if (!i || leaf.gone || leaf.flying) return;
      const { seed } = petals[i];
      const speed = 2.4 + seed * 2;
      Object.assign(leaf, {
        vx: this.wind.x * speed,
        vy: this.wind.y * speed + 0.5,
        spin: (seed - 0.5) * 14,
        flying: true,
      });
    });
  }

  /** Whatever the hand touches between two moments goes with it. */
  private sweep(from: { x: number; y: number }, to: { x: number; y: number }, seconds: number) {
    const [dx, dy] = [to.x - from.x, to.y - from.y];
    const long = Math.hypot(dx, dy);
    if (long < 1e-4) return;
    const [vx, vy] = [clamp(dx / seconds, -14, 14), clamp(dy / seconds, -14, 14)];
    const speed = Math.hypot(vx, vy);
    this.wind = { x: dx / long, y: dy / long };
    const palm = Math.max(0.115, 21 / this.place.reach);
    this.leaves.forEach((leaf, i) => {
      if (!i || leaf.gone || leaf.flying) return;
      const { size, seed } = petals[i];
      const [cos, sin] = [Math.cos(leaf.turn), Math.sin(leaf.turn)];
      let hit = Infinity;
      let arm = 0;
      for (const s of [0.5, 0.74, 0.96]) {
        const [u, v] = this.shape.at(s, 0);
        const [a, b] = [(u - this.shape.mid[0]) * size, (v - this.shape.mid[1]) * size];
        const [px, py] = [leaf.x + a * cos - b * sin, leaf.y + a * sin + b * cos];
        const k = clamp(((px - from.x) * dx + (py - from.y) * dy) / (long * long), 0, 1);
        const d = Math.hypot(px - from.x - dx * k, py - from.y - dy * k);
        if (d < hit) {
          hit = d;
          arm = ((px - leaf.x) * vy - (py - leaf.y) * vx) / Math.max(speed, 0.01);
        }
      }
      if (hit > palm + 0.05 * size) return;
      leaf.back = null;
      leaf.shown = 1;
      const go = 0.78 + 0.5 * seed;
      const aside = (Math.sin(seed * 91) * 0.32 * speed) / Math.max(long, 1e-4);
      leaf.vx = vx * go - dy * aside;
      leaf.vy = vy * go + dx * aside;
      leaf.spin = clamp(arm * 26 + (seed - 0.5) * 7, -12, 12) * clamp(speed / 3, 0.1, 1);
      leaf.flying = speed * go > 3.1;
    });
    this.wake();
  }

  private listen() {
    const { root } = this.options;
    const local = (event: PointerEvent) => {
      const box = root.getBoundingClientRect();
      const { x, y, reach } = this.place;
      return {
        x: (event.clientX - box.left - x) / reach,
        y: -(event.clientY - box.top - y) / reach,
      };
    };
    root.addEventListener('pointerdown', (event) => {
      if (event.button || (event.target as Element).closest('[data-ui]')) return;
      if (event.pointerType !== 'touch') event.preventDefault();
      this.hand = { id: event.pointerId, ...local(event), at: event.timeStamp };
      this.near = null;
      root.setPointerCapture(event.pointerId);
      root.dataset.sweeping = '';
      this.wake();
    });
    root.addEventListener('pointermove', (event) => {
      const at = local(event);
      if (this.hand?.id === event.pointerId) {
        const seconds = Math.max(0.004, (event.timeStamp - this.hand.at) / 1000);
        this.sweep(this.hand, at, seconds);
        this.hand = { ...this.hand, ...at, at: event.timeStamp };
      } else if (event.pointerType !== 'touch') {
        this.near = calm.matches ? null : at;
        if (Math.hypot(at.x, at.y) < 1.3) this.wake();
      }
    });
    const up = (event: PointerEvent) => {
      if (this.hand?.id !== event.pointerId) return;
      this.hand = null;
      delete root.dataset.sweeping;
      this.wake();
    };
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', up);
    root.addEventListener('pointerleave', () => {
      this.near = null;
      this.wake();
    });
  }

  /** Paints the petals and the plan for this size, one step at a time. */
  private *paint(place: Place): Generator<void> {
    const size = Math.round(place.reach * place.dpr);
    const sprites: Pressed['sprites'] = [];
    for (const tint of TINTS) {
      const full = stamp(this.shape, tint, size);
      yield;
      sprites.push({ full, half: stamp(this.shape, tint, size * 0.45) });
      yield;
    }
    this.sprites = sprites;
    this.own = stamp(this.shape, OWN, size, true);
    yield;
    this.paper = this.plan(place);
  }
  private start(place: Place) {
    const made = [
      Math.round(place.reach * place.dpr),
      place.width,
      place.height,
      place.x,
      place.y,
    ].join();
    if (this.made === made) return;
    this.made = made;
    this.work = this.paint(place);
  }
  /** Finishes the painting now. */
  private prepare(place: Place) {
    this.start(place);
    while (this.work && !this.work.next().done);
    this.work = null;
  }
  /** Does a little of the painting whenever nothing else is happening, so that it is dry when the page is reached. */
  private ahead() {
    if (!this.stroke || this.place.reach < 2) return;
    this.start(this.place);
    clearTimeout(this.timer);
    const step = () => {
      if (!this.work || this.work.next().done) return void (this.work = null);
      this.timer = window.setTimeout(step, 60);
    };
    this.timer = window.setTimeout(step, 700);
  }
  private work: Generator<void> | null = null;
  private timer = 0;
  private put(
    ctx: CanvasRenderingContext2D,
    place: Place,
    sprite: Sprite,
    leaf: Leaf,
    size: number,
    image: HTMLCanvasElement,
    dx = 0,
    dy = 0,
  ) {
    const { x, y, reach, dpr } = place;
    const [cos, sin] = [Math.cos(leaf.turn), Math.sin(leaf.turn)];
    const [u, v] = [sprite.left - this.shape.mid[0], sprite.top - this.shape.mid[1]];
    const k = (dpr * reach * size) / sprite.scale;
    ctx.setTransform(
      k * cos,
      -k * sin,
      k * sin,
      k * cos,
      dpr * (x + dx + reach * (leaf.x + size * (cos * u - sin * v))),
      dpr * (y + dy - reach * (leaf.y + size * (sin * u + cos * v))),
    );
    ctx.drawImage(image, 0, 0);
  }

  private draw(ctx: CanvasRenderingContext2D, place: Place, bare = false) {
    const { width, height, dpr } = place;
    const [w, h] = [Math.round(width * dpr), Math.round(height * dpr)];
    if (!bare && (this.canvas.width !== w || this.canvas.height !== h)) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.prepare(place);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!bare) ctx.clearRect(0, 0, w, h);
    ctx.drawImage(this.paper!, 0, 0);

    const lit = petals.length - 1;
    // Petals on the paper first, then the ones in the air.
    for (const air of [false, true])
      for (let i = 1; i <= lit; i++) {
        const leaf = this.leaves[i];
        if (leaf.gone || leaf.shown <= 0 || leaf.up > 0.12 !== air) continue;
        const { size, seed } = petals[i];
        const pick = this.sprites[Math.floor(seed * 97 + (i / PETALS) * 1.7) % TINTS.length];
        const sprite = size < 0.5 ? pick.half : pick.full;
        const big = size * (1 + 0.16 * leaf.up);
        if (leaf.up > 0.02) {
          ctx.globalAlpha = clamp(leaf.shown, 0, 1) * (0.75 - 0.35 * leaf.up);
          this.put(
            ctx,
            place,
            sprite,
            leaf,
            big,
            sprite.shadow,
            26 * leaf.up * size,
            34 * leaf.up * size,
          );
        }
        ctx.globalAlpha = clamp(leaf.shown * 1.6, 0, 1) * 0.94;
        this.put(ctx, place, sprite, leaf, big, sprite.image);
      }
    const mine = this.leaves[0];
    if (mine.up > 0.02) {
      ctx.globalAlpha = mine.shown * 0.5;
      this.put(
        ctx,
        place,
        this.own!,
        mine,
        1 + 0.2 * mine.up,
        this.own!.shadow,
        22 * mine.up,
        30 * mine.up,
      );
    }
    ctx.globalAlpha = mine.shown;
    this.put(ctx, place, this.own!, mine, 1 + 0.2 * mine.up, this.own!.image);
    ctx.globalAlpha = 1;
    this.moments(ctx, place, mine.shown * (mine.back ? ease(0.7, 1, mine.back.t) : 1));
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
  }

  /** What stays on the paper when the copies are gone: a faint stain, and the rule that placed them, in pencil. */
  private plan(place: Place) {
    const { x, y, reach, dpr, width, height } = place;
    const image = make(width * dpr, height * dpr);
    const ctx = image.getContext('2d')!;
    ctx.fillStyle = ctx.createPattern(noise(), 'repeat')!;
    ctx.fillRect(0, 0, image.width, image.height);
    ctx.globalAlpha = 0.028;
    petals.forEach(({ size, seed }, i) => {
      if (!i) return;
      const rest = { ...this.leaves[i], ...this.spotOf(i) };
      this.put(
        ctx,
        place,
        this.sprites[Math.floor(seed * 97) % TINTS.length].half,
        rest,
        size,
        this.sprites[Math.floor(seed * 97) % TINTS.length].half.image,
      );
    });
    ctx.setTransform(dpr, 0, 0, dpr, dpr * x, dpr * y);
    const { angle } = this.stroke!;
    ctx.strokeStyle = ctx.fillStyle = PENCIL;
    ctx.lineCap = 'round';
    ctx.font = '500 13px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    petals.forEach(({ turn, size, seed }, i) => {
      if (!i) return;
      const a = turn + angle;
      const [cos, sin] = [Math.cos(a) * size * reach, Math.sin(a) * size * reach];
      ctx.globalAlpha = 0.26 + 0.34 * seed * size;
      ctx.lineWidth = 0.55 + 0.5 * size;
      ctx.stroke(this.shape.tip(([u, v]) => [u * cos - v * sin, -(u * sin + v * cos)]));
      if (i > 8 || reach < 200) return;
      ctx.globalAlpha = 0.9;
      ctx.fillText(String(i), cos * 1.045, -sin * 1.045);
    });
    // The first turn, drawn out.
    ctx.globalAlpha = 0.8;
    ctx.lineWidth = 1.2;
    const r = reach * 0.17;
    const next = GOLDEN;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle + next) * reach * 0.9, -Math.sin(angle + next) * reach * 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r, -angle, -(angle + next), true);
    const end = angle + next - 0.03;
    const [ex, ey] = [Math.cos(end) * r, -Math.sin(end) * r];
    for (const side of [0.5, -0.5]) {
      ctx.moveTo(ex, ey);
      ctx.lineTo(
        ex + Math.cos(Math.PI / 2 - end + side) * 9,
        ey + Math.sin(Math.PI / 2 - end + side) * 9,
      );
    }
    ctx.stroke();
    const half = angle + next / 2;
    ctx.font = '500 16px "IBM Plex Mono", monospace';
    ctx.globalAlpha = 1;
    ctx.fillText(
      ((GOLDEN * 180) / Math.PI).toFixed(1) + '°',
      Math.cos(half) * (r + 38),
      -Math.sin(half) * (r + 24),
    );
    return image;
  }

  /** One dot for every thirtieth of a second of the visitor's move, and two strips of tape. */
  private moments(ctx: CanvasRenderingContext2D, { x, y, reach, dpr }: Place, shown: number) {
    if (shown <= 0) return;
    const { angle, seconds } = this.stroke!;
    ctx.setTransform(dpr, 0, 0, dpr, dpr * x, dpr * y);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const to = ([u, v]: [number, number]): [number, number] => [
      (u * cos - v * sin) * reach,
      -(u * sin + v * cos) * reach,
    ];
    ctx.globalAlpha = 0.75 * shown;
    ctx.fillStyle = '#4a1405';
    const count = Math.max(2, Math.round(seconds * 30));
    for (let i = 0; i <= count; i++) {
      ctx.beginPath();
      ctx.arc(
        ...to(this.shape.at(this.stroke!.at((i / count) * seconds), 0)),
        i % 30 ? 1.5 : 3,
        0,
        7,
      );
      ctx.fill();
    }
    for (const [s, tilt] of [
      [0.3, 0.16],
      [0.8, -0.12],
    ]) {
      const [a, b] = [to(this.shape.at(s, 1)), to(this.shape.at(s, -1))];
      const wide = Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]) + reach * 0.13, 46);
      const tall = clamp(reach * 0.075, 15, 26);
      ctx.save();
      ctx.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      ctx.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) + tilt);
      ctx.beginPath();
      const teeth = 5;
      for (let k = 0; k <= teeth * 2; k++)
        ctx[k ? 'lineTo' : 'moveTo'](
          -wide / 2 + (k % 2 ? 2.4 : 0),
          -tall / 2 + (k / (teeth * 2)) * tall,
        );
      for (let k = teeth * 2; k >= 0; k--)
        ctx.lineTo(wide / 2 - (k % 2 ? 2.4 : 0), -tall / 2 + (k / (teeth * 2)) * tall);
      ctx.closePath();
      ctx.globalAlpha = shown;
      ctx.shadowColor = 'rgba(40, 20, 80, 0.22)';
      ctx.shadowBlur = 5 * dpr;
      ctx.shadowOffsetY = 1.5 * dpr;
      ctx.fillStyle = 'rgba(236, 233, 255, 0.62)';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.globalAlpha = 0.5 * shown;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    }
  }

  /** The page as it lies now, as a picture to keep. */
  picture(lines: string[]) {
    const [width, height] = [1200, 1500];
    const canvas = make(width, height);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = ctx.createPattern(noise(), 'repeat')!;
    ctx.fillRect(0, 0, width, height);
    this.draw(ctx, { width, height, x: width / 2, y: 640, reach: 500, dpr: 1 }, true);
    this.made = '';
    ctx.fillStyle = '#1d1d1f';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    lines.forEach((line, i) => {
      ctx.font = i
        ? '400 27px "Hanken Grotesk", sans-serif'
        : '650 44px "Hanken Grotesk", sans-serif';
      ctx.fillStyle = i ? '#4a4a55' : '#1d1d1f';
      ctx.fillText(line, 84, height - 150 + i * 46);
    });
    this.wake();
    return new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
  }
}
