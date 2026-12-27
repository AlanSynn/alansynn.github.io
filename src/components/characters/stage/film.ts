// The film: who performs, who listens, what the visitor's hand does, and where the camera stands.
import { Bori, Mo, type Mood } from './acts';
import { FLAP } from './bori';
import { aim, type Shot, type View } from './camera';
import { add, along, between, clamp, dot, ease, long, mix, mul, sub, unit, type V3 } from './math';
import { Nerve, type State } from './nerve';
import { FIELD, type Actor, type Coat, type Painter, type Picture } from './paint';
import type { Rig } from './rig';
import type { Creature } from './sculpt';
import { hear, plain, read, type Hello, type Moment } from './take';

export type Who = 'bori' | 'mo';
export const HOME = 0.9,
  NOSE: V3 = [-0.42, 0.93, 0.05];
/** How far the camera steps back from a bigger Bori. */
const BACK = 0.36;
/** How small and how big Bori can get. */
export const SMALL = 0.65,
  BIG = 1.6;
/** The first take: straight in, without a thought. */
export const RUSH: Hello = {
  path: [
    { t: 0, s: 0, h: 0 },
    { t: 0.24, s: -0.07, h: 0.02 },
    { t: 0.62, s: 0.84, h: 0.02 },
    { t: 1.0, s: 0.88, h: 0 },
  ],
  stop: 0.52,
  wait: 0,
};

export interface Report {
  who: Who;
  /** What happened, as far as anyone could see it. */
  what: 'startled' | 'met' | 'let' | 'apart' | 'far' | 'lead';
  wait: number;
}

/** One moment of a meeting, for both of them. */
export interface Beat {
  s: number;
  h: number;
  /** Whether anybody is performing. */
  there: boolean;
  state: State;
  since: number;
  fear: number;
  courage: number;
  came: number;
  /** How far the performer has come along the way, and how much of the way is still open. */
  lead: number;
  open: number;
}

export class Film {
  readonly bori: Bori;
  readonly mo: Mo;
  /** Where a hello begins and where it would end, for each of them. */
  readonly way: Record<Who, [V3, V3]> = {
    bori: [
      [0.45, 0.45, 0.24],
      [-0.42, 0.93, 0.05],
    ],
    mo: [
      [-0.42, 0.93, 0.05],
      [0.56, 0.7, 0.2],
    ],
  };
  who: Who = 'bori';
  readonly hello: Record<Who, Hello> = { bori: plain(0.6, 0.02, 0), mo: plain(0.6, 0.02, 0) };
  /** Where the camera is between the first shot and the second. */
  cut = 0;
  onreport: (report: Report) => void = () => {};
  view!: View;

  /** Who listens to Bori is Mo, and the other way around. */
  readonly listeners = {
    bori: new Nerve({ pace: 0.95, patience: 0.5, slow: 1.35 }),
    mo: new Nerve({ pace: 0.75, patience: 1.7, slow: 2.0 }),
  };
  protected readonly actors: Actor[];
  private readonly ground = new Uint8Array(FIELD.w * FIELD.h);
  protected time = 0;
  protected hand: Moment | null = null;
  private raw: Moment[] = [];
  protected playing: {
    hello: Hello;
    t: number;
    waited: number;
    held: boolean | null;
    after: number;
  } | null = null;
  protected target: Moment = { t: 0, s: 0, h: 0 };
  protected going: V3 = [0, 0, 0];
  /** Where the performer reaches, and how far apart the two of them still are. */
  protected wants: V3 = [0, 0, 0];
  gap = 1;
  /** While this is set, both of them do what was written down, whatever they would feel like. */
  written: Beat | null = null;
  private there = false;
  protected quiet = 0;
  /** Whether what happens now becomes the next hello. */
  protected live = false;
  protected said = false;
  private touched = 0;
  private led = false;
  protected rest = 0;
  protected glow = 0;
  protected spot: Moment = { t: 0, s: 0.6, h: 0 };
  private glance = 3;
  private pet: V3 | null = null;

