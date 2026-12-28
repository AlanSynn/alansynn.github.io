// Bori draws small, and the meadow gets it big. An arm of four branches ties a paw to a giant's nose. Later, seen from
// above, the drawing is a path, and the little ones run along it.
import { After } from '../after/film';
import { COATS, Dressed, little } from '../after/little';
import { Walker } from '../after/walker';
import type { Cast } from '../meeting/perform';
import type { Mood } from '../stage/acts';
import {
  Spring3,
  add,
  along,
  between,
  clamp,
  ease,
  mix,
  mul,
  spin,
  sub,
  unit,
  type V3,
} from '../stage/math';
import { HEAD } from '../stage/mo';
import type { Painter, Picture } from '../stage/paint';
import { Arm, type Dot } from './arm';
import { Fireflies } from './fireflies';
import { Line, STEP, THEIRS } from './line';

/** How fast the far end can move when a hand pulls it, and when Bori takes her time. */
const FAST = 4.6,
  EASY = 1.15;
/** The paw only goes part of the way with the hand, so that small things can be drawn with it. */
const GENTLE = 0.42;
/** In this part of its room the arm is easy to move. Towards the edge it gets heavier, so that no drawing is cut off. */
const LIGHT = 0.6;
const heavy = (how: (over: number) => number) => (x: number, low: number, high: number) => {
  const [middle, half] = [(low + high) / 2, (high - low) / 2];
  const over = (Math.abs(x - middle) / half - LIGHT) / (1 - LIGHT);
  return over < 0 ? x : middle + Math.sign(x - middle) * half * (LIGHT + (1 - LIGHT) * how(over));
};
/** How far it goes when a hand wants it at `x`, and the other way around. */
const give = heavy(Math.tanh),
  want = heavy((over) => Math.atanh(Math.min(over, 0.99)));
/** Where Mo holds a branch between its lips, seen from the tip of its nose. */
const LIPS: V3 = [0, -0.2, -0.13];
/** What a meadow lets anybody draw: left, right, back and front. It is less in a tall picture, and more from above. */
const ROOM = { wide: [-1, 1.3, -0.3, 1.35], tall: [-0.6, 1.3, -0.3, 1.35], above: [-0.95, 1.75, -0.78, 1.62] }; // prettier-ignore
/** Where the arm waits: in the middle, so that a hand can go anywhere, and from above out of the way of the picture. */
const READY: Dot = [0.34, 0.5],
  ASIDE: Dot = [1.92, 1.05];
/** Between two little ones that run along a line, and how far they get with one hop. */
const GAP = 0.36,
  HOP = 0.24;

interface Runner {
  who: Walker;
  /** How far along the line, in places. Less than nothing is still on the way there. */
  s: number;
}

export class MeadowFilm extends After {
  readonly arm: Arm;
  readonly line = new Line();
  readonly flies = new Fireflies();
  readonly runners: Runner[] = [];
  /** Whether a hand is drawing. */
  drawing = false;
  /** Bori holds still as soon as a hand is at her paw, so that it can be taken. */
  waits = false;
  /** Runs when the little ones arrive at the end of a line. */
  ended: () => void = () => {};
  /** Seconds since anything was drawn. */
  since = 9;
  /** Where the two of them look on from, when they do not hold the arm: Mo's nose in each of the two scenes, and Bori. */
  stays: Record<'next' | 'last' | 'bori', V3> = {
    next: [-0.5, 0.75, 0.35],
    last: [-1.12, 0.42, 0.62],
    bori: [1.9, 0, -0.05],
  };
  /** Whether the picture is taller than wide. */
  tall = false;

  /** The way that lies ahead of the far end, and whether it draws there. */
  private readonly queue: { at: Dot; ink: boolean }[] = [];
  private quick = false;
  private speed = 0;
  private wish: Dot | null = null;
  private calmer: Dot | null = null;
  /** Where the hand took the paw, as the far end sees it. */
  private taken: Dot = READY;
  /** Bori begins by herself, a moment after everybody has arrived. */
  private begins = 0;
  private holds = 0;
  private day = 1;
  private nose: V3 = [-0.42, 0.93, 0.05];
  private readonly lean = new Spring3([-0.42, 0.93, 0.05], 2.4);
  private glances = 0;
  private stamp = 0;
  private high = false;
  private went = false;
  /** Everybody is glad for a while when the little ones have come to the end of a line. */
  private cheer = 0;
  private told = false;
  /** Whether nothing should move by itself. */
  private still_ = false;

