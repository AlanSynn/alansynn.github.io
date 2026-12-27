// The board gets shorter. One Bori keeps all of her hello and it gets smaller, the other keeps
// less of it at full size. Both say it at the same time, and somebody has to choose.

import { PARTS, REST, SHOULDER, WHEEL, lift, pose, type Part } from './bori';
import { INK, PALE, art, draw, figure, gear, legs, works, type Look } from './flat';
import { SHORTEST, initialLength, SPEED, wheel } from './line';
import { Loose } from './loose';
import type { Maker, Way as Kind } from './maker';
import { gaps, saw, squeeze, type Cut, type Gap } from './short';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const MARGIN = 152,
  FLOOR = 58,
  ZOOM = 4.2; // room for her on the left and for the handle below, the shortest board, and how much closer the lens looks
const LOOK: Look = { wire: '#a9bcf0', wood: '#5f83ea', seam: '#2148c7' },
  RUNWAY = '#3a62dc',
  LENS = '#1a3ba9';

class Way {
  readonly kind: Kind;
  readonly end: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly g: CanvasRenderingContext2D;
  private loose = new Loose();
  holes: Gap[][] = [];
  private W = 0;
  private H = 0;
  scale = 1;
  cut!: Cut;
  squeezed = 1;

  constructor(el: HTMLElement) {
    this.kind = el.dataset.way as Kind;
    this.end = el.querySelector('[data-end]')!;
    this.canvas = el.querySelector('canvas')!;
    this.g = this.canvas.getContext('2d')!;
  }
  size(whole: number) {
    const k = Math.min(devicePixelRatio, 2);
    this.W = this.canvas.clientWidth;
    this.H = this.canvas.clientHeight;
    this.canvas.width = this.W * k;
    this.canvas.height = this.H * k;
    this.scale = Math.min((this.H - FLOOR) / 402, this.W / (MARGIN + whole + 46));
    this.end.style.height = `${(this.scale * 118 + FLOOR).toFixed(0)}px`;
  }
  shorten(line: Float32Array, long: number) {
    this.cut = this.kind === 'all' ? squeeze(line, long) : saw(line, long);
    this.squeezed = this.kind === 'all' ? long / line.length : 1;
    this.holes = gaps(this.cut, WHEEL.paw);
    this.end.style.transform = `translateX(${((MARGIN + long) * this.scale).toFixed(1)}px)`;
  }
  /** How high each wheel is when the paw's wheel is at x. */
  heights(wheels: Record<Part, number>, x: number) {
    const out = {} as Record<Part, number>;
    for (const p of PARTS) out[p] = wheel(this.cut.at, x + wheels[p] - wheels.paw, WHEEL[p]) - REST;
    return out;
  }
  draw(
    maker: Maker,
    picture: ReturnType<typeof art>,
    whole: Cut,
    time: number,
    was: number,
    dt: number,
  ) {
    const { g, W, H, scale, cut, kind, squeezed } = this,
      late = maker.wheels.paw - Math.min(...Object.values(maker.wheels)) + 20;
    const x = clamp(time * SPEED * squeezed, 0, Math.min(cut.long + late, W / scale - MARGIN - 50)),
      up = this.heights(maker.wheels, x),
      held = pose(up),
      swings = this.loose.step(held, maker.body, dt);
    const middle = x - maker.wheels.paw,
      k = this.canvas.width / W,
      edge = W / scale - MARGIN;
    /** The table and the board on it. What she lost is painted in her color. Drawn once for the row and once more, closer, in the lens */
    const table = (fine: number) => {
      const { tint } = maker.body;
      // The end that was cut off stands behind her, and plain board goes on in front of it
      if (kind === 'part' && cut.long < whole.long - 1) {
        g.beginPath();
        g.moveTo(cut.long, 0);
        for (let u = cut.long; u < whole.long; u += fine) g.lineTo(u, whole.at(u));
        g.lineTo(whole.long, 0);
        g.fillStyle = tint;
        g.fill();
      }
      g.fillStyle = RUNWAY;
      g.fillRect(-MARGIN - 40, 0, edge + MARGIN + 80, REST);
    };
    const board = (fine: number) => {
      g.beginPath();
      g.moveTo(0, 0);
      for (let u = 0; u < cut.long; u += fine) g.lineTo(u, cut.at(u));
      g.lineTo(cut.long, cut.at(cut.long));
      g.lineTo(cut.long, 0);
      g.fillStyle = PALE;
      g.fill();
      g.fillStyle = maker.body.tint;
      for (const hole of this.holes) {
        g.beginPath();
        for (const { x: u, low } of hole) g.lineTo(u, low);
        for (const { x: u, high } of [...hole].reverse()) g.lineTo(u, high);
        g.fill();
      }
    };
    const near = () =>
      g.setTransform(k * scale, 0, 0, -k * scale, k * scale * MARGIN, k * (H - FLOOR));
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, W, H);
    near();
    table(1);
    g.save();
    g.translate(middle, 0);
    legs(g, LOOK);
    g.restore();
    board(1);
    this.lens(x, up.paw, was, (fine) => {
      table(fine);
      board(fine);
    });
    near();
    g.translate(middle, 0);
    works(g, up, maker.wheels, middle, LOOK);
    figure(g, maker.body, picture, this.loose.pose(held));
    // Where her paw would be on the board she started with
    if (Math.abs(was - held.paw) > 0.035) {
      g.translate(...SHOULDER);
      g.rotate(was);
      g.setLineDash([4.5, 4]);
      draw(
        g,
        picture.arm.slice(0, 2).map(({ d }) => ({ d, line: '#fff', width: 1.7 })),
      );
      g.setLineDash([]);
    }
    return swings;
  }
  /** The paw's wheel, closer. A dashed wheel shows where it would have to be. */
  private lens(x: number, up: number, was: number, ground: (fine: number) => void) {
    const { g, W, H, scale } = this,
      k = this.canvas.width / W,
      r = Math.min(H * 0.24, W * 0.18),
      cx = W - r - (W < 500 ? 14 : 2),
      cy = r + 2,
      near = scale * ZOOM * 0.8,
      y = REST + up + WHEEL.paw,
      hub = lift(was) + REST + WHEEL.paw;
    const sx = (MARGIN + x) * scale,
      sy = H - FLOOR - y * scale,
      small = r / ZOOM,
      a = Math.atan2(cy - sy, cx - sx),
      gap = Math.hypot(cy - sy, cx - sx);
    g.setTransform(k, 0, 0, k, 0, 0);
    g.strokeStyle = '#fff';
    g.lineWidth = 1.5;
    if (gap > r + small) {
      const spread = Math.acos((r - small) / gap);
      for (const s of [-1, 1]) {
        const b = a + Math.PI + s * spread * -1;
        g.beginPath();
        g.moveTo(sx + Math.cos(b) * small, sy + Math.sin(b) * small);
        g.lineTo(cx + Math.cos(b) * r, cy + Math.sin(b) * r);
        g.globalAlpha = 0.45;
        g.stroke();
        g.globalAlpha = 1;
      }
    }
    g.beginPath();
    g.arc(sx, sy, small, 0, 7);
    g.stroke();
    g.save();
    g.beginPath();
    g.arc(cx, cy, r, 0, 7);
    g.fillStyle = LENS;
    g.fill();
    g.clip();
    g.setTransform(k * near, 0, 0, -k * near, k * (cx - x * near), k * (cy + (y - 5) * near));
    ground(0.25);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, y + 60);
    g.lineWidth = 3.4;
    g.strokeStyle = LOOK.wire;
    g.stroke();
    gear(g, x, y, WHEEL.paw, -x / WHEEL.paw, LENS);
    if (Math.abs(hub - y) > 0.6) {
      g.beginPath();
      g.arc(x, hub, WHEEL.paw, 0, 7);
      g.setLineDash([1.7, 1.3]);
      g.lineWidth = 0.55;
      g.strokeStyle = INK;
      g.stroke();
      g.setLineDash([]);
    }
    g.restore();
    g.setTransform(k, 0, 0, k, 0, 0);
    g.beginPath();
    g.arc(cx, cy, r, 0, 7);
    g.lineWidth = 3;
    g.strokeStyle = '#fff';
    g.stroke();
  }
}

