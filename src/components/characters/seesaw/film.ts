// The clearing with a see-saw in it. The plank decides who goes up. Everybody else only leans, jumps, looks around, and
// has feelings about it.
import { After } from '../after/film';
import { COATS, Dressed, little } from '../after/little';
import type { Cast } from '../meeting/perform';
import type { Shot } from '../stage/camera';
import { HOME, NOSE } from '../stage/film';
import { Spring, add, between, clamp, ease, mix, sub, unit, type V3 } from '../stage/math';
import type { Painter } from '../stage/paint';
import type { Item } from '../stage/wood';
import { Giant } from './giant';
import {
  CHIN,
  FALL,
  LAST,
  LITTLE,
  LONG,
  Lever,
  ROUND,
  WEIGHT,
  notch,
  stepsTo,
  type Load,
} from './lever';
import { HIDEOUT, Seesaw, WIDE, ontop } from './plank';
import { Rider } from './rider';

/** Where the plank's end next to Mo is, how far away the see-saw and the old log come from, and how long a push takes. */
const LEFT = -1,
  AWAY = 5.6,
  FAR = 4.2,
  PUSH = 0.42;
/** The log can lie under these notches, and first it lies under this one. */
export const LEAST = 2,
  MOST = 8,
  START = 6;
/** Five coats. */
const DYES = [COATS.snow, COATS.cocoa, COATS.honey, COATS.dove, ['#8a6443', '#dcbd94']] as const;
/** Each of them is so much of Bori: fewer hairs on a phone, like everybody else. */
const HAIRY = 0.085;
/** How close two pairs of eyes have to be to count as the same height. */
const SAME = 0.1;

/** Somebody or something in the visitor's hand, the pointer, and how far from its middle it was taken. */
export interface Grab {
  what: 'mo' | 'log' | Rider;
  at: [number, number];
  off: [number, number];
}
/** What somebody could see happen. */
export type News = 'sent' | 'level' | 'up' | 'seen' | 'light' | 'rock' | 'flew' | 'weighed';
/** How long something has been true. */
class Since {
  t = 0;
  private told = false;
  /** Says once that it has lasted for `long` seconds. */
  after(seconds: number, now: boolean, long: number) {
    this.t = now ? this.t + seconds : 0;
    if (!now) this.told = false;
    if (!now || this.told || this.t < long) return false;
    return (this.told = true);
  }
}

/** Whoever is happy closes the eyes, but not for long. There is too much to see. */
const glad = (seconds: number) => (seconds > 0.25 && seconds % 5 < 2 ? 1 : 0);

export class SeesawFilm extends After {
  declare readonly bori: Rider;
  declare readonly mo: Giant;
  readonly lever = new Lever();
  readonly kids: Rider[];
  private readonly dressed: Dressed[] = [];
  private readonly hairs: number;
  onnews: (what: News) => void = () => {};
  grab: Grab | null = null;

  private readonly wood: Seesaw | null;
  /** Mo's head. Its neck either holds the chin at some height or lets it lie. */
  private readonly head: Load;
  private limp = false;
  private high = 1.3;
  private readonly log = new Spring(notch(START), 15);
  private rolled = 0;
  /** Which of the two scenes this is, since when, and whether the see-saw is still on its way. */
  private part = 0;
  private clock = 0;
  private away = AWAY;
  private cover = FAR;
  private from: V3 = NOSE;
  /** Bori has seen the little ones, and how long ago that was. */
  private seen = false;
  private found = 0;
  /** Whether the picture is higher than it is wide, and how wide it is. */
  private tall = false;
  private broad = 1;
  private brace = 0;
  /** How long Mo has been off the ground, and how long the two have been swinging by themselves. */
  private swung = 0;
  private swing = 0;
  private readonly since = {
    level: new Since(),
    up: new Since(),
    seen: new Since(),
    light: new Since(),
    rock: new Since(),
    flew: new Since(),
    weighed: new Since(),
  };
  /** Somebody has come, gone or moved the log since the plank was last at rest. */
  private stirred = false;
  /** For how long they go on cheering. Whenever somebody jumps for joy, Mo dips a little. */
  private cheers = 0;

