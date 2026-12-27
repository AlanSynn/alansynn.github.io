// The clearing with one more in it: a wooden rabbit on a cart, which says hello in Bori's place. It does what is cut into
// its board and nothing else. The living Bori watches from behind it, until the two of them have touched.
import { Bori, Mo, type Mood } from '../stage/acts';
import { Film, HOME, NOSE, RUSH } from '../stage/film';
import {
  Spring,
  add,
  along,
  between,
  clamp,
  ease,
  mix,
  mul,
  sub,
  unit,
  type V3,
} from '../stage/math';
import { EYE_FAR, EYE_NEAR } from '../stage/mo';
import type { Painter, Picture } from '../stage/paint';
import { plain, read, type Hello, type Moment } from '../stage/take';
import { MOSS, PERSIMMON, frame, type Item } from '../stage/wood';
import { arm, lift as rise } from '../table/bori';
import { Dust } from '../meeting/made';
import type { Cast } from '../meeting/perform';
import { RATE } from '../meeting/tape';
import { Board, PACE, along as onWay, lasts, lift, type Cam } from './board';
import { USUAL, type Evening } from './evening';
import { Feeler } from './feeler';
import { DOWN, EDGE, RIDE, Rabbit, UNIT, WHEEL_AT, paw, reach } from './rabbit';

/** Where the wooden one stands, where the living one hides, and how far behind her the cart rolls. */
const SPOT = 0.86,
  DEPTH = -0.36;
export const HIDE = 1.66;
/** With a whisker, this many seconds of flat board are enough. And at the end the paw stays out for a moment. */
export const NOTCH = 0.3,
  STAYS = 0.3;
/** How far a whisker can reach in front of the paw, and how far it does at first. */
export const SHORT = 0.05,
  FAR = 0.5,
  FIRST = 0.07;
/** How high the whisker lies in the grass, and how far in front of the cart. */
const LIES = [0.12, 0.1];
/** How thick the nose is, from its tip to a paw on top of it. */
const THICK = 0.16;
/** Where the tip of the wooden paw is, with the cart at x. */
const tipAt = (x: number, angle: number): V3 => {
  const [a, b, c] = paw(angle);
  return [x - a * UNIT, b * UNIT, DEPTH + c * UNIT];
};
const REST = tipAt(SPOT, DOWN);
/** Mo's nose is right across from it. */
export const ACROSS: V3 = [NOSE[0], NOSE[1], REST[2]];
/** The living one starts from here when it is her turn. */
const HERS: V3 = [HOME - 0.45, 0.45, 0.24];

/** What no wire holds swings when the cart starts and stops. */
class Loose {
  flop = { a: 0.9, v: 0 };
  bag = { a: 0, v: 0 };
  lean = { a: 0, v: 0 };
  head = { a: 0.12, v: 0 };
  ear = { a: 0, v: 0 };
  feeler = { a: 0, v: 0 };
  /** `push` is how hard the cart speeds up, in millimetres per second squared. */
  step(seconds: number, push: number, bent: number) {
    const { flop, bag, lean, head, ear, feeler } = this;
    const a = clamp(push, -9000, 9000);
    for (let left = Math.min(seconds, 0.05); left > 1e-5; left -= 1 / 480) {
      const h = Math.min(left, 1 / 480);
      const swing = (s: { a: number; v: number }, pull: number, calm: number, shove: number) => {
        s.v += (-s.a * pull - s.v * calm + shove) * h;
        s.a += s.v * h;
      };
      swing(lean, 700, 9, a * 0.004);
      lean.a = clamp(lean.a, -0.07, 0.07);
      head.a -= 0.13;
      swing(head, 420, 13, a * 0.004);
      head.a += 0.13;
      swing(ear, 900, 8, a * 0.012 + head.v * 6);
      feeler.a -= bent;
      swing(feeler, 2600, 11, a * 0.02);
      feeler.a = clamp(feeler.a + bent, -0.12, 0.7);
      flop.v += (-(9810 / 34) * Math.sin(flop.a) - (a * Math.cos(flop.a)) / 34 - flop.v * 5) * h;
      flop.a += flop.v * h;
      const stop = 0.8 + head.a + lean.a; // the tip lies against the side of the head
      if (flop.a < stop) [flop.a, flop.v] = [stop, Math.abs(flop.v) * 0.32];
      bag.v += (-(9810 / 22) * Math.sin(bag.a) - lean.v * 108 - bag.v * 4 - a * 0.02) * h;
      bag.a = clamp(bag.a + bag.v * h, -0.5, 0.5);
    }
  }
}