  /** Without a painter it still plays, and only the places and the captions change. */
  constructor(
    public painter: Painter | null,
    cast: { bori: Creature; mo: Creature } | null,
    bodies = { bori: new Bori(HOME), mo: new Mo(NOSE) },
  ) {
    this.bori = bodies.bori;
    this.mo = bodies.mo;
    const actor = (coat: Coat, rig: Rig, creature?: Creature, flap?: V3): Actor => ({
      body: painter && creature ? painter.add(creature, coat, flap) : 0,
      size: 1,
      now: rig.now,
      late: rig.late,
      fright: 0,
      touches: new Float32Array(16),
      joy: 0,
      open: 1,
      balls: new Float32Array(24),
      glows: new Float32Array(18),
    });
    this.actors = [
      actor(
        {
          lift: 0.85,
          weight: 0.12,
          wave: 0.05,
          hold: 0.24,
          lock: 0.055,
          width: 0.0088,
          depth: 0.026,
          rows: 4,
        },
        this.bori.rig,
        cast?.bori,
        FLAP,
      ),
      actor(
        {
          lift: 0.4,
          weight: 0.9,
          wave: 0.1,
          hold: 0.5,
          lock: 0.15,
          width: 0.022,
          depth: 0.1,
          rows: 8,
        },
        this.mo.rig,
        cast?.mo,
      ),
    ];
    // The grass under Mo has not seen the sun for years.
    this.press(-3.1, -0.6, 1.5, 200);
  }

  get nerve() {
    return this.listeners[this.who];
  }
  /** Nobody pulls back or pushes on when the other one is about to arrive. */
  protected get expected() {
    const { state, came } = this.nerve;
    return state === 'coming' && came > 0.62;
  }
  /** The point on the way that `m` describes, for whoever performs now. */
  protected point({ s, h }: Moment): V3 {
    const [a, b] = this.way[this.who];
    return add(between(a, b, s), [0, h, 0]);
  }
  /** On a tall screen the giant keeps its head higher. */
  settle(nose: V3) {
    this.mo.home = this.way.bori[1] = this.way.mo[0] = nose;
  }
  /** Another body for the same hello. */
  grow(size: number) {
    const k = (this.bori.grown = clamp(size, SMALL, BIG));
    this.way.bori[0] = [HOME - 0.45 * k, 0.45 * k, 0.24 * k];
    this.way.mo[1] = [HOME - 0.34 * k, 0.7 * k, 0.2 * k];
  }
  /** What a place in the picture means as a moment of the hello: so far along the way, so high above it. */
  place(x: number, y: number): Moment {
    const [a, b] = this.way[this.who];
    const [o, p, q] = [a, b, add(a, [0, 1, 0])].map((v) => this.view.place(v));
    const [w, u, d] = [p, q, [x, y]].map(([i, j]) => [i - o[0], j - o[1]]);
    // Where the way itself runs up the screen, only the way counts.
    const [ww, wu, uu] = [
      w[0] * w[0] + w[1] * w[1],
      w[0] * u[0] + w[1] * u[1],
      (u[0] * u[0] + u[1] * u[1]) * 1.12,
    ];
    const [dw, du] = [d[0] * w[0] + d[1] * w[1], d[0] * u[0] + d[1] * u[1]];
    const det = ww * uu - wu * wu;
    return { t: this.time, s: (dw * uu - du * wu) / det, h: (du * ww - dw * wu) / det };
  }

  /** The part of the world where the hand can take hold of whoever performs. */
  get room(): V3[] {
    const [x, y] = this.mo.home;
    const [left, right, top, low] =
      this.who === 'bori'
        ? [x + 0.08, HOME + 0.5 * this.bori.size, Math.max(y + 0.3, 1.02 * this.bori.size), 0.02]
        : [x - 0.85, 0.75, y + 0.55, Math.max(0.3, y - 0.6)];
    return [
      [left, top, 0.1],
      [right, top, 0.1],
      [left, low, 0.1],
      [right, low, 0.1],
    ];
  }