  constructor(brush: Painter | null, cast: Cast | null) {
    super(brush, cast);
    this.arm = new Arm(brush);
    this.arm.far = READY;
    [COATS.snow, COATS.cocoa, COATS.dove].forEach((dye, i) => {
      const who = new Walker(-2.4 - i * 0.4, 2.6, 0.34 - 0.015 * i);
      this.runners.push({ who, s: -1 });
      this.others.push(new Dressed(who, brush, cast && little(cast.bori, dye, 5000)));
    });
  }
  override settle(nose: V3) {
    super.settle(nose);
    this.nose = nose;
  }
  /** Whether the meadow is seen from above. */
  get above() {
    return this.at > 2.5;
  }

  // ---- drawing
  private get room_() {
    return ROOM[this.above ? 'above' : this.tall ? 'tall' : 'wide'];
  }
  private bounds([x, z]: Dot): Dot {
    const [left, right, back, front] = this.room_;
    return Arm.within([clamp(x, left, right), clamp(z, back, front)]);
  }
  /** Where the line ends, and where the next one could begin. */
  get end(): Dot {
    return this.line.places.at(-1)?.at ?? READY;
  }
  /** Somebody takes the paw, or puts a finger on the meadow. */
  pen(at?: Dot) {
    const { line, queue } = this;
    if (line.by === 'bori' && !this.above) this.wipe();
    line.by = 'visitor';
    this.quick = true;
    this.drawing = true;
    // What the paw has already drawn, the far end still draws.
    if (at || !queue[0]?.ink) queue.length = 0;
    // The paw goes on where the line ends. A finger can also begin a new one somewhere else.
    const from = at ? this.bounds(at) : (queue.at(-1)?.at ?? this.end);
    if (at && Math.hypot(this.end[0] - at[0], this.end[1] - at[1]) > 0.22) line.lift();
    this.wish = this.calmer = from;
    const [left, right, back, front] = this.room_;
    this.taken = [want(from[0], left, right), want(from[1], back, front)];
    queue.push({ at: from, ink: false });
    if (this.above) this.ink(from);
  }
  /** One more place for the far end to go to. Seen from above, the line is there at once, and the arm comes after it. */
  private lead_(to: Dot) {
    this.queue.push({ at: to, ink: !this.above });
    if (this.above) this.ink(to);
  }
  /** The hand has pulled the paw this far. */
  tow(x: number, z: number) {
    const k = GENTLE * this.arm.times;
    const [left, right, back, front] = this.room_;
    const [u, w] = this.taken;
    this.trace([give(u + x * k, left, right), give(w + z * k, back, front)]);
  }
  /** Where the far end should be now. */
  trace(far: Dot) {
    if (this.drawing) this.wish = this.bounds(far);
  }
  get wished(): Dot {
    return this.wish ?? this.arm.far;
  }
  /** The corners of the part of the meadow that can be drawn on. */
  get corners(): Dot[] {
    const [left, right, back, front] = ROOM.above;
    return [
      [left, back],
      [right, back],
      [left, front],
      [right, front],
    ];
  }
  lift() {
    if (this.wish) this.lead_(this.wish);
    this.drawing = false;
    this.wish = null;
  }
  /** The lights fly away and the grass stands up again. Whatever comes next is the visitor's. */
  wipe() {
    this.flies.leave(this.line, this.time);
    this.line.clear();
    this.line.by = 'visitor';
    this.queue.length = 0;
    this.runners.forEach((r) => (r.s = -1));
  }
  /** What Bori draws, as big as the picture allows. */
  private get theirs(): Dot[] {
    const [x, z, size] = this.tall ? [0.42, 0.9, 0.8] : [0.33, 0.94, 1];
    return THEIRS.map(([u, v]) => [x + u * size, z - v * size]);
  }
  /** What Bori would draw is simply there. */
  private finish() {
    const { line, arm } = this;
    line.clear();
    for (const p of this.theirs) line.draw(p, arm.little, this.time - 9);
    this.queue.length = 0;
  }