/** What the evening does to Mo: from -1, wide awake, over 0, as usual, to 1, half asleep. And how far its head has sunk. */
export interface Drowsy {
  drowsy: number;
  nod: number;
}
export const sunk = (goal: V3, { nod }: Drowsy) => add(goal, [0.03 * nod, -0.13 * nod, 0]);
class Moody extends Mo implements Drowsy {
  drowsy = 0;
  nod = 0;
  override step(seconds: number, mood: Mood, goal: V3, heavy: number, calm?: number) {
    const { rig, drowsy, nod } = this;
    const [low, high] = [Math.max(0, drowsy), Math.max(0, -drowsy)];
    const down = add(this.nose, [0.5, -1.1, 0.5]);
    const look = between(mood.look, down, 0.4 * low + 0.5 * nod);
    const eager = mood.eager - 0.55 * low + 0.5 * high;
    super.step(seconds, { ...mood, look, eager }, sunk(goal, this), heavy, calm);
    if (Math.abs(drowsy) < 0.01) return;
    for (const eye of [EYE_FAR, EYE_NEAR]) {
      const [x, y, z] = rig.scale[eye];
      rig.scale[eye] = [x, Math.max(0.12, y * (1 - 0.4 * low - 0.55 * nod + 0.16 * high)), z];
      rig.follow(eye);
    }
    rig.settle(0, 1, [0, 0, 0], 8.5, 0.3);
  }
}

export class TwinFilm extends Film {
  /** Who greets: the wooden one, or the living one, who comes out first. */
  turn: 'wood' | 'coming' | 'hers' = 'wood';
  /** What the wooden one was taught, and the board that makes it do that. */
  taught: Hello = RUSH;
  cam: Cam;
  /** Which moment of the board lies under the wheel, and how far it has been painted. */
  now = 0;
  painted = 99;
  /** How far the whisker reaches in front of the paw. Without a whisker the board waits for as long as it is flat. */
  feeler: number | null = null;
  /** Where the living one hides. */
  hide = HIDE;
  /** Where the middle of the whisker is while it is not on the cart. */
  lost: V3 = [-0.42, LIES[0], LIES[1]];
  /** A new board has just come home and wants to be finished. */
  finished = false;
  /** Calls for a hand. */
  glint = 0;
  /** How bright it is: 1 at the end of the day, 0 at night. */
  day = 1;
  readonly dust = new Dust();

  private readonly cart = new Spring(SPOT, 30);
  private angle = DOWN;
  /** It has made room for the living one, and stands behind her. */
  private aside = false;
  private speed = 0; // how fast the board is drawn back
  private closest = 1; // how close the paw has come to the nose
  private rolled = 0;
  private was = 0;
  private shy = 0;
  private looks = 3;
  private later: { t: number; what: () => void } | null = null;
  private night: { t: number; evening: Evening; done: boolean } | null = null;
  private mood: Evening = { patience: USUAL, sleepy: 0.5 };
  private nose: V3 = NOSE;
  private readonly sleeper: Drowsy;
  private dozing = 0;
  private readonly loose = new Loose();
  private readonly rabbit: Rabbit | null;
  private readonly board: Board | null;
  private readonly wire: Feeler | null;

  constructor(
    readonly brush: Painter | null,
    cast: Cast | null,
    bodies: { bori: Bori; mo: Mo & Drowsy } = { bori: new Bori(HIDE), mo: new Moody(ACROSS) },
  ) {
    super(brush, cast, bodies);
    this.sleeper = bodies.mo;
    this.rabbit = brush && new Rabbit(brush);
    this.board = brush && new Board(brush);
    this.wire = brush && new Feeler(brush);
    this.settle(NOSE);
    this.cam = this.carve(this.taught, 0);
  }