  /** The visitor's hand. */
  take(x: number, y: number) {
    const at = this.place(x, y);
    this.begin();
    this.hand = { t: 0, s: this.target.s - at.s, h: this.target.h - at.h };
  }
  protected begin() {
    this.stop();
    this.nerve.reset();
    this.said = this.led = false;
    this.touched = 0;
    this.live = true;
    this.raw = [{ ...this.target, t: this.time }];
  }
  move(x: number, y: number) {
    if (!this.hand) return;
    const at = this.place(x, y);
    this.goal = {
      t: 0,
      s: clamp(at.s + this.hand.s, -0.45, 1.5),
      h: clamp(at.h + this.hand.h, -0.6, 0.8),
    };
  }
  nudge(s: number, h: number) {
    if (!this.hand) {
      this.begin();
      this.hand = { t: 0, s: 0, h: 0 };
      this.goal = { ...this.target };
    }
    this.goal = {
      t: 0,
      s: clamp(this.goal.s + s, -0.45, 1.5),
      h: clamp(this.goal.h + h, -0.6, 0.8),
    };
  }
  protected goal: Moment = { t: 0, s: 0, h: 0 };
  /** Lets go. The paw stays out for a moment, and for as long as the other one is on its way to it. */
  let() {
    if (!this.hand) return;
    this.hand = null;
    this.rest = 0.5;
  }
  /** Remembers what the hand just did. The wait is over as soon as they touch. */
  protected keep() {
    const heard = hear(this.raw);
    if (!heard) return;
    if (this.touched) heard.wait = clamp(this.touched - this.raw[0].t - heard.stop, 0, heard.wait);
    this.hello[this.who] = heard;
  }
  get holding() {
    return this.hand !== null;
  }

  /** Where the present hello waits. There is always some way left for the other one. */
  protected get pause(): Moment {
    const { path, stop } = this.hello[this.who];
    const { t, s, h } = read(path, stop);
    // And Mo has to stay low enough for Bori.
    return { t, s: clamp(s, 0.3, 0.72), h: clamp(h, -0.25, this.who === 'mo' ? 0.1 : 0.4) };
  }
  /** Goes to the light and waits there until `release`. */
  wait() {
    const { s, h } = this.pause;
    this.play(plain(s, h, 0), true);
  }
  play(hello: Hello, held = false) {
    this.hand = null;
    this.live = false;
    this.nerve.reset();
    this.said = false;
    this.target = { t: 0, s: 0, h: 0 };
    this.playing = { hello, t: 0, waited: 0, held: held || null, after: 0 };
  }
  release() {
    if (this.playing?.held) this.playing.held = false;
  }
  stop() {
    this.playing = null;
  }
  get busy() {
    return this.playing !== null;
  }
  /** Whether the performer is back where it began. */
  get idle() {
    return !this.playing && !this.hand && this.rest <= 0 && Math.abs(this.target.s) < 0.012;
  }
  opening() {
    this.play(RUSH);
  }
  /** Changes who performs. The other one takes over the same timing. */
  lead(who: Who) {
    if (who === this.who) return;
    this.hand = null;
    this.live = false;
    this.rest = 0;
    this.stop();
    this.nerve.reset();
    this.who = who;
    this.nerve.reset();
    this.target = { t: 0, s: 0, h: 0 };
  }

  /** The one picture that comes closest to what is happening. */
  get still(): 'rest' | 'near' | 'touch' | 'away' {
    const { state, fear, came } = this.nerve;
    if (state === 'meeting') return 'touch';
    if (state === 'startled' || fear > 0.6) return 'away';
    return came > 0.3 ? 'near' : 'rest';
  }

  protected tell(what?: Report['what'], wait = this.hello[this.who].wait) {
    if (this.said) return;
    const { state } = this.nerve;
    this.said = true;
    this.onreport({
      who: this.who,
      what:
        what ??
        (state === 'meeting'
          ? wait > 0.35
            ? 'met'
            : 'let'
          : state === 'startled'
            ? 'startled'
            : state === 'leaving'
              ? 'far'
              : 'apart'),
      wait,
    });
  }

  step(seconds: number, idle: boolean) {
    this.time += seconds;
    const before = { ...this.target };
    const there = this.direct(seconds, before);
    this.sense(seconds, before, there);
    this.act(seconds, idle, there);
    this.light(seconds);
    this.dress();
  }

