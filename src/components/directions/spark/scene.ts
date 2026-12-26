// The night: one spark follows a hand, three hundred repeat it, and all but the first cool down.
import { PETALS, petals } from './flower';
import { paintWithGL } from './paint-gl';
import { paintOnPaper } from './paint-2d';
import { BURNS, Stroke, ease, type Point } from './stroke';

export interface Sky {
  width: number;
  height: number;
  dpr: number;
  time: number;
  /** Where the text is: left, top, right and bottom of up to three blocks. */
  words: Float32Array;
}
/** One flower, or the stroke it will grow from. */
export interface Bloom {
  stroke: Stroke;
  /** Middle and reach in CSS pixels. */
  x: number;
  y: number;
  reach: number;
  /** A hand is still drawing it, for this many seconds. */
  live: boolean;
  held: number;
  /** Seconds since the copies set off, and how much faster than the hand they go. */
  age: number;
  rate: number;
  /** Seconds since it was let go to make room for another. */
  fall: number;
  /** How far each petal has grown along its path. */
  heads: Float32Array;
  /** How far the middle has formed. */
  core: number;
  smoke: number;
  light: number;
  /** The visitor's own stroke rises to the top as the flower opens under it. */
  raise: number;
  flicker: number;
  /** A bead of light repeats the move at the hand's own pace: where it is, and how bright. */
  run: number;
  bead: number;
  /** Whether sparks keep drifting off the stroke. */
  drift: boolean;
  leanX: number;
  leanY: number;
  shown: number;
}
export interface Painter {
  readonly name: 'light' | 'paper';
  readonly lost: boolean;
  paint(sky: Sky, blooms: Bloom[]): void;
}
export type State = 'given' | 'live' | 'open' | 'alone';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** The longest a visitor waits for the copies to finish. */
const PATIENCE = 1.5;
/** By this age nothing glows or grows any more. */
const COLD = 6;

const bloom = (stroke: Stroke, x: number, y: number): Bloom => ({
  stroke,
  x,
  y,
  reach: stroke.reach,
  live: false,
  held: 0,
  age: 0,
  rate: Math.max(1, stroke.seconds / PATIENCE),
  fall: 0,
  heads: new Float32Array(PETALS),
  core: 0,
  smoke: 0,
  light: 1,
  raise: 0,
  flicker: 0,
  run: 0,
  bead: 0,
  drift: !calm.matches,
  leanX: 0,
  leanY: 0,
  shown: PETALS,
});

interface Options {
  root: HTMLElement;
  /** The flower that is open when the page loads. */
  first: Stroke;
  change(state: State, stroke: Stroke): void;
  count(petals: number): void;
}

export class Night {
  now: Bloom;
  state: State = 'given';
  /** How many petals should be open. */
  wanted = PETALS;
  private old: Bloom | null = null;
  private from = { x: 0, y: 0, reach: 1 };
  private canvas: HTMLCanvasElement;
  private readonly pad: HTMLElement;
  private painter: Painter | null = null;
  private readonly words = new Float32Array(12).fill(-1e4);
  private view = { width: 0, height: 0, x: 0, y: 0, reach: 1 };
  private hand: { id: number; x: number; y: number; start: number; points: Point[] } | null = null;
  private pointer = { x: 0, y: 0 };
  private frame = 0;
  private then = 0;
  private time = 0;
  private seen = false;
  private quiet = 0;

  constructor(private readonly options: Options) {
    const { root, first } = options;
    this.canvas = root.querySelector('canvas')!;
    this.pad = root.querySelector<HTMLElement>('[data-pad]')!;
    this.now = bloom(first, 0, 0);
    this.now.age = COLD * 2;
    this.measure();
    new ResizeObserver(() => this.measure()).observe(root);
    new IntersectionObserver(([entry]) => this.show(entry.isIntersecting), {
      rootMargin: '80px',
    }).observe(root);
    document.addEventListener('visibilitychange', () => this.show(this.seen));
    this.listen();
  }