  // ---- places
  override get tip(): V3 {
    return this.turn === 'hers' ? this.bori.reach : tipAt(this.cart.at, this.angle);
  }
  /** Where Mo rests its nose on a usual evening. The wooden one aims there, wherever Mo is. */
  override settle(nose: V3) {
    this.nose = [nose[0], nose[1], REST[2]];
    this.way.mo[0] = nose;
    this.path();
    this.dusk(this.mood);
  }
  private path() {
    const [x, y] = this.nose;
    this.way.bori = this.turn === 'hers' ? [HERS, [x, y, 0.05]] : [REST, this.nose];
  }
  override get room(): V3[] {
    const [left, right] = [this.mo.home[0] + 0.08, this.cart.at + 0.42];
    return [
      [left, 1.4, DEPTH],
      [right, 1.4, DEPTH],
      [left, 0.05, DEPTH],
      [right, 0.05, DEPTH],
    ];
  }
  /** From the millimetres of the cart to the clearing. */
  onCart([x, y, z]: V3): V3 {
    return [this.cart.at - x * UNIT, y * UNIT, DEPTH + z * UNIT];
  }
  /** A moment of the board, `off` millimetres above its edge. */
  onBoard(t: number, off = 0) {
    return this.onCart([WHEEL_AT + (this.now - t) * PACE, EDGE + lift(this.cam, t) + off, 24]);
  }
  /** Where the paw waits, in the millimetres of the cart, and the way from there to Mo. */
  private get waits(): { from: V3; way: [number, number] } {
    const { path, stop } = this.taught;
    const at = this.point(read(path, stop));
    const [x, y] = unit(sub(this.nose, at));
    return { from: paw(reach(at[1] / UNIT)), way: [-x, y] };
  }
  /** The end of the whisker. It hangs where the nose comes first. */
  private get end(): V3 {
    const { from, way } = this.waits;
    const far = (this.feeler ?? FIRST) / UNIT + 4;
    return [from[0] + way[0] * far, from[1] + way[1] * far, from[2]];
  }
  /** How far the whisker would reach if its end were at this place in the picture. */
  reachFor(x: number, y: number) {
    const { from, way } = this.waits;
    const at = this.view.reach(x, y, this.onCart(this.end));
    const [a, b] = [(this.cart.at - at[0]) / UNIT - from[0], at[1] / UNIT - from[1]];
    return (a * way[0] + b * way[1] - 4) * UNIT;
  }
  /** Where a hand can hold the whisker. */
  get handle(): V3 {
    return this.feeler === null ? this.lost : this.onCart(this.end);
  }

  // ---- the board
  private bend(m: Moment) {
    return reach(this.point(m)[1] / UNIT);
  }
  /** The board that makes the wooden one do this, with a flat part of so many seconds. */
  carve({ path, stop }: Hello, flat: number): Cam {
    const end = path[path.length - 1].t + flat + STAYS;
    const way = Array.from({ length: Math.ceil(end * RATE) + 1 }, (_, i) => {
      const t = i / RATE;
      return read(path, t <= stop ? t : Math.max(stop, t - flat));
    });
    return { up: soft(way.map((m) => rise(this.bend(m)))), way, stop, flat };
  }
  /** How long its flat part has to be. */
  private get flat() {
    return this.feeler === null ? this.taught.wait : NOTCH;
  }
  /** Puts the finished board on the cart. */
  fit() {
    this.cam = this.carve(this.taught, this.flat);
  }
  /** The flat part gets longer or shorter while the twin stands at home. */
  private trim(seconds: number) {
    const { flat, stop } = this.cam;
    if (this.live || this.busy || this.now > 0 || stop > 99 || Math.abs(flat - this.flat) < 0.004)
      return;
    const k = 1 - Math.exp(-seconds * 9);
    const next = mix(flat, this.flat, k);
    this.cam = this.carve(this.taught, Math.abs(next - this.flat) < 0.01 ? this.flat : next);
  }