  /** This moment, so that it can be written down. */
  get beat(): Beat {
    const { state, t, fear, courage, came } = this.nerve;
    const [a, b] = this.way[this.who];
    const way = sub(b, a);
    const { s, h } = this.target;
    return {
      s,
      h,
      there: this.there,
      state,
      since: t,
      fear,
      courage,
      came,
      lead: dot(sub(this.tip, a), way) / dot(way, way),
      open: this.gap / long(way),
    };
  }

  /** What the performer wants at this moment. Says whether anybody is performing. */
  protected direct(seconds: number, before: Moment): boolean {
    const { nerve, written } = this;
    if (written) {
      this.target = { t: 0, s: written.s, h: written.h };
      return written.there;
    }
    const lead = this.who;
    let there = false;
    if (this.hand) {
      const k = 1 - Math.exp(-seconds * 30);
      this.target = { t: 0, s: mix(before.s, this.goal.s, k), h: mix(before.h, this.goal.h, k) };
      there = true;
    } else if (this.playing) {
      const { playing } = this;
      const { hello } = playing;
      there = true;
      const waiting =
        playing.t >= hello.stop &&
        (this.expected ||
          (playing.held === null
            ? playing.waited < hello.wait
            : playing.held || playing.waited === 0));
      if (waiting && nerve.state !== 'startled')
        playing.waited += nerve.state === 'meeting' ? 0 : seconds;
      else playing.t = Math.min(playing.t + seconds, waiting ? hello.stop : 1e3);
      const now = read(hello.path, playing.t);
      const k = 1 - Math.exp(-seconds * 24);
      if (nerve.state !== 'startled' && nerve.state !== 'meeting')
        this.target = { t: 0, s: mix(before.s, now.s, k), h: mix(before.h, now.h, k) };
      const over =
        (!waiting && playing.t >= hello.path[hello.path.length - 1].t) ||
        ['startled', 'meeting', 'leaving'].includes(nerve.state);
      if (nerve.state === 'meeting' && nerve.t > 0.7) {
        if (playing.held !== null) this.hello[lead] = { ...hello, wait: playing.waited };
        this.tell();
      }
      if (over && !(playing.held && nerve.state === 'meeting')) {
        if (playing.held !== null && !playing.after)
          this.hello[lead] = { ...hello, wait: playing.waited };
        if (nerve.state === 'startled') this.tell('startled', playing.waited);
        playing.after += seconds;
        const enough = nerve.state === 'meeting' ? 2.6 : nerve.state === 'startled' ? 0.35 : 0.25;
        if (playing.after > enough) {
          this.tell();
          this.stop();
          this.rest = 0;
        }
      }
    } else if (this.rest > 0) {
      there = this.live;
      if (this.expected) this.rest = 0.5;
      else if (nerve.state === 'meeting') this.rest = Math.max(this.rest, 2.6 - nerve.t);
      this.rest -= seconds;
      if (this.rest <= 0 && this.live) {
        this.keep();
        this.tell();
        this.live = false;
      }
    } else {
      // Back home, without any hurry.
      const k = 1 - Math.exp(-seconds * 4);
      this.target = { t: 0, s: mix(before.s, 0, k), h: mix(before.h, 0, k) };
    }
    return there;
  }