  constructor(brush: Painter | null, cast: Cast | null) {
    super(brush, cast);
    const [bori, mo] = [new Rider(HOME, 0, 1, WEIGHT.bori), new Giant(NOSE)];
    Object.assign(this, { bori, mo });
    [bori, mo].forEach(({ rig }, i) =>
      Object.assign(this.actors[i], { now: rig.now, late: rig.late }),
    );
    this.hairs = Math.round(HAIRY * (cast?.bori.hair.count ?? 0));
    this.kids = DYES.map(([root, tip], i) => {
      const [x, , z] = this.nest(i);
      const kid = new Rider(x, z, LITTLE, WEIGHT.little);
      const coat = cast && little(cast.bori, [root, tip], this.hairs);
      this.dressed.push(new Dressed(kid, brush, coat));
      return kid;
    });
    this.wood = brush && new Seesaw(brush);
    this.head = {
      weight: WEIGHT.mo,
      s: notch(CHIN),
      y: 1,
      v: 0,
      spring: 30,
      calm: 0.7,
      over: true,
      on: false,
      hit: 0,
      // A neck can carry its head and let go of it. It cannot press harder than the head is heavy.
      lift: (y, v) =>
        this.limp ? 0 : WEIGHT.mo * clamp(FALL + 50 * (this.high - y) - 13 * v, 0, 2.6 * FALL),
    };
    this.put();
  }

  // ---- places
  /** Little ones hide behind the old log until somebody finds them. Later they wait in front of the see-saw. */
  private nest(i: number): V3 {
    const { part, seen, tall, cover } = this;
    const [x, uneven] = [HIDEOUT.x - 0.83 + i * 0.38, Math.sin(i * 1.9)];
    if (part < 3) return seen ? ontop(x) : [x + cover, 0, HIDEOUT.z - 0.34 - 0.06 * (i % 2)];
    // On a phone they are nearer, so that a finger still gets at the log behind them.
    if (tall) return [i * 0.62 - 0.17, 0, 2.1 + 0.1 * uneven];
    // As far apart as the picture is wide.
    const room = (0.44 * this.broad) / (this.shots[3]?.scale ?? 1);
    return [1.8 + i * clamp(room / 4 - 0.35, 0.28, 0.39), 0, 0.95 + 0.1 * uneven];
  }
  /** Where Bori stands while the others play. */
  private get beside(): V3 {
    return [this.tall ? 2 : 2.3, 0, -0.8];
  }
  private get riders() {
    return [this.bori, ...this.kids];
  }
  /** Everybody on the plank, or on the way there. */
  get aboard() {
    return this.riders.filter(({ seat }) => seat !== null);
  }
  get steps() {
    return Math.round(stepsTo(this.log.at)) - CHIN;
  }
  /** Where a hand can take hold of the log. */
  get grip(): V3 {
    return [this.lever.x, ROUND, WIDE / 2];
  }
  /** Whether the end next to Mo lies on the ground, and whether the far one does. */
  private get down() {
    const { lever } = this;
    return [lever.angle > lever.tilt(false) - 0.03, lever.angle < lever.tilt(true) + 0.03];
  }

  /** Where the see-saw is while it comes rolling in. */
  private get comes(): V3 | null {
    const [x, y] = this.lever.on(LONG / 2);
    return this.part === 2 && this.clock && this.away > 0.4 ? [x, y, 0] : null;
  }
  /** Mo is up as far as it goes, because of them. */
  private get won() {
    return this.cheers > 0;
  }