  private measure() {
    const { clientWidth: width, clientHeight: height } = this.options.root;
    if (!width || !height) return;
    const { pad } = this;
    this.view = {
      width,
      height,
      x: pad.offsetLeft + pad.offsetWidth / 2,
      y: pad.offsetTop + pad.offsetHeight / 2,
      reach: Math.min(pad.offsetWidth, pad.offsetHeight) / 2,
    };
    this.options.root.querySelectorAll<HTMLElement>('[data-words]').forEach((block, i) => {
      const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = block;
      this.words.set([x - 6, y - 6, x + w + 6, y + h + 6], i * 4);
    });
    this.wake();
  }
  private show(seen: boolean) {
    this.seen = seen;
    if (!seen || document.hidden) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    } else this.wake();
  }
  wake() {
    this.quiet = 0;
    if (this.frame || !this.seen || document.hidden) return;
    this.then = performance.now();
    this.frame = requestAnimationFrame((now) => this.tick(now));
  }
  private brush() {
    if (this.painter && !this.painter.lost) return this.painter;
    const lost = this.painter?.lost;
    if (lost) {
      // A canvas keeps its first kind of context, so drawing on paper needs a new one.
      const fresh = this.canvas.cloneNode() as HTMLCanvasElement;
      this.canvas.replaceWith(fresh);
      this.canvas = fresh;
    }
    const fine = matchMedia('(min-width: 721px)').matches;
    this.painter = (lost ? null : paintWithGL(this.canvas, fine)) ?? paintOnPaper(this.canvas);
    this.options.root.dataset.painter = this.painter.name;
    return this.painter;
  }

  private tick(now: number) {
    // Without a GPU the flower rests between moves instead of swaying.
    const still = calm.matches || this.brush().name === 'paper';
    this.frame = 0;
    const seconds = clamp((now - this.then) / 1000, 0, 0.05);
    this.then = now;
    this.time += seconds;
    const { view, now: flower } = this;
    let moving = false;

    if (this.hand) {
      const held = now / 1000 - this.hand.start;
      const { points } = this.hand;
      const last = points[points.length - 1];
      // Holding still is part of the move too.
      if (held - last.t > 0.03) points.push({ x: last.x, y: last.y, t: held });
      flower.stroke = new Stroke(points, true);
      flower.held = held;
      flower.reach = flower.stroke.reach;
      flower.light = 1.25 + 0.06 * Math.sin(held * 19) * Math.sin(held * 13);
      flower.heads[0] = 1;
      moving = true;
      if (held > BURNS) this.release();
    } else {
      flower.age += seconds;
      const home = ease(0.12, 1.5, flower.age);
      flower.x = mix(this.from.x, view.x, this.settled ? 1 : home);
      flower.y = mix(this.from.y, view.y, this.settled ? 1 : home);
      flower.reach = mix(this.from.reach, view.reach, this.settled ? 1 : home);
      if (home === 1) this.settled = true;
      const gap = this.wanted - flower.shown;
      if (Math.abs(gap) > 0.02) {
        flower.shown = calm.matches
          ? this.wanted
          : flower.shown +
            clamp(gap * 9 * seconds, -460 * seconds, 460 * seconds) +
            Math.sign(gap) * Math.min(Math.abs(gap), 6 * seconds);
        moving = true;
      } else flower.shown = this.wanted;
      this.grow(flower);
      const time = this.time;
      flower.light =
        1 +
        0.5 * Math.exp(-flower.age * 1.1) +
        (still ? 0 : 0.05 * Math.sin(time * 2.3) * Math.sin(time * 1.1));
      const sway = still ? 0 : 1;
      const follow = calm.matches ? 0 : 1;
      const goalX = follow * this.pointer.x * 0.34 + sway * 0.07 * Math.sin(time * 0.42),
        goalY = follow * this.pointer.y * 0.26 + sway * 0.05 * Math.sin(time * 0.31 + 1);
      const k = 1 - Math.exp(-seconds * 3.2);
      flower.leanX += (goalX - flower.leanX) * k;
      flower.leanY += (goalY - flower.leanY) * k;
      if (
        flower.age < COLD ||
        !still ||
        Math.hypot(goalX - flower.leanX, goalY - flower.leanY) > 0.002
      )
        moving = true;
    }
    if (this.old) {
      this.old.fall += seconds;
      this.old.light *= Math.exp(-seconds * 2.4);
      moving = true;
      if (this.old.fall > 1.5) this.old = null;
    }
    if (!still) {
      flower.flicker = this.time * 1.7;
      this.repeat(flower);
    }
    const sky = {
      width: view.width,
      height: view.height,
      dpr: Math.min(2, window.devicePixelRatio || 1),
      time: this.time,
      words: this.words,
    };
    this.brush().paint(sky, this.old ? [this.old, flower] : [flower]);
    this.quiet = moving ? 0 : this.quiet + seconds;
    if (this.quiet < 0.3) this.frame = requestAnimationFrame((next) => this.tick(next));
  }
  private settled = true;

  /** Where each spark is: following the move at the hand's own pace, or drawn back into the middle. */
  private grow(flower: Bloom) {
    const { stroke, heads, age, rate, shown } = flower;
    for (let i = 1; i < PETALS; i++) {
      const out = age > COLD ? 1 : stroke.at((age - petals[i].delay) * rate);
      const keep = clamp((shown - i) / 9, 0, 1);
      heads[i] = Math.min(out, keep * keep * (3 - 2 * keep));
    }
    heads[0] = 1;
    flower.core = Math.min(age, ((shown - 1) / 80) * 3);
    flower.raise = ease(0, 1.4, age) * Math.min(1, (shown - 1) / 60);
    flower.smoke = age > COLD * 2 ? 0 : ease(0, 0.7, age) * Math.exp(-age / 3.4);
    this.options.count(Math.round(shown));
  }

  /** The move itself, again and again, exactly as long as it took. */
  private repeat(flower: Bloom) {
    const { stroke, age, live } = flower;
    const since = live ? -1 : (age - 2.6) % (stroke.seconds + 2.4);
    flower.run = since > 0 ? stroke.at(since) : 0;
    flower.bead =
      since > 0 ? ease(0, 0.12, since) * Math.exp(-Math.max(0, since - stroke.seconds) * 3.4) : 0;
  }

  private say(state: State) {
    this.state = state;
    this.options.change(state, this.now.stroke);
  }

  /** How many petals to keep open, the visitor's own always among them. */
  keep(count: number) {
    this.wanted = clamp(Math.round(count), 1, PETALS);
    if (this.state !== 'live')
      this.say(this.wanted === 1 ? 'alone' : this.state === 'given' ? 'given' : 'open');
    this.wake();
  }

  /** Sends three hundred sparks along a move that starts here. */
  set(
    stroke: Stroke,
    x = this.view.x,
    y = this.view.y,
    reach = this.view.reach * 0.5,
    given = false,
  ) {
    this.now = bloom(stroke, x, y);
    this.from = { x, y, reach };
    this.settled = false;
    this.wanted = PETALS;
    if (calm.matches) {
      this.now.age = COLD * 2;
      this.settled = true;
    }
    this.say(given ? 'given' : 'open');
    this.wake();
  }

  private press(id: number, x: number, y: number) {
    this.now.fall = 0.001;
    this.old = calm.matches ? null : this.now;
    if (this.old) this.old.heads = this.now.heads.slice();
    const start = performance.now() / 1000;
    this.hand = { id, x, y, start, points: [{ x: 0, y: 0, t: 0 }] };
    this.now = bloom(new Stroke(this.hand.points, true), x, y);
    this.now.live = true;
    this.say('live');
    this.wake();
  }
  private move(x: number, y: number, at: number) {
    const { hand } = this;
    if (!hand) return;
    const last = hand.points[hand.points.length - 1];
    const next = {
      x: x - hand.x,
      y: hand.y - y,
      t: Math.max(last.t + 0.0005, at / 1000 - hand.start),
    };
    if (Math.hypot(next.x - last.x, next.y - last.y) > 0.4) hand.points.push(next);
  }
  private release() {
    const { hand } = this;
    if (!hand) return;
    this.hand = null;
    const last = hand.points[hand.points.length - 1];
    hand.points.push({
      ...last,
      t: Math.max(last.t + 0.001, performance.now() / 1000 - hand.start),
    });
    const stroke = new Stroke(hand.points);
    this.set(stroke, hand.x, hand.y, stroke.reach);
  }

  private listen() {
    const { root } = this.options;
    const local = (event: { clientX: number; clientY: number }) => {
      const box = root.getBoundingClientRect();
      return [event.clientX - box.left, event.clientY - box.top] as const;
    };
    root.addEventListener('pointerdown', (event) => {
      if (event.button || this.hand) return;
      const target = event.target as Element;
      if (target.closest('[data-ui], a, button, input')) return;
      // A finger outside the flower scrolls the page.
      if (event.pointerType === 'touch' && target !== this.pad) return;
      event.preventDefault();
      root.setPointerCapture(event.pointerId);
      this.press(event.pointerId, ...local(event));
    });
    root.addEventListener('pointermove', (event) => {
      const [x, y] = local(event);
      if (event.pointerType !== 'touch') {
        this.pointer = {
          x: clamp((x - this.view.x) / this.view.width, -0.6, 0.6),
          y: clamp((y - this.view.y) / this.view.height, -0.6, 0.6),
        };
        if (!this.hand) this.wake();
      }
      if (this.hand?.id !== event.pointerId) return;
      const all = event.getCoalescedEvents?.() ?? [];
      for (const e of all.length ? all : [event]) this.move(...local(e), e.timeStamp);
    });
    const up = (event: PointerEvent) => this.hand?.id === event.pointerId && this.release();
    root.addEventListener('pointerup', up);
    root.addEventListener('pointercancel', up);
    addEventListener('blur', () => this.release());

    // Arrow keys steer a spark; letting go of them releases it.
    const keys = new Set<string>();
    let timer = 0;
    const steer = () => {
      const { hand } = this;
      if (!hand || !keys.size) return;
      const last = hand.points[hand.points.length - 1];
      const step = 7;
      const has = (k: string) => (keys.has(k) ? 1 : 0);
      const dx = (has('ArrowRight') - has('ArrowLeft')) * step,
        dy = (has('ArrowUp') - has('ArrowDown')) * step;
      if (dx || dy)
        hand.points.push({
          x: last.x + dx,
          y: last.y + dy,
          t: performance.now() / 1000 - hand.start,
        });
      timer = window.setTimeout(steer, 16);
    };
    this.pad.addEventListener('keydown', (event) => {
      if (
        !/^(Arrow(Left|Right|Up|Down)| |Enter)$/.test(event.key) ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      )
        return;
      event.preventDefault();
      if (event.repeat && !keys.size) return;
      keys.add(event.key);
      if (!this.hand && !event.repeat) {
        this.press(-1, this.view.x, this.view.y);
        steer();
      }
    });
    const stop = (event?: KeyboardEvent) => {
      if (event) keys.delete(event.key);
      else keys.clear();
      if (keys.size || this.hand?.id !== -1) return;
      clearTimeout(timer);
      this.release();
    };
    this.pad.addEventListener('keyup', stop);
    this.pad.addEventListener('blur', () => stop());
  }
}