  /** How the other one takes it. */
  protected sense(seconds: number, before: Moment, there: boolean) {
    const { bori, mo, nerve } = this;
    const lead = this.who;
    // What the other one sees is the movement that comes out, and a heavy head cannot rush.
    const smooth = 1 - Math.exp(-seconds * 11);
    const seen = this.point(this.target),
      was = this.point(before);
    const pushed = lead === 'mo' ? mo.speed : mul(sub(seen, was), 1 / Math.max(seconds, 1e-3));
    this.going = between(this.going, pushed, smooth);
    const { going } = this;

    const wants = this.point(this.target);
    this.wants = lead === 'bori' ? this.clear(wants) : wants;
    const { tip } = this;
    const other =
      lead === 'bori'
        ? mo.nose
        : nerve.state === 'waiting' || nerve.state === 'startled'
          ? bori.face
          : bori.reach;
    const gap = (this.gap = Math.max(
      0,
      long(sub(other, tip)) - (lead === 'bori' ? 0.02 : nerve.state === 'waiting' ? 0.12 : 0.02),
    ));
    const { size } = bori;
    this.there = there;
    if (this.written) return nerve.recall(this.written);
    nerve.step(
      seconds,
      gap,
      dot(going, unit(sub(other, tip))),
      long(going),
      there,
      lead === 'bori' ? size : 1 / size,
    );
    if (this.live) {
      this.raw.push({ ...this.target, t: this.time });
      if (this.raw.length > 1400) this.raw.shift();
      if (nerve.state === 'startled' && nerve.t < 0.05) {
        this.keep();
        this.tell('startled');
      }
      if (nerve.state === 'leaving' && nerve.t < 0.05) {
        this.keep();
        this.tell('far');
      }
      if (nerve.state === 'waiting' && nerve.t > 0.6) this.said = false;
      if (nerve.state === 'meeting') {
        this.touched ||= this.time;
        if (nerve.t > 0.7 && !this.said) {
          this.keep();
          this.tell();
        }
        if (nerve.t > 4 && !this.led) {
          this.led = true;
          this.onreport({ who: lead, what: 'lead', wait: 0 });
        }
      } else this.touched = 0;
    }
  }

  /** A paw stays in front of its owner's face, and leaves room there for a nose. */
  protected clear(wants: V3): V3 {
    const { bori } = this;
    const [x, y, room] = [bori.x - 0.05, 0.84 * bori.size, 0.56 * bori.size];
    const [across, high] = [wants[0] - x, (wants[1] - y) * 0.8];
    return Math.hypot(across, high) < room
      ? [x - Math.sqrt(room * room - high * high), wants[1], wants[2]]
      : wants;
  }

  /** Everybody else's part follows from that. */
  protected act(seconds: number, idle: boolean, there: boolean) {
    const { bori, mo, nerve, wants } = this;
    const { size } = bori;
    const lead = this.who;
    const near = clamp(1.1 - this.gap, 0, 1);
    const active = there || this.target.s > 0.08;
    this.glance -= seconds;
    if (this.glance < -1.3) this.glance = 3.5 + 3 * Math.random();
    const audience: V3 = add(mul(this.view.eye, 0.5), [0.2, 0.2, 0]);
    const toward = (p: V3): V3 => {
      const [x, , z] = sub(this.view.eye, p);
      return unit([x, 0.04, z]);
    };
    const met = nerve.state === 'meeting';
    const joy = met ? ease(0.15, 0.7, nerve.t) : 0;
    if (!idle) this.push += ((met ? 1 : 0) - this.push) * Math.min(1, seconds * (met ? 0.9 : 1.6));

    if (lead === 'bori') {
      const mood: Mood = {
        look: active || idle || this.glance > 0 ? add(mo.nose, [-0.25, 0.12, 0.12]) : audience,
        fear: 0.75 * nerve.fear,
        joy,
        eager: active ? 0.75 : 0.25,
        audience: toward(bori.head),
      };
      const home = this.nerve.state === 'startled' ? HOME + 0.14 : HOME;
      const stand =
        active && nerve.state !== 'startled' ? clamp(wants[0] + 0.52 * size, 0.14, 1.2) : home;
      if (Math.abs(stand - bori.x) > (active ? 0.13 : 0.05))
        bori.go(clamp(stand, bori.x - 0.32, bori.x + 0.32), 0.09);
      const tremble = there && !idle ? 0.006 * near * Math.sin(this.time * 51) * (1 - joy) : 0;
      bori.step(
        seconds,
        mood,
        active && nerve.state !== 'startled' ? add(wants, [0, tremble, 0]) : null,
        this.hand !== null,
        0,
      );
      this.listen(seconds, bori.reach, near, joy, active, toward(mo.head));
    } else {
      const goal = active ? wants : mo.home;
      const mood: Mood = {
        look: active || idle || this.glance > 0 ? bori.face : audience,
        fear: 0.3 * nerve.fear,
        joy,
        eager: active ? 0.7 : 0.35,
        audience: toward(mo.head),
      };
      mo.step(seconds, mood, goal, this.hand ? 7 : 5.5);
      this.shrink(seconds, near, joy, active, toward(bori.head));
    }
  }