  // ---- who is where
  protected override begin_() {
    this.others.splice(0, 9, ...this.dressed);
    this.head.y = this.mo.chin[1];
    this.head.v = 0;
  }
  protected override end_() {
    this.grab = null;
    this.part = this.found = 0;
    this.seen = false;
    for (const one of this.riders) {
      one.seat = null;
      one.state = 'ground';
      one.up = one.spread = 0;
      one.tip(0, 9);
    }
    const { bori } = this;
    bori.carry([clamp(bori.x, 0.4, HOME + 0.3), 0, bori.at[2]]);
  }
  private enter(part: 2 | 3, idle: boolean) {
    const straight = !this.part && (part === 3 || idle);
    this.drop();
    this.part = part;
    this.clock = this.cheers = 0;
    this.stirred = false;
    this.limp = false;
    this.from = this.mo.chin;
    this.high = this.above + 0.3;
    const { bori, kids } = this;
    if (part === 3) this.seen = true;
    if (straight) this.away = this.cover = 0;
    this.places();
    for (const one of part === 3 ? [bori] : kids) if (one.seat !== null) this.jump(one, null, 0.35);
    if (part === 2 && bori.seat !== null && bori.seat < LAST) this.jump(bori, LAST, 0.3);
    if (!straight) return;
    for (const one of this.riders) one.carry(one.spot);
    if (part === 2) this.sit(bori, LAST);
    this.limp = part === 3;
    this.clock = 9;
    this.weigh();
    this.head.y = part === 3 ? 0.5 : this.above;
    for (let i = 0; i < 90; i++) this.lever.step(1 / 60);
    if (part === 2) this.onnews('sent');
  }
  private places() {
    this.bori.spot = this.beside;
    this.kids.forEach((kid, i) => (kid.spot = this.nest(i)));
  }
  private sit(one: Rider, seat: number) {
    one.seat = seat;
    one.state = 'plank';
    one.load.s = notch(seat);
    one.load.y = this.lever.on(one.load.s)[1];
    one.load.over = true;
  }
  /** Jumps onto a notch of the plank, onto the old log, or down: so much higher than where it was and will be. */
  jump(one: Rider, seat: number | null, high: number) {
    const { load, at, spot } = one;
    one.goal = spot[1] > at[1] + 0.1 ? spot : this.below(one);
    const top = Math.max(at[1], seat === null ? one.goal[1] : this.lever.on(notch(seat))[1]);
    load.y = at[1];
    load.v = Math.sqrt(2 * FALL * (top + high - at[1]));
    this.launch(one, seat);
  }
  /** The grass on its way home, as far as one can jump and clear of the plank. */
  private below({ at, spot }: Rider): V3 {
    const way = sub(spot, at);
    const k = Math.min(1, 0.9 / Math.hypot(way[0], way[2]));
    const [x, z] = [at[0] + way[0] * k, at[2] + way[2] * k];
    return [x, 0, x < 1.95 ? Math.max(0.45, z) : z];
  }
  private launch(one: Rider, seat: number | null) {
    one.seat = seat;
    one.state = 'air';
    Object.assign(one.load, { on: false, over: false, hit: 0 });
    this.stirred = true;
    this.weigh();
  }
  /** Hops to where it belongs, around the plank, and up on the old log or down from it. Says whether it is there. */
  private home(one: Rider) {
    const { at, spot } = one;
    const [up, far] = [spot[1] - at[1], Math.hypot(spot[0] - at[0], spot[2] - at[2])];
    if (up < -0.1 || (up > 0.1 && far < 0.8)) {
      this.jump(one, null, 0.22);
      return false;
    }
    const around = at[2] > 0 !== spot[2] > 0 && Math.min(at[0], spot[0]) < 2.4;
    if (around) one.walk(2.65, 0.6, 0.17, 0.62);
    else return one.walk(spot[0], spot[2] + (up > 0.1 ? 0.55 : 0), 0.17, 0.62) && up < 0.1;
    return false;
  }
  private weigh() {
    const { loads } = this.lever;
    loads.length = 0;
    loads.push(this.head);
    for (const { state, load } of this.riders)
      if (state === 'air' || state === 'plank') loads.push(load);
  }
  /** The notch closest to `s` that nobody has. Nobody stands under Mo's chin. */
  private free(s: number, but: Rider) {
    const taken = this.riders.filter((one) => one !== but).map(({ seat }) => seat);
    return Array.from({ length: LAST - CHIN - 1 }, (_, i) => i + CHIN + 2)
      .filter((k) => !taken.includes(k))
      .sort((a, b) => Math.abs(stepsTo(s) - a) - Math.abs(stepsTo(s) - b))[0];
  }
  /** Somebody taps a little one: it hops as far out as it can, or comes back down. */
  tap(one: Rider) {
    if (one.state === 'air' || one.state === 'held') return;
    if (one.seat === null) this.jump(one, this.free(LONG, one), 0.42);
    else this.jump(one, null, 0.4);
  }

  // ---- the hand
  hold(what: Grab['what'], at: [number, number]) {
    this.drop();
    const middle = what === 'mo' ? this.mo.chin : what === 'log' ? this.grip : what.head;
    const p = this.view.reach(...at, middle);
    this.grab = { what, at, off: [middle[0] - p[0], middle[1] - p[1]] };
    if (what === 'mo') {
      this.high = this.head.y;
      this.limp = false;
    } else if (what !== 'log') {
      what.state = 'held';
      what.seat = null;
      what.load.v = 0;
      this.stirred = true;
      this.weigh();
    }
  }
  drop() {
    const { grab, lever } = this;
    this.grab = null;
    if (!grab) return;
    const { what } = grab;
    // Whatever lies on the wood stays there.
    if (what === 'mo') this.limp = this.head.on;
    else if (what !== 'log') {
      const { load, at } = what;
      const s = lever.under(at[0]);
      load.y = at[1];
      load.v = clamp(load.v, -3, 4);
      const over = s > notch(CHIN + 1.5) && s < LONG + 0.2 && at[1] > lever.on(s)[1] - 0.25;
      if (over) load.y = Math.max(load.y, lever.on(s)[1] + 0.02);
      what.goal = this.below(what);
      this.launch(what, over ? this.free(s, what) : null);
    } else this.stirred = true;
  }
  /** Arrow keys: the same hand, without a pointer. */
  nod(by: number) {
    const { head } = this;
    if (this.limp) this.high = head.y;
    this.limp = false;
    this.nodding = 0.25;
    this.high = clamp(this.high + by, -0.4, this.above + 0.5);
  }
  shove(by: number) {
    const k = clamp(Math.round(stepsTo(this.goal_)) + by, LEAST, MOST);
    this.goal_ = notch(k);
    this.stirred = true;
  }
  private goal_ = notch(START);
  private nodding = 0;