export function plan(root: HTMLElement, maker: Maker) {
  const ways = [...root.querySelectorAll<HTMLElement>('[data-way]')].map((el) => new Way(el)),
    [all] = ways;
  const text = (q: string) => root.querySelector<HTMLElement>(q)!,
    say = JSON.parse(document.querySelector('[data-say]')!.textContent!) as Record<string, string>;
  let line = maker.hello,
    long = initialLength(line.length),
    picture = art(maker.body),
    whole = squeeze(line, line.length);
  let moment = 0,
    time = 0,
    playing = false,
    holding = false,
    shown = false,
    last = 0,
    request = 0;

  const before = (t: number) =>
    pose({
      paw: wheel(whole.at, clamp(t * SPEED, 0, line.length), WHEEL.paw) - REST,
      ear: 0,
      head: 0,
    }).paw;
  const now = (t: number) =>
    pose({ ...all.heights(maker.wheels, clamp(t * SPEED * all.squeezed, 0, all.cut.long)) }).paw;
  const seconds = () => line.length / SPEED;
  /** The notch that is hardest for her wheel to get into, and how far that leaves her paw from where it was. */
  function hardest() {
    let at = line.indexOf(Math.max(...line)) / line.length,
      deep = 0;
    for (const { x, low, high } of all.holes.flat())
      if (high - low > deep) {
        deep = high - low;
        at = x / all.cut.long;
      }
    const t = at * seconds();
    return { at: t, by: deep ? Math.abs(now(t) - before(t)) : 0 };
  }

  function measure() {
    for (const w of ways) w.shorten(line, long);
    const miss = Math.round((hardest().by * 180) / Math.PI),
      gone = Math.round(100 - (100 * long) / line.length),
      cm = String(long / 10);
    const slow = (maker.wheels.paw - maker.wheels.head) / SPEED,
      late = slow * (line.length / long - 1);
    text('[data-note="all"]').textContent =
      miss < 1
        ? say.allFits
        : say.allNote.replace('{n}', String(miss)) +
          (late > 0.15 ? ` ${say.allLate.replace('{s}', late.toFixed(1))}` : '');
    text('[data-note="part"]').textContent =
      gone < 1 ? say.partFits : say.partNote.replace('{n}', String(gone));
    for (const w of ways) {
      w.end.setAttribute('aria-valuenow', cm);
      w.end.setAttribute('aria-valuetext', `${cm} cm`);
      w.end.querySelector('[data-long]')!.textContent = `${cm} cm`;
    }
  }
  /** A new hello: find the moment that is hardest to keep, and wait there. */
  function begin() {
    line = maker.hello;
    whole = squeeze(line, line.length);
    long = initialLength(line.length);
    for (const w of ways) {
      w.size(line.length);
      w.end.setAttribute('aria-valuemax', String(line.length / 10));
      w.shorten(line, long);
    }
    time = moment = hardest().at;
    measure();
  }
  function paint(dt: number) {
    let swings = false;
    for (const w of ways) swings = w.draw(maker, picture, whole, time, before(time), dt) || swings;
    return swings;
  }
  function tick(ms: number) {
    request = 0;
    const dt = Math.min(0.04, Math.max(0.001, ms / 1000 - last));
    last = ms / 1000;
    let busy = holding;
    if (playing) {
      time += dt;
      busy = true;
      if (
        time >
        seconds() + Math.max(0, maker.wheels.paw - maker.wheels.head) / (SPEED * all.squeezed)
      )
        playing = false;
    } else if (Math.abs(time - moment) > 0.004) {
      time += (moment - time) * (1 - Math.exp(-dt * 6));
      busy = true;
    } else time = moment;
    if ((paint(dt) || busy) && shown) go();
  }
  const go = () => {
    if (!request && shown && !document.hidden) {
      if (performance.now() / 1000 - last > 0.1) last = performance.now() / 1000 - 0.016;
      request = requestAnimationFrame(tick);
    }
  };
  const play = () => {
    time = 0;
    playing = true;
    go();
  };

  function shorten(to: number) {
    long = clamp(Math.round(to), SHORTEST, line.length);
    playing = false;
    measure();
    if (maker.kept) {
      maker.kept.long = long;
      maker.say('kept');
    }
    go();
  }
  const keeps = [...root.querySelectorAll<HTMLButtonElement>('[data-keep]')];
  for (const b of keeps)
    b.addEventListener('click', () => {
      const way = b.dataset.keep as Kind;
      maker.kept = maker.kept?.way === way ? null : { way, long };
      maker.say('kept');
    });
  function mark() {
    if (maker.kept) root.dataset.kept = maker.kept.way;
    else delete root.dataset.kept;
    for (const b of keeps) {
      b.setAttribute('aria-pressed', String(maker.kept?.way === b.dataset.keep));
      b.textContent = say.keep.replace('{name}', maker.name);
    }
    text('[data-who]').textContent = maker.name;
  }
  for (const w of ways) {
    let from: { x: number; long: number } | null = null;
    w.end.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      w.end.setPointerCapture(e.pointerId);
      from = { x: e.clientX, long };
      holding = true;
      root.dataset.holding = '';
      shorten(long);
    });
    w.end.addEventListener('pointermove', (e) => {
      if (from) shorten(from.long + (e.clientX - from.x) / w.scale);
    });
    for (const type of ['pointerup', 'pointercancel'])
      w.end.addEventListener(type, () => {
        if (!from) return;
        from = null;
        holding = false;
        delete root.dataset.holding;
        if (!calm.matches) play();
      });
    w.end.addEventListener('keydown', (e) => {
      const by = (
        {
          ArrowLeft: -10,
          ArrowDown: -10,
          ArrowRight: 10,
          ArrowUp: 10,
          PageDown: -50,
          PageUp: 50,
          Home: -9999,
          End: 9999,
        } as Record<string, number>
      )[e.key];
      if (by) {
        e.preventDefault();
        shorten(long + by);
      }
    });
  }
  text('[data-both]').addEventListener('click', play);
  maker.on((news) => {
    if (news === 'body') picture = art(maker.body);
    if (news === 'hello') {
      maker.kept = null;
      begin();
      maker.say('kept');
    }
    if (news === 'wheels') begin();
    if (news === 'kept' || news === 'name') mark();
    if (shown) go();
    else if (news !== 'name') paint(0);
  });
  const sizes = new ResizeObserver(() => {
    for (const w of ways) w.size(line.length);
    measure();
    paint(0);
  });
  begin();
  mark();
  sizes.observe(root);
  let met = false;
  new IntersectionObserver(
    ([e]) => {
      shown = e.isIntersecting;
      if (e.intersectionRatio > 0.45 && !met) {
        met = true;
        if (!calm.matches) play();
      }
      go();
    },
    { threshold: [0, 0.5] },
  ).observe(root);
  document.addEventListener('visibilitychange', go);
  root.dataset.ready = '';
}