  /** Mo listens. */
  protected listen(
    seconds: number,
    paw: V3,
    near: number,
    joy: number,
    active: boolean,
    audience: V3,
  ) {
    const { nerve, mo } = this;
    const { home } = mo;
    const { fear, courage, came, state } = nerve;
    let goal = add(home, [0.09 * courage + 0.03 * near, -0.05 * courage, 0]);
    if (state !== 'waiting' && state !== 'startled') goal = between(goal, paw, came);
    // As far as its neck goes.
    goal = [
      clamp(goal[0], home[0] - 0.6, home[0] + 0.64),
      clamp(goal[1], 0.34, home[1] + 0.7),
      goal[2],
    ];
    goal = add(goal, mul([-0.6, 0.44, 0], fear * (state === 'startled' ? 1 : 0.8)));
    const gone = state === 'leaving';
    const eager =
      state === 'waiting' ? 0.3 * near + 0.6 * courage : state === 'startled' || gone ? 0 : 1;
    mo.step(
      seconds,
      {
        look: gone
          ? add(home, [1.2, -1.4, 1.6])
          : active
            ? along(paw, [0.35, 0.15, 0], 1)
            : this.bori.head,
        fear,
        joy,
        eager,
        audience,
      },
      goal,
      state === 'startled' ? 9.5 : state === 'meeting' ? 9 : 4.2,
    );
  }

  /** Bori listens, and everything about Mo is big. */
  private shrink(seconds: number, near: number, joy: number, active: boolean, audience: V3) {
    const { nerve, bori, mo } = this;
    const { fear, courage, came, state, t } = nerve;
    const nose = mo.nose;
    let hide = 0;
    let paw: V3 | null = null;
    let stand = HOME;
    if (state === 'startled') {
      hide = 1;
      stand = HOME + 0.3;
    } else if (state === 'waiting') {
      // Out from behind the bag, bit by bit.
      hide = clamp(fear * 1.5 - 0.25, 0, 1) * (1 - 0.6 * courage);
      stand = HOME + 0.22 * fear + 0.05 * near;
    } else if (state === 'leaving') {
      stand = HOME;
    } else {
      stand = clamp(
        mix(bori.x < HOME ? bori.x : HOME, nose[0] + 0.47 * bori.size, ease(0.08, 0.6, came)),
        0.3,
        HOME + 0.2,
      );
      paw =
        came > 0.3
          ? between(
              add(bori.belly, mul([-0.32, 0.18, 0.2], bori.size)),
              add(nose, [0.015, -0.005, 0.02]),
              ease(0.3, 1, came),
            )
          : null;
    }
    if (Math.abs(stand - bori.x) > 0.06)
      bori.go(clamp(stand, bori.x - 0.24, bori.x + 0.34), state === 'startled' ? 0.13 : 0.06);
    bori.step(
      seconds,
      {
        look: active ? add(nose, [-0.12, 0.08, 0.05]) : this.mo.head,
        fear: state === 'startled' ? fear * clamp(1.2 - t * 0.4, 0.4, 1) : fear * 0.8,
        joy,
        eager: state === 'waiting' ? 0.2 + 0.5 * courage : 1,
        audience,
      },
      paw,
      state === 'meeting',
      hide,
    );
  }