  // ---- what it does
  get home() {
    return (
      this.turn === 'wood' &&
      !this.busy &&
      !this.live &&
      !this.night &&
      !this.aside &&
      this.now < 0.01 &&
      this.nerve.state === 'waiting' &&
      this.nerve.came < 0.03
    );
  }
  /** Repeats what it was taught, all by itself. */
  alone() {
    this.turn = 'wood';
    this.path();
    this.now = this.dozing = 0;
    this.closest = 1;
    this.fit();
    this.play(this.taught, this.feeler !== null);
  }
  /** They have touched. Now the living one dares to come out, and the wooden one makes room. */
  dare() {
    this.stop();
    this.nerve.reset();
    this.said = false;
    this.turn = 'coming';
  }
  /** Everybody goes back to where they were. */
  back() {
    this.later = null;
    if (this.turn === 'wood') return;
    this.stop();
    this.nerve.reset();
    this.target = { t: 0, s: 0, h: 0 };
    this.turn = 'wood';
    this.path();
    this.dusk(this.mood);
  }
  /** Goes home at once, even if a hand has only just let go of the paw. */
  leave() {
    if (this.live && !this.hand) {
      if (!this.said) this.keep();
      this.live = false;
      this.rest = 0;
    }
    this.stop();
    this.nerve.reset();
  }
  /** Another evening. The wooden one has no way to notice. */
  dusk(evening: Evening) {
    this.mood = evening;
    this.listeners.bori.body.patience = evening.patience;
    const low = evening.sleepy - 0.5;
    this.mo.home = add(this.nose, [0, -0.15 * low, 0]);
  }
  /** Night falls, and Mo wakes up in another mood. */
  pass(evening: Evening, still: boolean) {
    if (still) this.dusk(evening);
    else this.night = { t: 0, evening, done: false };
  }
  /** Somebody comes too close to the living one. */
  poke() {
    this.shy = 1.1;
  }

  /** Only a hand notices that Mo is almost there. Nobody cut that into the board. */
  protected override get expected() {
    return (this.turn === 'hers' || this.live) && super.expected;
  }
  protected override begin() {
    this.later = null;
    // Once she is out, a hand can take her own paw. No board is cut then.
    if (this.turn === 'hers') return super.begin();
    this.back();
    super.begin();
    this.now = 0;
    this.cam = { up: [], way: [], stop: 1e3, flat: 0 };
  }
  /** Somebody shows the wooden one a hello. */
  private get cutting() {
    return this.live && this.turn === 'wood';
  }
  protected override keep() {
    if (this.turn === 'hers') return;
    const was = this.hello.bori;
    super.keep();
    if (this.hello.bori !== was) this.taught = this.hello.bori = hello(this.hello.bori);
  }
  /** Does something in a moment, unless somebody wants something else before that. */
  after(seconds: number, what: () => void) {
    this.later = { t: seconds, what };
  }
  /** The whisker can be put on, taken off or pulled longer at any time, even while the board waits for it. */
  clip(long: number | null) {
    this.feeler = long;
    const p = this.playing;
    if (p && this.turn === 'wood' && p.t <= this.cam.stop) p.held = long === null ? null : true;
  }
  /** Whether this hello waits, or has waited, for the whisker. */
  get wired() {
    return this.playing !== null && this.playing.held !== null;
  }
  /** The whisker comes off the cart. */
  drop() {
    this.lost = this.onCart([150, 120, 60]);
  }
  /** Nobody holds it, so it lies down in the grass. */
  fall(seconds: number) {
    const [x, y, z] = this.lost;
    const k = 1 - Math.exp(-seconds * 7);
    this.lost = [mix(x, clamp(x, -0.55, -0.3), k), mix(y, LIES[0], k), mix(z, LIES[1], k)];
  }
  /** Whether the whisker is close enough to the cart to be clipped on. */
  catches() {
    const [x, y] = this.lost;
    return Math.abs(x - this.cart.at) < 0.46 && y < 1.5;
  }
  /** How long the board has stood still, and how long a hand has. */
  get waited() {
    return this.turn === 'wood' ? (this.playing?.waited ?? 0) : 0;
  }
  get quietFor() {
    return this.quiet;
  }
  override step(seconds: number, idle: boolean) {
    const { night } = this;
    if (night) {
      night.t += seconds / 1.35;
      if (night.t > 0.5 && !night.done) {
        this.dusk(night.evening);
        night.done = true;
      }
      if (night.t >= 1) this.night = null;
      this.day = this.night ? 1 - 0.96 * ease(0, 0.42, night.t) * (1 - ease(0.58, 1, night.t)) : 1;
    }
    this.trim(seconds);
    super.step(seconds, idle);
    if (this.later && !this.hand && (this.later.t -= seconds) < 0) {
      const { what } = this.later;
      this.later = null;
      what();
    }
  }

