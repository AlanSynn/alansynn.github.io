// A drawer with one or more socks, the hands that visit it, and the performances it repeats.
import { Puppet } from './body';
import { NODES, PATTERN } from './sock';
import { Tint, linear, type Scene, type View, type Wool } from './look';
import { paintWithGL, type Painter } from './paint-gl';
import { paintOnPaper } from './paint-2d';
import { Memory, Take, type Limits } from './take';

export type State = 'still' | 'live' | 'echo';
interface Options {
  root: HTMLElement;
  wool: Wool[];
  wood: string;
  shade: string;
  knob: string;
  sky: Scene['sky'];
  floor: Scene['floor'];
  /** Called whenever a sock changes hands. */
  change(actor: Actor): void;
}
/** The stylesheet places the socks; empty elements report where they are, in CSS pixels. */
interface Layout {
  unit: number;
  ledge: number;
  middle: number;
  left: number;
  right: number;
  top: number;
}

/** A resting mouse has stopped performing; a lifted finger may only be between two taps. */
const REST = 0.95;
const LIFT = 0.8;
/** A finger that lands says one short word; the first waits until the sock is up. */
const WORD = 0.17;
const ARRIVE = 0.2;
const EYE = { y: 1.9, z: 11 };
const PLANE = 0.16;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

export class Actor {
  readonly puppet: Puppet;
  readonly tint: Tint;
  readonly memory = new Memory();
  state: State = 'still';
  take: Take | null = null;
  /** Whether this performance was made here or arrived in a link. */
  given = false;
  paused = false;
  /** Seconds into the performance: negative while the sock lies still before it. */
  clock = 0;
  /** This round is over; the next starts once every sock is done. */
  done = false;
  /** Rows already knitted from the current take. */
  knitted = 0;
  /** A sock that is waiting for its cue ignores hands. */
  closed = false;
  /** The part of the page it covers: left, top, right, bottom. */
  box: number[] | null = null;

  constructor(
    readonly index: number,
    wool: Wool,
  ) {
    this.puppet = new Puppet(index > 0);
    this.tint = new Tint(wool);
  }
}

export class Stage {
  readonly actors: Actor[];
  layout!: Layout;
  private canvas: HTMLCanvasElement;
  private readonly grips: HTMLElement[];
  private painter: Painter | null = null;
  private view!: View;
  private readonly scene: Scene;
  private frame = 0;
  private then = 0;
  private seen = false;
  private quiet = 0;

  private live: Actor | null = null;
  private readonly pointers = new Map<number, { x: number; y: number }>();
  private at = { x: 0, y: 0 };
  private aim = { x: 0, y: 0 };
  private touch = false;
  private busy = 0;
  private word = 0;
  private pressed = false;
  private pinch: { gap: number; turn: number } | null = null;
  private readonly keys = new Set<string>();
  private until = Infinity;

  constructor(private readonly options: Options) {
    const { root } = options;
    this.canvas = root.querySelector('canvas')!;
    this.grips = [...root.querySelectorAll<HTMLElement>('[data-grip]')];
    this.actors = options.wool.map((wool, i) => new Actor(i, wool));
    this.scene = {
      socks: this.actors,
      wood: linear(options.wood),
      shade: linear(options.shade),
      knob: linear(options.knob),
      knobs: [],
      knobHeight: -0.72,
      reach: options.wool.length > 1 ? 3.9 : 3.3,
      sky: options.sky,
      floor: options.floor,
    };
    // Two socks turn towards each other.
    if (this.actors[1]) this.actors[0].puppet.facing *= -1;
    this.measure();
    new ResizeObserver(() => this.measure()).observe(root);
    new IntersectionObserver(([entry]) => this.show(entry.isIntersecting), {
      rootMargin: '120px',
    }).observe(root);
    document.addEventListener('visibilitychange', () => this.show(this.seen));
    this.listen();
  }