  /** How high Mo's chin rests when nobody asks for anything: just above the plank's end while the other one is down. */
  private get above() {
    const { lever } = this;
    return lever.on(notch(CHIN), 0.09, lever.tilt(true))[1];
  }

  private reach(seconds: number) {
    const { grab, view, head, log, lever } = this;
    let slide = 0;
    if (grab) {
      const { what, at, off } = grab;
      if (what === 'mo') {
        const [x, y] = view.reach(...at, this.mo.chin);
        this.high = clamp(y + off[1], -0.5, this.above + 0.6);
        slide = clamp((x + off[0] - this.turned - lever.on(notch(CHIN))[0]) * 0.5, -0.12, 0.2);
      } else if (what === 'log') {
        const [x] = view.reach(...at, this.grip);
        this.goal_ = clamp(x + off[0] - lever.left, notch(LEAST - 0.3), notch(MOST + 0.3));
      } else {
        // Hangs from the hand by its ears, above the plank or in front of it.
        const p = view.reach(...at, [0.6, 0.6, 0.06]);
        const { size, load, angle } = what;
        const k = 1 - Math.exp(-seconds * 17);
        const long = 0.86 * size;
        const goal: V3 = [
          p[0] + long * Math.sin(angle),
          Math.max(0.03, p[1] - long * Math.cos(angle)),
          p[2],
        ];
        const next = between(what.at, goal, k);
        load.v = mix(load.v, (next[1] - what.at[1]) / Math.max(seconds, 1e-3), 0.3);
        const swing = clamp((next[0] - what.at[0]) / Math.max(seconds, 1e-3), -4, 4);
        what.tip(clamp(-0.13 * swing, -0.6, 0.6), seconds * 0.4);
        what.carry(next);
      }
    } else if (this.nodding > 0) {
      this.nodding -= seconds;
      if (this.nodding <= 0) this.limp = head.on;
    } else if (!this.limp) {
      const by = this.above - this.high;
      this.high += clamp(by, -1.5 * seconds, 1.5 * seconds);
    }
    head.s = mix(head.s, notch(CHIN) + slide, 1 - Math.exp(-seconds * 6));
    // Let go of, the log rolls on to the nearest notch.
    if (grab?.what !== 'log')
      this.goal_ = notch(clamp(Math.round(stepsTo(this.goal_)), LEAST, MOST));
    log.step(this.goal_, seconds);
    this.put();
  }
  /** The see-saw is where it should be, and its log has rolled there. */
  private put() {
    const { lever, log } = this;
    const was = lever.x;
    lever.left = LEFT + this.away;
    lever.x = lever.left + log.at;
    this.rolled -= (lever.x - was) / ROUND;
  }

  // ---- in the air and on the wood
  private fly(seconds: number) {
    const { lever } = this;
    for (const one of this.riders) {
      const { state, load, at, seat } = one;
      if (state === 'plank') load.s += (notch(seat!) - load.s) * Math.min(1, seconds * 7);
      if (state !== 'air') continue;
      if (seat !== null) one.goal = [...lever.on(notch(seat)), this.across(one)];
      const [x, y, z] = one.goal;
      const left = (load.v + Math.sqrt(Math.max(0, load.v ** 2 + 2 * FALL * (load.y - y)))) / FALL;
      const k = Math.min(1, seconds / Math.max(left, seconds));
      one.carry([mix(at[0], x, k), at[1], mix(at[2], z, k)]);
      load.s = lever.under(one.x);
      // Whoever comes from below passes in front of the plank first.
      const above = load.over || load.y > lever.on(load.s)[1];
      load.over = seat !== null && load.s > 0 && load.s < LONG && above;
    }
  }
  /** Neighbours stand a little apart. */
  private across({ seat, size }: Rider) {
    return size === 1 ? 0 : seat! % 2 ? 0.07 : -0.07;
  }
  private come(seconds: number) {
    const { lever } = this;
    for (const one of this.riders) {
      const { load, seat } = one;
      if (one.state === 'air') {
        if (load.on) {
          one.state = 'plank';
          this.stirred = true;
        } else if (load.v < 0 && load.y <= (seat === null ? one.goal[1] : 0)) {
          one.bump(-load.v);
          one.carry([one.x, seat === null ? one.goal[1] : 0, one.at[2]]);
          one.state = 'ground';
          one.seat = null;
          this.stirred = true;
          this.weigh();
        }
      }
      if (one.state === 'ground') one.tip(0, seconds);
      if (one.state !== 'air' && one.state !== 'plank') continue;
      if (load.hit > 0.25) one.bump(load.hit);
      load.hit = 0;
      const [x, y] = lever.on(load.s);
      const plank = one.state === 'plank';
      one.carry([
        plank ? x : one.x,
        plank ? Math.max(y, load.y) : load.y,
        plank ? mix(one.at[2], this.across(one), Math.min(1, seconds * 8)) : one.at[2],
      ]);
      one.tip(seat === null ? 0 : lever.angle * (load.on ? 1 : 0.4), seconds);
    }
  }