  /** A light hangs in the air where the hello waited, and grows with the wait. */
  protected light(seconds: number) {
    const moving = long(this.going);
    const { playing } = this;
    const hello = this.hello[this.who];
    if (this.hand) {
      this.quiet = moving < 0.16 && this.target.s > 0.2 ? this.quiet + seconds : 0;
      if (this.quiet > 0.12) this.spot = { ...this.target };
    } else {
      this.quiet = playing && playing.waited > 0 ? playing.waited : hello.wait;
      this.spot = this.pause;
    }
    const want = this.hand && this.quiet < 0.12 ? 0.25 : 1;
    this.glow += (want - this.glow) * Math.min(1, seconds * 6);
  }
  /** How big Bori has to be for the tip of its ear to appear `k` times as high above the ground as it was at `size`. */
  static tall(size: number, k: number) {
    const high = (k * size) / (1 + BACK * (size - 1));
    return ((1 - BACK) * high) / Math.max(0.05, 1 - BACK * high);
  }
  /** The part of the performer that greets. */
  get tip() {
    return this.who === 'bori' ? this.bori.reach : this.mo.nose;
  }
  /** Where that light is in the picture. */
  get lamp() {
    return this.view.place(this.lampAt);
  }
  protected get lampAt(): V3 {
    const { nerve, tip } = this;
    // While someone waits, the light sits right at the tip of the paw.
    const near =
      (this.hand && this.quiet > 0.12) ||
      nerve.state === 'meeting' ||
      (this.playing?.waited ?? 0) > 0;
    this.close += ((near ? 1 : 0) - this.close) * 0.2;
    return add(between(this.point(this.spot), tip, this.close), [0, 0.01, 0.05]);
  }
  private close = 0;

  /** Fur gives way where the pointer strokes it. */
  stroke(x: number, y: number) {
    const { bori, mo, view } = this;
    const ray = unit(sub(view.reach(x, y, [0, 0.6, 0]), view.eye));
    let best = 1e3;
    this.pet = null;
    for (const [middle, r] of [
      [bori.head, 0.31 * bori.size],
      [bori.belly, 0.24 * bori.size],
      [mo.head, 0.4],
      [mo.throat, 0.32],
      [[-3.1, 0.8, -0.6], 1.62],
    ] as [V3, number][]) {
      const to = sub(middle, view.eye);
      const along_ = dot(to, ray);
      const off = dot(to, to) - along_ * along_;
      if (off > r * r) continue;
      const d = along_ - Math.sqrt(r * r - off);
      if (d < best) [best, this.pet] = [d, along(view.eye, ray, d)];
    }
  }
  calm() {
    this.pet = null;
  }

  protected press(x: number, z: number, r: number, amount: number) {
    const { w, h, width, depth } = FIELD;
    const [cx, cy, rx, ry] = [
      (x / width + 0.5) * w,
      (z / depth + 0.5) * h,
      (r / width) * w,
      (r / depth) * h,
    ];
    for (let j = Math.max(0, Math.floor(cy - ry)); j <= Math.min(h - 1, cy + ry); j++)
      for (let i = Math.max(0, Math.floor(cx - rx)); i <= Math.min(w - 1, cx + rx); i++) {
        const d = Math.hypot((i - cx) / rx, (j - cy) / ry);
        const v = amount * (1 - ease(0.55, 1, d));
        if (v > this.ground[j * w + i]) this.ground[j * w + i] = v;
      }
  }
  private tick = 0;
  protected push = 0;