  private measure() {
    const { clientWidth: width, clientHeight: height } = this.options.root;
    if (!width || !height) return;
    const root = this.options.root;
    const pegs = [...root.querySelectorAll<HTMLElement>('[data-peg]')].map((peg) => ({
      x: peg.offsetLeft,
      y: peg.offsetTop,
      unit: peg.offsetWidth,
    }));
    const reach = root.querySelector<HTMLElement>('[data-reach]')!;
    const layout = (this.layout = {
      unit: pegs[0].unit,
      ledge: pegs[0].y,
      middle: pegs.reduce((sum, { x }) => sum + x, 0) / pegs.length,
      left: reach.offsetLeft,
      right: reach.offsetLeft + reach.offsetWidth,
      top: reach.offsetTop,
    });
    this.view = {
      width,
      height,
      dpr: Math.min(2, window.devicePixelRatio || 1),
      unit: layout.unit,
      eye: { x: 0, ...EYE },
      axis: { x: layout.middle, y: layout.ledge - EYE.y * layout.unit },
    };
    this.scene.knobs = [...root.querySelectorAll<HTMLElement>('[data-knob]')]
      .filter((knob) => knob.offsetParent)
      .map((knob) => (knob.offsetLeft - layout.middle) / layout.unit);
    this.actors.forEach(({ puppet, state }, i) => {
      const home = (pegs[i].x - layout.middle) / layout.unit;
      const moved = puppet.home !== home;
      puppet.home = home;
      if (moved && state === 'still') puppet.rest();
    });
    this.wake();
  }