  protected override perform(seconds: number, idle: boolean) {
    const part = this.at > 2.5 ? 3 : 2;
    if (part !== this.part) this.enter(part, idle);
    const { lever, bori } = this;
    // Nothing happens before somebody is there to see it.
    if (this.clock || this.at > 1.85) this.clock += seconds;
    // The old log creeps closer, push by push, with everybody behind it.
    const push = Math.min(5, this.clock / PUSH);
    const creeps = this.cover > 0 && !this.seen;
    this.cover = creeps ? FAR * (1 - (Math.floor(push) + ease(0, 0.75, push % 1)) / 5) : 0;
    this.places();
    if (this.seen) this.found += seconds;
    // Somebody has given the plank and its log a push too.
    const k = clamp(this.clock / 1.5, 0, 1);
    if (this.away > 0) this.away = part === 3 ? 0 : AWAY * (1 - k) ** 3;
    if (part === 2 && bori.state === 'ground' && lever.on(0)[0] < bori.x + 0.15)
      this.jump(bori, LAST, 0.75);
    if (part === 3 && !this.limp && this.clock > 0.55 && !this.grab) {
      // Mo lays its head down, and from now on the head is only heavy.
      this.high -= 2.6 * seconds;
      this.limp = this.head.on && this.clock > 0.8;
    }
    this.reach(seconds);
    this.fly(seconds);
    lever.step(seconds);
    this.come(seconds);
    this.giant(seconds);
    this.rabbit(seconds, idle);
    this.kids.forEach((kid, i) => this.small(kid, i, seconds, idle));
    this.notice(seconds);
    this.follow(seconds, idle);
    this.comb(part === 3 || this.seen ? 1 : 0.35);
    this.tread();
  }