  protected override direct(seconds: number, before: Moment) {
    if (this.turn === 'wood' && this.playing) return this.run(seconds, before);
    const there = super.direct(seconds, before);
    if (this.turn !== 'wood') return there;
    if (this.live) this.now += seconds;
    else {
      this.draw(seconds);
      this.target = onWay(this.cam, this.now);
    }
    return there;
  }
  /** The board runs to its end, whatever Mo does. Only a nose on the paw can stop it, or a whisker nobody has touched yet. */
  private run(seconds: number, before: Moment) {
    const { nerve, cam } = this;
    const p = this.playing!;
    if (nerve.state === 'meeting') {
      p.after += seconds;
      if (p.after > 0.7) this.tell('met', p.waited);
      if (p.after > 2.6) this.stop();
      return true;
    }
    if (p.held && p.waited >= cam.flat && this.gap < (this.feeler ?? 0)) {
      p.held = false;
      this.loose.feeler.v += 2.4;
    }
    if (p.t < cam.stop) p.t = Math.min(cam.stop, p.t + seconds);
    else if (p.held || p.waited < cam.flat) p.waited += seconds;
    else p.t += seconds;
    this.now = Math.min(this.lasts, p.t + Math.min(p.waited, cam.flat));
    // The paw goes to where the nose is on most evenings. If it lands on top of it, that is a touch too.
    const past = this.gap > this.closest && this.closest < THICK;
    this.closest = Math.min(this.closest, this.gap);
    if (past && p.t > cam.stop && nerve.state !== 'startled') {
      const state = nerve.state === 'coming' ? 'meeting' : 'startled';
      nerve.recall({ state, since: 0, fear: nerve.fear, courage: 0, came: nerve.came });
    }
    const k = 1 - Math.exp(-seconds * 24);
    const { s, h } = onWay(cam, this.now);
    this.target = { t: 0, s: mix(before.s, s, k), h: mix(before.h, h, k) };
    if (nerve.state === 'startled' && nerve.t > 0.2 && p.t > cam.stop)
      this.tell('startled', p.waited);
    if (this.now >= this.lasts) {
      this.tell(nerve.state === 'startled' ? 'startled' : 'apart', p.waited);
      this.stop();
    }
    return true;
  }
  /** The board is drawn back to where it began, and the cart and the paw go with it. Flat parts go quickly. */
  private draw(seconds: number) {
    this.speed = this.now > 0 ? mix(this.speed, 1.25, 1 - Math.exp(-seconds * 7)) : 0;
    let left = this.speed * seconds;
    while (left > 0 && this.now > 0) {
      const step = Math.min(this.now, 1 / RATE);
      const [a, b] = [onWay(this.cam, this.now), onWay(this.cam, this.now - step)];
      const far = Math.abs(a.s - b.s) + 0.6 * Math.abs(a.h - b.h) + 0.0021;
      this.now -= step * Math.min(1, left / far);
      left -= far;
      if (this.now < 1e-4) this.now = 0;
    }
    if (this.now === 0 && this.cam.stop > 99) this.finished = true;
  }