  /** Tells the painter who touches whom, and who throws light on whom. */
  protected dress() {
    const { bori, mo } = this;
    const [small, big] = this.actors;
    small.size = bori.size;
    small.fright = 0.5 * bori.fear;
    // Closed eyes have to bend by as much as they are flattened.
    [small.joy, small.open] = [bori.joy / bori.open, bori.open];
    big.fright = 0.62 * mo.fear;
    [big.joy, big.open] = [mo.joy / mo.open, mo.open];
    const paw = bori.reach;
    const nose = mo.nose;
    const set = (list: Float32Array, i: number, p: V3, r: number) =>
      list.set([p[0], p[1], p[2], r], i * 4);
    const inward = unit(sub(mo.head, nose));
    set(small.touches, 0, along(nose, inward, 0.2), 0.17);
    set(
      big.touches,
      0,
      along(paw, unit(sub(bori.belly, paw)), 0.05 * bori.size),
      0.075 * bori.size,
    );
    set(small.touches, 1, this.pet ?? [0, -9, 0], 0.06);
    set(big.touches, 1, this.pet ?? [0, -9, 0], 0.13);
    set(small.balls, 0, mo.head, 0.4);
    small.glows.set([0.1, 0.11, 0.075], 0);
    set(small.balls, 1, [-3.1, 0.8, -0.6], 1.6);
    small.glows.set([0.01, 0.03, 0.02], 3);
    set(big.balls, 0, bori.head, 0.34 * bori.size);
    big.glows.set([0.3, 0.07, 0.02], 0);
    set(big.balls, 1, bori.belly, 0.26 * bori.size);
    big.glows.set([0.26, 0.06, 0.017], 3);

    if (++this.tick % 3 === 0)
      for (let i = 0; i < this.ground.length; i++) if (this.ground[i]) this.ground[i]--;
    if (this.tick % 30 === 1) this.press(-3.1, -0.6, 1.5, 200);
    if (!bori.hopping)
      for (const side of [-0.1, 0.12])
        this.press(
          bori.x + side * bori.size,
          (0.06 - side * 0.2) * bori.size,
          0.13 * bori.size,
          235,
        );
  }

  /** The camera steps back a little from a bigger Bori. */
  protected get farther() {
    return 1 + BACK * (this.bori.size - 1);
  }

  frame(shots: [Shot, Shot], width: number, height: number, dpr: number) {
    const [a, b] = shots;
    const k = this.cut;
    const shot: Shot = {
      point: between(a.point, b.point, k),
      at: [mix(a.at[0], b.at[0], k), mix(a.at[1], b.at[1], k)],
      scale: a.scale * Math.pow(b.scale / a.scale, k),
      from: unit(between(unit(a.from), unit(b.from), k)),
      far: mix(a.far, b.far, k),
    };
    shot.scale /= this.farther;
    this.view = aim(shot, width, height);
    if (this.push > 0.001) {
      // Closer, around the place where they touch, so that nothing slips away under the hand.
      const [x, y] = this.view.place(this.tip);
      const zoom = 1 + 0.2 * this.push;
      this.view = aim(
        {
          ...shot,
          scale: shot.scale * zoom,
          at: [x + (shot.at[0] - x) * zoom, y + (shot.at[1] - y) * zoom],
        },
        width,
        height,
      );
    }
    if (!this.painter) return;
    const lamp = this.lampAt;
    const swell = 0.05 + 0.05 * Math.min(2.4, this.quiet);
    const beat = 1 + 0.08 * Math.sin(this.time * 2.6);
    const sparks = [
      ...lamp,
      swell * beat,
      1.0,
      0.78,
      0.36,
      0.95 * this.glow,
      ...lamp,
      0.022,
      1.0,
      0.96,
      0.8,
      1.2 * this.glow,
    ];
    const lights = this.lights(),
      more = this.props(),
      [left, right, back] = more.ends ?? [-99, 99, -99];
    for (let i = 0; i < 9; i++) {
      const t = this.time * 0.12 + i * 7.3;
      const p: V3 = [
        Math.sin(t * 0.7 + i) * 1.9 + 0.3,
        0.45 + 0.75 * (0.5 + 0.5 * Math.sin(t + i * 2.1)),
        -0.5 + 0.8 * Math.cos(t * 0.9 + i),
      ];
      if (p[0] < left || p[0] > right || p[2] < back) continue;
      sparks.push(
        ...p,
        0.016,
        0.95,
        0.85,
        0.4,
        0.38 * (0.5 + 0.5 * Math.sin(this.time * 0.9 + i * 1.7)),
      );
    }
    sparks.push(...lights);
    this.painter.paint({
      width,
      height,
      dpr,
      look: this.view.look,
      eye: this.view.eye,
      focal: this.view.focal,
      time: this.time,
      actors: this.actors,
      ground: this.ground,
      sparks: new Float32Array(sparks),
      ...more,
    });
  }
  /** Other small lights: eight numbers each, a place and a size, a colour and how bright it is. */
  protected lights(): number[] {
    return [];
  }
  /** What else there is to see. */
  protected props(): Partial<Picture> {
    return {};
  }
}