  /** The far end follows the way the hand took. It is heavy, so it comes later, but it does not cut corners. */
  private pull(seconds: number) {
    const { arm, queue } = this;
    if (this.wish && this.calmer) {
      const k = 1 - Math.exp(-seconds * 20);
      const to: Dot = [mix(this.calmer[0], this.wish[0], k), mix(this.calmer[1], this.wish[1], k)];
      const far = Math.hypot(to[0] - this.calmer[0], to[1] - this.calmer[1]);
      if (far > 1e-4) {
        this.calmer = to;
        this.lead_(to);
      }
    }
    let left = 0;
    let from = arm.far;
    for (const { at } of queue) {
      left += Math.hypot(at[0] - from[0], at[1] - from[1]);
      from = at;
    }
    // It never falls far behind a hand, however fast that is.
    const most = this.quick ? Math.max(FAST, left * 3) : EASY;
    const goal = Math.min(most, left * 7 + 0.04);
    this.speed = Math.min(goal, this.speed + (goal - this.speed) * (1 - Math.exp(-seconds * 11)));
    let step = this.speed * seconds;
    while (queue.length && step > 0) {
      const [x, z] = arm.far;
      const [{ at, ink }] = queue;
      const [u, w] = [at[0] - x, at[1] - z];
      const d = Math.hypot(u, w);
      const k = d > step ? step / d : 1;
      arm.far = [x + u * k, z + w * k];
      if (k === 1) queue.shift();
      step -= d;
      if (ink) this.ink(arm.far);
    }
  }
  private ink(p: Dot) {
    const { line } = this;
    const was = line.places.length;
    line.draw(p, this.arm.little, this.time);
    if (line.places.length === was) return;
    this.since = 0;
    this.told = false;
  }

  // ---- what happens
  /** Seen from above, faces turn up. */
  protected override mood(who: { head: V3 }, look: V3, some: Partial<Mood> = {}): Mood {
    if (!this.above) return super.mood(who, look, some);
    return super.mood(who, look, { audience: unit(sub(this.view.eye, who.head)), ...some });
  }
  /** What there is to see from above: whoever runs, or the drawing. A little higher, so that eyes stay visible. */
  private get worth(): V3 {
    const [{ who, s }] = this.runners;
    const [x, , z] = s >= 0 && who.hopping ? who.at : this.flies.middle;
    return [x, 1, z];
  }
  protected override begin_() {
    this.went = true;
    this.lean.shift(this.mo.home);
    this.begins = 0;
    this.holds = 0;
  }
  override step(seconds: number, idle: boolean) {
    super.step(seconds, idle);
    // Whoever goes back to 05 sees Mo sit up again.
    if (this.went && !this.on) this.mo.home = this.lean.step(this.nose, seconds, 4);
  }
  protected override perform(seconds: number, calm: boolean) {
    const { arm, line, at } = this;
    // The very first steps only bring everybody into place. After them there is still something to see.
    const idle = calm && this.time > 0.7;
    this.still_ = idle;
    this.since += seconds;
    this.cheer -= seconds;
    const dark = ease(2.25, 2.95, at);
    this.day = 1 - 0.68 * dark;
    // Scrolling opens the arm.
    const open = ease(1.55, 1.97, at);
    if (open < 1) {
      arm.far = Arm.opened(open, this.end);
      this.queue.length = 0;
    } else {
      this.begins += seconds;
      const rests = !this.drawing && !this.queue.length;
      if (rests && !this.above && line.empty && line.by === 'bori' && !idle && this.begins > 1.1) {
        this.quick = false;
        this.queue.push(...this.theirs.map((at, i) => ({ at, ink: i > 0 })));
      } else if (rests && this.since > 1.2) {
        // From above it moves out of the picture. Down here it waits where the line ends.
        const [x, z] = this.above ? ASIDE : this.end;
        if (idle) arm.far = [x, z];
        else if (Math.hypot(x - arm.far[0], z - arm.far[1]) > 0.02) {
          this.quick = false;
          this.queue.push({ at: [x, z], ink: false });
        }
      }
      if (!this.waits || line.by === 'visitor') this.pull(seconds);
    }
    if (this.above !== this.high) {
      this.high = this.above;
      if (this.above) {
        if (line.by === 'bori') this.finish();
        this.flies.come(this.time);
        this.told = false;
      } else this.queue.length = 0;
      this.drawing = false;
      this.wish = null;
    }
    if (idle) this.flies.settle();
    this.draws(seconds, idle);
    this.watches(seconds, idle, dark);
    this.runs(seconds, idle);
    this.tread();
  }