  protected override act(seconds: number, idle: boolean, there: boolean) {
    const { bori, mo, nerve, turn } = this;
    this.drive(seconds);
    this.shy = Math.max(0, this.shy - seconds);
    this.doze(seconds, idle);
    if (turn === 'hers') {
      // The wood feels some of it too.
      if (nerve.state === 'meeting' && nerve.t < 0.02) this.loose.ear.v += 5;
      return super.act(seconds, idle, there);
    }
    const near = clamp(1.1 - this.gap, 0, 1);
    const active = there || this.target.s > 0.08;
    const met = nerve.state === 'meeting';
    const joy = met ? ease(0.15, 0.7, nerve.t) : 0;
    if (!idle)
      this.push += ((met ? 0.7 : 0) - this.push) * Math.min(1, seconds * (met ? 0.9 : 1.6));
    const toward = (p: V3): V3 => {
      const [x, , z] = sub(this.view.eye, p);
      return unit([x, 0.04, z]);
    };
    this.listen(seconds, this.tip, near, joy, active && turn === 'wood', toward(mo.head));
    if (turn === 'coming') this.come(seconds, toward(bori.head));
    else this.peek(seconds, joy, toward(bori.head), active);
  }
  /** Half asleep, the head sinks bit by bit, until Mo notices. Whatever makes it curious keeps it awake. */
  private doze(seconds: number, idle: boolean) {
    const { nerve, sleeper } = this;
    const awake = nerve.state === 'waiting' ? 1 - 0.8 * nerve.courage : 0;
    sleeper.drowsy = mix(sleeper.drowsy, (2 * this.mood.sleepy - 1) * awake, 1 - Math.exp(-seconds * 4)); // prettier-ignore
    this.dozing = (this.dozing + seconds / 2.9) % 1;
    const deep = ease(0, 0.7, this.dozing) * (1 - ease(0.8, 1, this.dozing));
    sleeper.nod = idle ? 0 : Math.max(0, sleeper.drowsy) * deep;
  }
  /** The cart rolls to where the hello is, and the board or the hand lifts the arm. */
  private drive(seconds: number) {
    const { cart, cutting } = this;
    const own = this.turn === 'wood' ? this.point(this.target)[0] : SPOT;
    const goal = cutting ? this.bend(this.target) : arm(lift(this.cam, this.now));
    this.angle += (goal - this.angle) * (1 - Math.exp(-seconds * 55));
    // It has made room for her, and comes back as soon as its board is back at the beginning.
    const first = this.turn === 'wood' && this.now < 0.02;
    if (this.turn !== 'wood') this.aside = true;
    else if (cutting || (first && Math.abs(cart.at - SPOT) < 0.02)) this.aside = false;
    const before = cart.at;
    if (this.aside) cart.step(first ? SPOT : this.hide + 0.1, seconds, 4.2);
    else cart.step(own + paw(goal)[0] * UNIT, seconds, 34);
    this.rolled += (before - cart.at) / UNIT;
    const reachFor = this.feeler ?? 0;
    const bent =
      this.feeler !== null && this.turn === 'wood' && this.nerve.state !== 'startled'
        ? clamp(reachFor - this.gap, 0, 0.6) / UNIT / 128
        : 0;
    this.loose.step(seconds, -(cart.speed - this.was) / Math.max(seconds, 1e-3) / UNIT, bent);
    this.was = cart.speed;
    if (cutting) {
      const { up, way } = this.cam;
      while (up.length <= this.now * RATE) {
        up.push(rise(this.angle));
        way.push({ s: this.target.s, h: this.target.h });
      }
    }
  }
  /** The living one looks on from behind the wooden one, and now and then at whoever sits in front of the screen. */
  private peek(seconds: number, joy: number, audience: V3, active: boolean) {
    const { bori, mo, nerve } = this;
    const { state, courage, came, fear } = nerve;
    const scared = state === 'startled' || this.shy > 0;
    const met = state === 'meeting';
    const hide = scared ? 1 : met ? 0 : clamp(0.6 - 0.2 * courage - 0.5 * came, 0, 1);
    this.looks = active ? 3 : this.looks - seconds;
    if (this.looks < -1.4) this.looks = 3 + 3 * Math.random();
    this.hop(this.hide + (state === 'startled' ? 0.14 : 0), scared ? 0.12 : 0.08);
    bori.step(
      seconds,
      {
        look: this.looks > 0 ? add(mo.nose, [-0.1, 0.08, 0.05]) : mul(this.view.eye, 0.5),
        fear: scared ? 1 : Math.max(0.3 * (1 - came), 0.6 * fear),
        joy,
        eager: 0.3 + 0.6 * came,
        audience,
      },
      null,
      false,
      hide,
    );
  }
  /** She comes out, one hop after the other, and then she greets Mo herself. */
  private come(seconds: number, audience: V3) {
    const { bori, mo } = this;
    this.hop(HOME, 0.12);
    bori.step(
      seconds,
      { look: add(mo.nose, [-0.1, 0.08, 0.05]), fear: 0.1, joy: 0, eager: 0.9, audience },
      null,
      false,
      0,
    );
    if (bori.hopping || Math.abs(bori.x - HOME) > 0.05) return;
    this.turn = 'hers';
    this.path();
    // Mo knows this hello by now.
    this.listeners.bori.body.patience = 0.35;
    this.play(plain(0.6, 0.03, 0), true);
  }
  private hop(to: number, high: number) {
    const { bori } = this;
    if (Math.abs(to - bori.x) > 0.05) bori.go(clamp(to, bori.x - 0.3, bori.x + 0.32), high);
  }