  // ---- everybody's part in it
  private giant(seconds: number) {
    const { mo, head, lever, bori, part } = this;
    const [x, y] = lever.on(head.s);
    const wood = ease(0.14, 0, head.y - y);
    // It does not go to meet the plank. The plank comes to it.
    const over: V3 = [x - this.away, Math.max(head.y, y), 0];
    const chin = between(this.from, over, ease(0, 0.8, this.clock));
    if (this.away < 0.1) chin[1] = Math.max(chin[1], y);
    const lifted = part === 3 ? ease(0.12, 0.4, y - THIN) : 0;
    if (head.hit > 0.7) this.brace = Math.max(this.brace, clamp(head.hit * 0.4, 0, 1));
    head.hit = 0;
    this.brace *= Math.exp(-seconds * 1.6);
    // Now and then it looks at somebody Bori cannot see.
    const { aboard, clock } = this;
    const friend = part === 2 ? bori : (aboard[aboard.length - 1] ?? this.kids[2]);
    const knows = part === 2 && !this.seen && !this.grab && clock > 1 && (clock - 1) % 7 < 1.8;
    const look = this.comes ?? (knows ? this.kids[2].head : friend.face);
    const [u, v, w] = unit(sub(look, mo.eyes));
    const flat = Math.hypot(u, w);
    const pitch = Math.atan2(v, flat);
    const near = clamp(pitch, lever.angle - 0.06, lever.angle + 0.3);
    const up = mix(clamp(pitch, -0.55, 0.6), near, wood);
    const way: V3 = [(u / flat) * Math.cos(up), Math.sin(up), (w / flat) * Math.cos(up)];
    mo.amazed = Math.max(lifted, this.brace);
    const { level, rock } = this.since;
    mo.lay(
      seconds,
      {
        fear: 0,
        joy: glad(part === 3 ? this.swung - 1.2 : Math.max(level.t, rock.t)),
        eager: 0.55 + 0.45 * mo.amazed,
        audience: this.toward(mo.head),
      },
      chin,
      way,
    );
  }
  private rabbit(seconds: number, idle: boolean) {
    const { bori, mo, lever, part, clock, found } = this;
    const { load, state } = bori;
    const speed = Math.abs(load.v);
    const riding = state === 'plank' || state === 'air';
    const high = riding && bori.at[1] > 0.2;
    const loose = riding && !load.on;
    const { up, level, rock } = this.since;
    const calm = up.t;
    const wobble = high ? clamp(Math.abs(lever.turning) * 1.5 + speed * 0.5, 0, 1) : 0;
    const held = state === 'held';
    let arms = held || (loose && speed > 0.6) ? 1 : 0;
    bori.facing = null;
    let look: V3 = mo.eyes;
    let [paw, wave]: (V3 | null)[] = [null, null];
    let [joy, eager, fear] = [0, 0.5, 0];
    if (held) [look, joy, eager] = [this.visitor, 0.7, 1];
    else if (this.comes && state === 'ground') [look, fear, eager] = [this.comes, 0.3, 1];
    else if (part === 2) {
      fear = clamp((speed - 0.5) * 0.45, 0, 0.8) + (loose ? 0.2 : 0);
      // She turns to them, and does so again now and then. The audience still sees her face.
      if (this.seen && high && (found < 3.4 || (calm > 1 && clock % 6.5 < 1.8))) {
        look = add(this.kids[2].head, [0, 0.5, 2.4]);
        bori.facing = add(bori.at, [1, 0, 0.6]);
        [joy, eager] = [glad(found - 0.4), 1];
        const t = found < 3.4 ? found - 0.7 : (clock % 6.5) - 0.4;
        const swing = idle ? 0 : 0.22 * Math.sin(this.time * 12);
        if (t > 0 && t < 1.7) wave = add(bori.at, [0.46 + swing, 0.92 - 0.6 * swing, 0]);
      } else if (level.t > 0.25) {
        [joy, eager] = [1, 0.8];
        paw = add(bori.at, [-0.47, 0.72, 0.2]);
      } else if (high && !this.seen && calm > 0.2) {
        // She has never been up here.
        const way = mix(-1.6, 1.6, ease(0.5, 1.7, calm));
        look = add(bori.head, [way, 0.2, 1.6]);
        bori.facing = add(bori.at, [way, 0, 1.3]);
        eager = 0.9;
      } else joy = glad(Math.max(rock.t, this.seen ? calm - 0.4 : 0));
    } else if (state === 'ground') {
      const there = this.home(bori);
      const busy = this.grab?.what;
      const [last] = this.aboard;
      if (busy instanceof Rider) look = busy.head;
      else if (last) look = between(last.head, mo.head, 0.5);
      if (there) bori.facing = add(mo.head, [0.6, 0, this.won ? 3.4 : 1.6]);
      [joy, eager] = [glad(this.swung - 0.8), 0.75];
      if (this.won) {
        [joy, arms] = [1, 1];
        if (!idle && clock % 1.7 < 0.05) bori.leap(undefined, undefined, 0.14);
      }
    }
    bori.up += (arms - bori.up) * Math.min(1, seconds * 12);
    bori.spread += (wobble - bori.spread) * Math.min(1, seconds * 7);
    const mood = this.mood(bori, look, { fear: clamp(fear, 0, 0.9), joy, eager });
    bori.act(seconds, mood, paw, wave);
  }
  private small(kid: Rider, i: number, seconds: number, idle: boolean) {
    const { bori, mo, lever, part, grab, seen, won } = this;
    const { load, state } = kid;
    const [fast, loose] = [Math.abs(load.v), !load.on];
    const beat = (every: number, shift: number) => (this.time + i * shift) % every;
    let look: V3 = mo.head;
    let [joy, eager, fear, hide] = [0, 0.6, 0, 0];
    let [up, spread] = [0, 0];
    kid.facing = null;
    if (state === 'held') {
      [up, joy, eager] = [1, 0.7, 1];
      look = this.visitor;
    } else if (state !== 'ground') {
      // Once the plank has come to rest, one after the other jumps for joy.
      const cheer = won && !this.stirred && !idle ? beat(1.7, 0.34) : 9;
      up = (loose && fast > 0.6) || cheer < 0.6 ? 1 : 0;
      spread = clamp(Math.abs(lever.turning) * 1.4 + fast * 0.4, 0, 1);
      joy = loose || won ? 1 : glad(this.swung - 0.3 * i);
      if (this.swung && beat(6, 1.7) < 1.6) look = this.visitor;
      fear = won ? 0 : clamp(-load.v * 0.3 - 0.2, 0, 0.4);
      if (cheer < seconds && load.on) load.v = 1.8;
    } else if (part === 2 && !seen) {
      if (this.cover > 0) {
        kid.carry(kid.spot);
        if (this.clock % PUSH < 0.05) kid.leap(undefined, undefined, 0.13);
      } else this.home(kid);
      const peep = beat(9, 2.3) < 1.1;
      look = bori.face;
      kid.facing = [1.5, 0, 2.4];
      [hide, eager, fear] = peep ? [0.45, 1, 0.2] : [1, 0.3, 0.35];
    } else {
      // Found: up on the log, one after the other.
      const there = this.found > 0.35 + 0.13 * i && this.home(kid);
      const next = this.kids.find((one) => one.state === 'ground') === kid;
      if (part === 2) {
        look = bori.face;
        kid.facing = add(bori.at, [0.6, 0, 1.6]);
        joy = there ? glad(1 + beat(5, 1.3)) : 0;
        eager = 1;
        // Every other one, so that nobody waves in front of a neighbour.
        up = there && beat(4.4, 1.1) < 2.2 ? 1 : 0;
        if (there && !idle && beat(2.1, 0.4) < 0.05) kid.leap(undefined, undefined, 0.12);
      } else {
        kid.facing = there ? add(mo.head, [1.4, 0, 2.6]) : null;
        if (grab?.what instanceof Rider) look = grab.what.head;
        if (won) {
          [joy, up] = [1, 1];
          if (there && !idle && beat(1.3, 0.31) < 0.05) kid.leap(undefined, undefined, 0.18);
        } else if (next && there) {
          // Pick me.
          const t = beat(2.4, 0);
          if (t < 1.3) look = this.visitor;
          if (!idle && t < 1.1) up = 1;
          if (!idle && t < 0.05) kid.leap(undefined, undefined, 0.2);
        }
      }
    }
    kid.up += (up - kid.up) * Math.min(1, seconds * 11);
    kid.spread += (spread - kid.spread) * Math.min(1, seconds * 8);
    kid.act(seconds, this.mood(kid, look, { joy, eager, fear }), null, null, hide);
  }