  /** Bori holds the small end. Seen from above, she lets go when nobody draws, and comes to look. */
  private draws(seconds: number, idle: boolean) {
    const { bori, arm, above } = this;
    const { small, far } = arm.joints;
    const busy = this.since < 0.4;
    this.glances -= seconds;
    if (this.glances < -0.9) this.glances = 1.6 + Math.random();
    const comes = above && !this.drawing && this.since > 1.2;
    // She stands behind the small end, and hops along when it gets too far away.
    let [x, z]: Dot = [small[0] + 0.15, small[1] - 0.43];
    if (above) [x, z] = [Math.min(x, 2), Math.max(z, -0.2)];
    if (comes) [x, , z] = this.stays.bori;
    if (Math.hypot(x - bori.at[0], z - bori.at[2]) > 0.17 || this.at < 1.98)
      bori.walk(x, z, 0.07, 0.4);
    bori.facing = comes ? this.flies.middle : [small[0] - 0.12, 0, small[1]];
    const paw: V3 = [small[0], 0.3, small[1]];
    const seen = !busy && this.since > 0.7 && this.since < 5 && !this.line.empty;
    let look: V3 = [far[0], 0.25, far[1]];
    if (above) look = this.glances > 0.9 ? this.visitor : this.worth;
    else if (seen) look = this.mo.head;
    else if (busy && this.glances > 0) look = paw;
    const holds = comes ? 0 : ease(1.9, 2, this.at);
    // One hop for joy, once Mo has looked as well.
    const joy = above ? this.cheer > 0 : seen;
    const hop = above ? 2 - this.cheer : this.since - 1.7;
    if (joy && !idle && hop >= 0 && hop < seconds) bori.leap(undefined, undefined, 0.16);
    bori.step(
      seconds,
      this.mood(bori, look, {
        joy: joy && !idle ? 1 : 0,
        eager: busy ? 0.8 : 0.5,
      }),
      holds ? between(bori.before(-0.2, 0.4, 0.3), paw, holds) : null,
      this.drawing,
      0,
    );
  }

  /** Mo holds the far end between its lips, and watches its own nose draw. */
  private watches(seconds: number, idle: boolean, dark: number) {
    const { mo, arm, lean, stays } = this;
    const { hold, far } = arm.joints;
    const here = this.at > 1.9 && dark < 0.25;
    // Mo lets go when nothing moves any more, and gets out of the way to see what became of it.
    const takes =
      here && (this.line.empty || this.drawing || this.queue.length > 0 || this.since < 1);
    this.holds += ((takes ? 1 : 0) - this.holds) * (1 - Math.exp(-seconds * (takes ? 7 : 3)));
    const at = sub(hold, spin(mo.rig.turn[HEAD], LIPS));
    let home = dark > 0 ? add(stays.last, [0.1, 0.3, -0.4]) : this.nose;
    if (here) {
      const [x, , z] = hold;
      home = this.tall
        ? [mix(-0.12, x, 0.55), 0.85, z - 0.45]
        : [mix(-0.42, x, 0.55), 0.9, mix(0.05, z, 0.35)];
    }
    mo.home = lean.step(home, seconds, 2.6);
    const busy = this.since < 0.4;
    const glad = dark > 0.3 ? this.cheer > 0 : !busy && this.since < 5 && this.line.long > 1;
    // A giant is glad with a slow nod.
    const nod =
      glad && !idle && (this.above || this.since < 3.4) ? 0.15 * Math.sin(this.time * 7) : 0;
    const away = add(dark > 0 ? stays.last : here ? stays.next : mo.home, [0, nod, 0]);
    let look = this.bori.face;
    if (dark > 0.3)
      look = add(between(this.worth, this.visitor, this.glances < -0.2 ? 0.35 : 0), [0, 0, 0.8]);
    else if (here) look = takes ? [far[0], 0.05, far[1]] : this.flies.middle;
    // In a tall picture there is no room for a long neck from the side. Mo comes from behind and faces the audience.
    if (here && this.tall) look = add(look, [-0.55, 0, 0.5]);
    const mood = this.mood(mo, look, { joy: glad && !idle ? 1 : 0, eager: busy ? 0.75 : 0.4 });
    // How far Mo turns to the audience, so that at least one eye comes out from under all that hair.
    mood.audience = mul(mood.audience, this.above ? 0.6 : this.tall ? 2.2 : 1);
    mo.step(seconds, mood, between(away, at, this.holds), mix(4, 30, this.holds * this.holds));
  }