  private show(seen: boolean) {
    this.seen = seen;
    if (!seen || document.hidden) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
      return;
    }
    this.wake();
  }

  /** Draw again until everything has settled. */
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
    this.frame = 0;
    const seconds = Math.min(0.05, Math.max(0, (now - this.then) / 1000));
    this.then = now;
    const time = now / 1000;
    if (this.live) this.steer(this.live, time, seconds);
    let moving = false;
    for (const actor of this.actors) {
      this.repeat(actor, seconds);
      const { puppet, tint } = actor;
      puppet.update(seconds);
      if (tint.settle(seconds)) moving = true;
      if (actor.state === 'live' || (actor.state === 'echo' && !actor.paused)) moving = true;
      this.hold(actor);
    }
    this.brush().paint(this.view, this.scene);
    this.quiet = moving ? 0 : this.quiet + seconds;
    if (this.quiet < 2.2) this.frame = requestAnimationFrame((next) => this.tick(next));
  }

  // The loop: lie still, wake, repeat what the hand did, let go.
  private repeat(actor: Actor, seconds: number) {
    const { puppet, take } = actor;
    if (actor.state !== 'echo' || !take || actor.paused || actor.done) return;
    actor.clock += seconds;
    const { hand } = puppet;
    if (actor.clock < 0) {
      hand.in = false;
      return;
    }
    const time = actor.clock;
    if (time <= take.seconds) {
      take.read(time, hand);
      hand.x = clamp(hand.x + puppet.home, this.limits().left, this.limits().right);
      hand.in = true;
    } else {
      hand.in = false;
      actor.done = true;
      if (calm.matches) {
        // Once is enough for people who asked for less movement.
        actor.paused = true;
        this.options.change(actor);
      }
      const others = this.actors.filter(({ state, paused }) => state === 'echo' && !paused);
      if (others.every(({ done }) => done)) others.forEach((other) => this.cueLoop(other, -1.7));
    }
    this.knit(actor, time / take.seconds);
  }
  private cueLoop(actor: Actor, clock: number) {
    actor.clock = clock;
    actor.done = false;
  }
  /** Start every sock that has something to repeat at the same moment. */
  together(clock = -0.75) {
    for (const actor of this.actors) if (actor.state === 'echo') this.cueLoop(actor, clock);
    this.wake();
  }

  private knit(actor: Actor, share: number) {
    const rows = actor.take!.rows();
    const count = Math.min(rows.length, Math.ceil(share * rows.length));
    while (actor.knitted < count) {
      // From the heel towards the cuff, so the first moments show as soon as they are repeated.
      actor.tint.knit(PATTERN.to - actor.knitted, rows[actor.knitted], !calm.matches);
      actor.knitted++;
    }
  }

  /** Give a sock something to repeat. */
  perform(actor: Actor, take: Take, given = false) {
    actor.take = take.fit(this.limits(actor));
    actor.given = given;
    actor.state = 'echo';
    actor.paused = calm.matches;
    this.cueLoop(actor, given ? -1.1 : -0.65);
    actor.knitted = 0;
    actor.puppet.hand.in = false;
    if (calm.matches) this.knit(actor, 1);
    this.options.change(actor);
    this.wake();
  }
  play(actor: Actor) {
    actor.paused = !actor.paused;
    // Someone who asks for it should not have to wait for it.
    if (!actor.paused && (actor.done || actor.clock < 0)) this.cueLoop(actor, 0);
    this.options.change(actor);
    this.wake();
  }
  reset(actor: Actor) {
    if (this.live === actor) this.live = null;
    actor.state = 'still';
    actor.take = null;
    actor.given = false;
    actor.knitted = 0;
    actor.puppet.hand.in = false;
    for (let row = PATTERN.from; row <= PATTERN.to; row++)
      actor.tint.knit(row, null, !calm.matches);
    this.options.change(actor);
    this.wake();
  }

  // Hands.
  private limits(actor?: Actor): Limits {
    const { left, right, top } = this.layout;
    const home = actor ? actor.puppet.home : 0;
    return {
      left: this.place(left, 0, false).x - home,
      right: this.place(right, 0, false).x - home,
      top: this.place(0, top, false).y,
      bottom: 0.62,
    };
  }
  private place(x: number, y: number, finger = this.touch) {
    const { eye, axis, unit } = this.view;
    const scale = (eye.z - PLANE) / eye.z / unit;
    // A finger would hide the head, so the head stays a little above it.
    return {
      x: eye.x + (x - axis.x) * scale,
      y: eye.y - (y - axis.y) * scale + (finger ? 0.7 : 0),
    };
  }
  private screen(x: number, y: number, z: number) {
    const { eye, axis, unit } = this.view;
    const scale = (unit * eye.z) / (eye.z - z);
    return { x: axis.x + (x - eye.x) * scale, y: axis.y - (y - eye.y) * scale };
  }

  /** The part of the page that belongs to a sock follows it around. */
  private hold(actor: Actor) {
    const grip = this.grips[actor.index];
    const { at } = actor.puppet.pose;
    let left = Infinity,
      right = -Infinity,
      top = Infinity,
      bottom = -Infinity;
    for (let i = 8; i < NODES; i++) {
      if (at[i * 3 + 1] < 0 && at[i * 3 + 2] < -0.2) continue;
      const p = this.screen(at[i * 3], at[i * 3 + 1], at[i * 3 + 2]);
      left = Math.min(left, p.x);
      right = Math.max(right, p.x);
      top = Math.min(top, p.y);
      bottom = Math.max(bottom, p.y);
    }
    const r = this.view.unit * 0.52;
    const box = [left - r, top - r * 0.8, right + r, bottom + r * 0.5].map(Math.round);
    const old = actor.box;
    if (old && box.every((v, k) => Math.abs(v - old[k]) < 5)) return;
    actor.box = box;
    grip.style.left = box[0] + 'px';
    grip.style.top = box[1] + 'px';
    grip.style.width = box[2] - box[0] + 'px';
    grip.style.height = box[3] - box[1] + 'px';
  }

  private under(x: number, y: number) {
    return this.actors.find(
      ({ box, closed }) => !closed && box && x > box[0] && x < box[2] && y > box[1] && y < box[3],
    );
  }

  private enter(actor: Actor, x: number, y: number, touch: boolean) {
    const { puppet } = actor;
    const again = this.live === actor;
    if (!again && this.live) this.leave(true);
    this.live = actor;
    this.touch = touch;
    this.at = this.place(x, y);
    const { left, right, top, bottom } = this.limits();
    const awake = puppet.reach > 2.5;
    const head = puppet.head;
    // An empty sock jumps up to meet the hand; one that is already up is taken over where it is.
    const up = Math.max(this.at.y, Math.min(top - 0.3, 1.25));
    this.aim =
      awake && !touch ? { x: head.x, y: head.y } : { x: this.at.x, y: awake ? this.at.y : up };
    this.aim.x = clamp(this.aim.x, left, right);
    this.aim.y = clamp(this.aim.y, bottom, top);
    puppet.hand.x = this.aim.x;
    puppet.hand.y = this.aim.y;
    if (!again) {
      puppet.hand.open = 0;
      puppet.hand.tilt = 0;
      actor.memory.clear();
      actor.state = 'live';
      this.options.change(actor);
    }
    puppet.hand.in = true;
    this.busy = performance.now() / 1000;
    this.wake();
  }

  /** Moves the head with the pointer, closing any distance between them on the way. */
  private follow(x: number, y: number) {
    const p = this.place(x, y);
    const { left, right, top, bottom } = this.limits();
    const pull = (was: number, now: number, head: number, low: number, high: number) => {
      const d = now - was;
      if (!d) return head;
      const room = d > 0 ? high - was : was - low;
      const rest = d > 0 ? high - head : head - low;
      const gain = room > 0.05 ? clamp(rest / room, 0.35, 2.2) : 1;
      return clamp(head + d * gain, low, high);
    };
    this.aim.x = pull(this.at.x, p.x, this.aim.x, left, right);
    this.aim.y = pull(this.at.y, p.y, this.aim.y, bottom, top);
    this.at = p;
    this.busy = performance.now() / 1000;
  }

  private steer(actor: Actor, time: number, seconds: number) {
    const { hand } = actor.puppet;
    if (this.keys.size) {
      const { left, right, top, bottom } = this.limits();
      const step = 2.6 * seconds;
      const has = (k: string) => (this.keys.has(k) ? 1 : 0);
      this.aim.x = clamp(this.aim.x + (has('ArrowRight') - has('ArrowLeft')) * step, left, right);
      this.aim.y = clamp(this.aim.y + (has('ArrowUp') - has('ArrowDown')) * step, bottom, top);
      this.busy = time;
    }
    hand.x = this.aim.x;
    hand.y = this.aim.y;
    const word = time >= this.word && time < this.word + WORD;
    if (!this.pinch) hand.open = this.pressed || this.keys.has(' ') || word ? 1 : 0;
    actor.memory.add(time, hand);
    const held = this.pointers.size > 0 || this.pressed;
    if (held) this.busy = time;
    if (
      time > this.until ||
      (this.until === Infinity && time - this.busy > (this.touch ? LIFT : REST))
    )
      this.leave();
  }

  /** The hand slips out, and the sock keeps what it did. */
  leave(brushed = false) {
    const actor = this.live;
    if (!actor) return;
    this.live = null;
    this.pressed = false;
    this.pinch = null;
    this.keys.clear();
    this.pointers.clear();
    const timed = this.until !== Infinity;
    this.until = Infinity;
    const { memory, puppet } = actor;
    puppet.hand.in = false;
    puppet.hand.open = 0;
    const take = memory.take(brushed ? 0.3 : 0);
    // Passing over a sock on the way to somewhere else is not a performance.
    const meant =
      take && (timed || this.touch || take.seconds > 0.75) && !(brushed && take.seconds < 1);
    if (take && meant) {
      const home = puppet.home;
      this.perform(
        actor,
        new Take(take.points.map(([x, y, open, tilt]) => [x - home, y, open, tilt])),
      );
    } else {
      actor.state = actor.take ? 'echo' : 'still';
      this.cueLoop(actor, -0.9);
      this.options.change(actor);
    }
  }

  /** Someone asked to be counted in: the sock listens for this long, then stops by itself. */
  cue(actor: Actor, seconds: number) {
    actor.closed = false;
    const { x, y } = this.screen(actor.puppet.home, 1.3, PLANE);
    this.enter(actor, x, y, false);
    this.until = performance.now() / 1000 + seconds;
  }

  private listen() {
    const { root } = this.options;
    const local = (event: PointerEvent) => {
      const box = root.getBoundingClientRect();
      return [event.clientX - box.left, event.clientY - box.top] as const;
    };
    const onControl = (event: Event) =>
      event.target instanceof Element && !!event.target.closest('[data-ui], a, button');
    let seen = [NaN, NaN];

    root.addEventListener('pointermove', (event) => {
      const [x, y] = local(event);
      // Browsers repeat the last position when something moves under a resting mouse.
      if (x === seen[0] && y === seen[1]) return;
      seen = [x, y];
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
        if (onControl(event) && this.until === Infinity)
          return this.live && !this.keys.size ? this.leave(true) : undefined;
        if (this.live) return this.follow(x, y);
        const actor = this.under(x, y);
        if (actor) this.enter(actor, x, y, false);
        return;
      }
      if (!this.pointers.has(event.pointerId)) return;
      this.pointers.set(event.pointerId, { x, y });
      const [a, b] = [...this.pointers.values()];
      if (b && this.live) {
        // Two fingers are two jaws.
        const gap = Math.hypot(a.x - b.x, a.y - b.y);
        const turn = Math.atan2(b.y - a.y, b.x - a.x);
        this.pinch ??= { gap: Math.min(gap, 90), turn };
        let tilt = turn - this.pinch.turn;
        tilt = Math.atan2(Math.sin(tilt), Math.cos(tilt));
        this.live.puppet.hand.open = clamp((gap - this.pinch.gap * 0.8) / 130, 0, 1);
        this.live.puppet.hand.tilt = clamp(tilt, -0.7, 0.7);
        this.follow((a.x + b.x) / 2, (a.y + b.y) / 2);
      } else this.follow(x, y);
    });
    root.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse' && this.until === Infinity) this.leave(true);
    });
    root.addEventListener('pointerdown', (event) => {
      if (onControl(event)) return;
      const [x, y] = local(event);
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
        if (event.button) return;
        const actor = this.under(x, y);
        if (!this.live && actor) this.enter(actor, x, y, false);
        if (!this.live) return;
        event.preventDefault();
        this.pressed = true;
        this.busy = performance.now() / 1000;
        return;
      }
      const actor = this.under(x, y) ?? (this.live && this.pointers.size ? this.live : undefined);
      if (!actor) return;
      this.pointers.set(event.pointerId, { x, y });
      if (this.pointers.size === 1) {
        this.pinch = null;
        const empty = actor.puppet.reach < 2;
        this.enter(actor, x, y, true);
        this.word = performance.now() / 1000 + (empty ? ARRIVE : 0);
      } else {
        const [a, b] = [...this.pointers.values()];
        this.at = this.place((a.x + b.x) / 2, (a.y + b.y) / 2);
      }
    });
    const up = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
        this.pressed = false;
        return;
      }
      if (!this.pointers.delete(event.pointerId)) return;
      if (this.pinch && this.live) this.live.puppet.hand.tilt = 0;
      this.pinch = null;
      const [a] = [...this.pointers.values()];
      if (a) this.at = this.place(a.x, a.y);
      this.busy = performance.now() / 1000;
    };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    addEventListener('blur', () => this.leave());

    this.grips.forEach((grip, i) => {
      const actor = this.actors[i];
      grip.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') return this.leave();
        if (
          !/^(Arrow(Left|Right|Up|Down)| )$/.test(event.key) ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey
        )
          return;
        event.preventDefault();
        if (actor.closed) return;
        if (this.live !== actor) {
          const { x, y } = this.screen(actor.puppet.home, 1.2, PLANE);
          this.enter(actor, x, y, false);
        }
        this.keys.add(event.key);
        this.busy = performance.now() / 1000;
      });
      grip.addEventListener('keyup', (event) => {
        this.keys.delete(event.key);
        this.busy = performance.now() / 1000;
      });
      grip.addEventListener('blur', () => this.keys.size && this.leave());
    });
  }
}