  // ---- what there is to see
  /** From up there Bori looks over the old log, if nothing is in the way of her eyes. */
  private get sight() {
    const [, y, z] = add(this.bori.face, [0, 0.04, 0]);
    const { z: log, high } = HIDEOUT;
    return this.kids.some(({ ear, head }) => {
      const top = Math.max(ear[1], head[1] + 0.1);
      return mix(y, top, (z - log) / (z - head[2])) > high;
    });
  }
  private notice(seconds: number) {
    const { since, lever, bori, mo, head, part, grab } = this;
    const [near, far] = this.down;
    const { load } = bori;
    const slow = Math.abs(lever.turning) < 0.3;
    const lifted = part === 3 && !near && this.aboard.length > 0;
    this.swung = lifted ? this.swung + seconds : 0;
    this.cheers = !lifted ? 0 : far ? 0.6 : this.cheers - seconds;
    if (part === 2) {
      if (!this.seen && this.clock > 0.9 && this.clock - seconds <= 0.9) this.onnews('sent');
      const settled = bori.state === 'plank';
      const same = Math.abs(bori.face[1] + 0.04 - mo.eyes[1]) < SAME;
      const rolls = grab?.what === 'log' || Math.abs(this.log.speed) > 0.05;
      const heavy = head.on && (this.limp || head.lift!(head.y, head.v) < 0.1 * FALL);
      if (since.level.after(seconds, settled && head.on && same && slow, 0.5)) this.onnews('level');
      if (since.up.after(seconds, settled && near && slow && load.on && !rolls, 0.6))
        this.onnews('up');
      if (since.light.after(seconds, settled && far && heavy && !rolls, 1)) this.onnews('light');
      // Swinging from one end to the other counts too, lying on one of them does not.
      const free = settled && !near && !far && !rolls && this.limp && !grab;
      this.swing = clamp(this.swing + seconds * (free ? 1 : -1.5), 0, 9);
      if (since.rock.after(seconds, this.swing > 2.2, 0)) this.onnews('rock');
      if (since.flew.after(seconds, settled && load.y - lever.on(load.s)[1] > 0.2, 0.01))
        this.onnews('flew');
      if (!this.seen && since.seen.after(seconds, since.up.t > 1.8 && this.sight, 0.2)) {
        this.seen = true;
        this.onnews('seen');
      }
    } else {
      since.level.t = since.up.t = since.rock.t = this.swing = 0;
      const quiet = this.riders.every(({ state }) => state === 'ground' || state === 'plank');
      const still = quiet && grab?.what !== 'log' && this.clock > 1.4;
      if (since.weighed.after(seconds, this.stirred && still && (slow || this.swung > 2.4), 0.55)) {
        this.stirred = false;
        this.onnews('weighed');
      }
    }
  }
  /** How it went for Mo: still down, up as far as it goes, or somewhere in between. */
  get verdict(): 'stays' | 'floats' | 'rises' {
    const [near, far] = this.down;
    return near ? 'stays' : far ? 'rises' : 'floats';
  }
  private tread() {
    const { lever } = this;
    [0, LONG].forEach((s, i) => {
      if (lever.thud[i] > 0.35) this.press(lever.on(s)[0], 0, 0.3, 240);
      lever.thud[i] = 0;
    });
    if (this.away < 3) this.press(lever.x, 0, 0.24, 225);
    for (const { state, at, size } of this.riders)
      if (state === 'ground' && !at[1]) this.press(at[0], at[2], 0.16 * size, 225);
  }