  // ---- the picture
  protected override lights() {
    if (!this.glint || this.feeler !== null) return [];
    const [x, y, z] = this.lost;
    const beat = 0.6 + 0.4 * Math.sin(this.time * 3.4);
    return [x, y + 0.03, z, 0.035, 1, 0.86, 0.5, this.glint * beat];
  }
  protected override dress() {
    super.dress();
    const [, big] = this.actors;
    if (this.turn !== 'hers') {
      const inward = unit(sub(this.onCart([37, 167, -12]), this.tip));
      big.touches.set([...along(this.tip, inward, 0.06), 0.085], 0);
    }
    // The painted wood throws its colour on the grass too, and keeps the sky off it.
    big.balls.set([this.cart.at, 0.55, DEPTH, 0.42], 8);
    big.glows.set([0.2, 0.05, 0.014], 6);
    for (const x of [-52, 52])
      for (const z of [-54, 2]) {
        const [a, , b] = this.onCart([x, 0, z]);
        this.press(a, b, 0.09, 235);
      }
    if (this.feeler === null) this.press(this.lost[0], this.lost[2] - 0.05, 0.3, 190);
  }
  protected override props(): Partial<Picture> {
    const { rabbit, board, wire, loose, cart, cam, now, cutting, playing } = this;
    if (!rabbit || !board || !wire) return {};
    const place = frame([cart.at, 0, DEPTH], UNIT, [-1, 0, 0]);
    const on = this.feeler !== null;
    const items: Item[] = [
      ...rabbit.items(place, {
        arm: this.angle,
        head: loose.head.a,
        ear: -loose.head.a + loose.ear.a,
        flop: loose.flop.a - Math.PI,
        bag: loose.bag.a,
        lean: loose.lean.a,
        rolled: this.rolled,
        ride: EDGE + rise(this.angle) + RIDE,
        spun: (now * PACE) / RIDE,
      }),
      ...board.items(place, cam, {
        now,
        sawn: cutting ? now + 0.14 : 1e3,
        painted: cutting ? 0 : this.painted,
        lit: playing?.waited && this.turn === 'wood' ? [cam.stop, Math.min(now, cam.stop + cam.flat)] : [0, 0], // prettier-ignore
      }),
      ...this.dust.item(this.brush!, 0),
    ];
    if (on) {
      items.push(...wire.items(place, this.end, loose.feeler.a));
      if (!cutting) items.push(wire.stop(place, Math.max(-60, cam.stop + cam.flat - now) * PACE));
    } else {
      // It lies in the grass, a little on its side.
      const [x, y, z]: V3[] = [
        [-0.32, 0.1, -0.94],
        [-0.93, 0.18, 0.32],
        [0.2, 0.98, 0.04],
      ];
      const middle = add(add(mul(x, 85 * UNIT), mul(y, 100 * UNIT)), mul(z, 20 * UNIT));
      items.push(...wire.items(frame(sub(this.lost, middle), UNIT, x, y, z), [140, 150, 0], 0));
    }
    return { items, bands: [PERSIMMON, MOSS], day: this.day };
  }
  /** How long the whole board takes. */
  get lasts() {
    return lasts(this.cam);
  }
}

/**
 * What a hand did, as something a board can do. It begins with the first movement. And whoever stood still until Mo came
 * never had to go the last bit of the way, but the wooden one has to, or it would not be a hello.
 */
function hello({ path, stop, wait }: Hello): Hello {
  const from = path.find(({ s, h }) => Math.hypot(s, h) > 0.02)!.t - 0.1;
  const line = [
    { t: 0, s: 0, h: 0 },
    ...path.filter(({ t }) => t > from + 0.1).map((m) => ({ ...m, t: m.t - from })),
  ];
  const until = stop - from;
  const { s, h } = read(line, until);
  const ended = path.some((m) => m.t > stop && m.s > s + 0.2);
  // The rest of the way takes longer if there is more of it.
  const rest = Math.max(0.47, (1.02 - s) / 0.9);
  const end = [
    { t: until, s, h },
    { t: until + 0.08, s, h },
    { t: until + 0.08 + rest, s: 1.02, h: 0 },
  ];
  return { path: ended ? line : [...line.filter(({ t }) => t < until), ...end], stop: until, wait };
}
/** Rounded by the width of the blade. */
const soft = (line: number[]) =>
  line.map((_, i) => {
    let [sum, all] = [0, 0];
    for (let k = -4; k <= 4; k++) {
      const w = Math.exp((-k * k) / 6);
      sum += line[clamp(i + k, 0, line.length - 1)] * w;
      all += w;
    }
    return sum / all;
  });