  /** The little ones take a line for a path, and run along it one behind the other. */
  private runs(seconds: number, idle: boolean) {
    const { runners, line, above } = this;
    const first = line.gone,
      last = first + line.places.length - 1;
    // They stop just before the end, where somebody may still be drawing.
    const end = Math.max(first, last - 0.3 / STEP);
    runners.forEach((r, i) => {
      const { who } = r;
      let look = this.visitor;
      let rests = true;
      if (this.at < 2.3) {
        if (who.at[0] > -2.2) who.put(-2.4 - i * 0.4, 2.6);
        r.s = -1;
      } else if (above && line.places.length > 2) {
        const until = i ? runners[i - 1].s - GAP / STEP : end;
        const comes = r.s < first;
        const next = comes ? first : Math.min(r.s + HOP / STEP, until);
        const [x, z] = line.along(next);
        const far = Math.hypot(x - who.at[0], z - who.at[2]);
        rests = comes ? until < first && far < GAP * 1.3 * i : until - r.s < 1.5;
        if (idle) {
          r.s = Math.max(first, end - (i * GAP) / STEP);
          who.put(...line.along(r.s));
          rests = true;
        } else if (!rests && !who.hopping) {
          // Where one stroke ends and another begins, they cross the grass.
          if (far > 1.7 * HOP) who.walk(x, z, 0.09, 0.5);
          else {
            who.leap(x, z, 0.07);
            r.s = next;
          }
        }
        if (!rests) {
          const [a, b] = comes ? [x, z] : line.along(Math.min(last, r.s + 9));
          look = [a, 0.1, b];
        } else if (i === 0 && !this.told && !this.drawing && this.since > 0.6) {
          this.told = true;
          this.cheer = 2.4;
          this.ended();
        }
      }
      who.facing = look;
      const joy = rests && r.s >= first && this.cheer > 0 && !idle ? 1 : 0;
      // They hop for joy, one after the other.
      const hop = 2.3 - 0.2 * i - this.cheer;
      if (joy && hop >= 0 && hop < seconds) who.leap(undefined, undefined, 0.14);
      who.step(seconds, this.mood(who, look, { eager: 0.8, joy }), null, false, 0);
    });
  }

  /** Grass stays down where the line is. A few places at a time are enough. */
  private tread() {
    const { places } = this.line;
    const some = Math.ceil(places.length / 20);
    for (let k = 0; k < some; k++) {
      this.stamp = (this.stamp + 1) % Math.max(1, places.length);
      const { at } = places[this.stamp];
      this.press(at[0], at[1], 0.075, 235);
    }
    const fresh = places.slice(-12);
    for (const { at } of fresh) this.press(at[0], at[1], 0.075, 240);
    if (this.at > 2.6)
      for (const { who } of this.runners)
        if (!who.hopping) this.press(who.at[0], who.at[2], 0.1, 210);
  }

  // ---- the picture
  /** From a place in the picture to a place on the ground, or a little above it. */
  under(x: number, y: number, high = 0): Dot {
    const { eye } = this.view;
    const way = sub(this.view.reach(x, y, [0.4, 0, 0.4]), eye);
    const p = along(eye, way, (high - eye[1]) / way[1]);
    return [p[0], p[2]];
  }
  protected override lights() {
    if (this.at < 1.5) return [];
    return this.flies.lights(this.line, this.time, 1 - this.day, this.still_);
  }
  protected override things() {
    return this.at > 1.52 ? this.arm.items() : [];
  }
  protected override props(): Partial<Picture> {
    const glow = this.on ? 1 - this.day : 0;
    const more = super.props();
    // The little ones only matter from above.
    if (this.at < 2.3) more.actors = this.actors;
    return {
      ...more,
      day: this.on ? this.day : 1,
      lamp: glow > 0.01 && !this.line.empty ? [...add([...this.flies.middle], [0, 0.8, 0]), 0.5 * glow] : undefined, // prettier-ignore
    };
  }
}