  override step(seconds: number, idle: boolean) {
    super.step(seconds, idle);
    if (this.on) return;
    // Back in 05 the clearing is empty again.
    if (this.gone) return void (this.others.length = 0);
    const go = idle ? AWAY : 9 * seconds;
    this.away = Math.min(AWAY, this.away + go);
    this.cover = Math.min(FAR, this.cover + go);
    this.put();
    this.kids.forEach((kid, i) => {
      kid.carry(between(kid.at, this.nest(i), idle ? 1 : 1 - Math.exp(-9 * seconds)));
      kid.act(seconds, this.mood(kid, this.mo.head), null, null, 1);
    });
  }

  /** The little ones get so many of their hairs. Behind the old log nobody can count them. */
  private comb(share: number) {
    const { brush, dressed, hairs } = this;
    if (brush) for (const { actor } of dressed) brush['bodies'][actor.body].hairs = share * hairs;
  }
  /** The clearing is as empty as in 05. */
  private get gone() {
    return this.away === AWAY && this.cover === FAR && !this.on;
  }

  // ---- the camera
  /** It goes up with Bori, and turns to whoever she has found. Then it stays as far there as Mo can still be seen. */
  private follow(seconds: number, idle: boolean) {
    const { low, part, found, seen, view } = this;
    // Whoever rolls the log needs a picture that keeps still.
    if (!low || this.grab?.what === 'log') return;
    const soft = idle ? 1 : 1 - Math.exp(-3.2 * seconds);
    const up = part === 2 ? clamp(this.bori.at[1] / 0.9, 0, 1.2) : 0;
    this.rise += (up - this.rise) * soft;
    // How far it has turned when this place is there in the picture.
    const until = (place: V3, there: number) =>
      this.turned + (view.place(place)[0] - there * this.broad) / low.scale;
    const all = part === 2 && seen ? until(this.kids[2].head, 0.8) : 0;
    const turn = found < 3.6 ? all : Math.min(all, until(this.mo.nose, 0.27));
    this.turned += (Math.max(0, turn) - this.turned) * soft;
  }
  private low: Shot | null = null;
  private raised: Shot | null = null;
  private rise = 0;
  private turned = 0;
  override frame(shots: [Shot, Shot], width: number, height: number, dpr: number) {
    this.tall = height > width;
    this.broad = width;
    if (this.shots[2] !== this.raised) this.low = this.shots[2];
    const { low, rise, turned } = this;
    if (low)
      this.shots[2] = this.raised = {
        ...low,
        point: add(low.point, [turned, 0, 0]),
        from: add(low.from, [0, 0.34 * rise, 0]),
        scale: low.scale * (1 - 0.07 * rise),
      };
    super.frame(shots, width, height, dpr);
  }

  /** A warm light between them while nobody has to look up. */
  protected override lights() {
    const bright = this.on ? 0.5 * ease(0.25, 0.9, this.since.level.t) : 0;
    return bright ? [...this.bori.reach, 0.09, 1, 0.78, 0.36, bright] : [];
  }
  protected override things(): Item[] {
    return this.gone ? [] : (this.wood?.items(this.lever, this.rolled, this.cover) ?? []);
  }
}
/** The upper side of the plank when it lies on the ground. */
const THIN = 0.1;
