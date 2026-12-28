// The little ones hide from the giant. So Bori builds somebody of their own size, and somebody pulls its legs until it
// walks there. Later everybody gets a walker.
import type { Mood } from '../stage/acts';
import { Spring, add, along, between, clamp, dot, ease, long, mix, sub, turn, unit, type V3 } from '../stage/math'; // prettier-ignore
import type { Painter } from '../stage/paint';
import { COBALT, MOSS, PERSIMMON, linear, type Item } from '../stage/wood';
import type { Cast } from '../meeting/perform';
import { After } from '../after/film';
import { COATS, Dressed, little } from '../after/little';
import { Shop, U, pose, within } from '../after/shop';
import { Walker } from '../after/walker';
import { Body, HAIR_OF_MO, stock } from './body';
import { IDLE, Keeper, RATE } from './keeper';
import { Forecast, LONG, MM, Machine, SHORT, footOf, lean, legsOf, swing, type Build, type Thing } from './machine'; // prettier-ignore
import { AWAY, LOG, Shy } from './shy';

const angleOf = ([x, , z]: V3) => Math.atan2(-z, x);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const flat = (p: V3): V3 => [p[0], 0, p[2]];

/** Where Bori builds. */
const BENCH: V3 = [0.12, 0, 0.02];
/** Every little one has a part of the clearing for its walker. */
const PLAYGROUNDS: V3[] = [
  [2.45, 0, 0.55],
  [2.35, 0, -0.6],
  [1.55, 0, -0.95],
];
const WIDE = 0.4;
/** Where a little one stands while Bori builds something for it, and where the others wait. */
const QUEUE: V3[] = [
  [1.04, 0, -0.42],
  [1.5, 0, -0.72],
  [1.95, 0, -0.86],
];
/** How fast a little one turns its walker around, in radians per second. */
const TURN = 1.7;
/** The first walker. One of its legs is too short, so it only wobbles on the spot. */
const MINE = { build: 'pony', longs: [64, 118, 118, 118], stain: linear('#ffb52e') } as const;
/** What the others look like before anybody has pulled at them. */
const KITS: { build: Build; longs: number[]; stain: V3 }[] = [
  { build: 'beetle', longs: [112, 90, 104, 104, 90, 112], stain: MOSS },
  { build: 'dachs', longs: [74, 74, 92, 92], stain: PERSIMMON },
  { build: 'pony', longs: [150, 150, 142, 142], stain: COBALT },
  { build: 'beetle', longs: [80, 80, 110, 110, 140, 140], stain: linear('#ffb52e') },
  { build: 'dachs', longs: [120, 96, 120, 96], stain: MOSS },
];

/** What somebody would say about a walk. */
export interface Walk {
  pace: 'quick' | 'easy' | 'slow';
  way: 'straight' | 'left' | 'right' | 'round';
  /** It falls over, or it does not get anywhere. */
  fell: boolean;
  stays: boolean;
}
export type Event =
  | { what: 'let'; walk: Walk }
  | { what: 'fell' | 'lost' | 'seen' | 'ducked' | 'mo' | 'ready' }
  | { what: 'came'; seconds: number };

interface Kid {
  who: Walker;
  shy: Shy;
  /** Its hair, for the head of its walker. */
  hair: V3;
  /** Looks after its own walker, once it has one. */
  keeper: Keeper | null;
  /** On its way to the giant, and the seconds it has been there. */
  goes: boolean;
  there: number;
  /** Seconds since it got its walker, and how fast that gets anywhere. Whoever is stuck is turned around for a moment. */
  since: number;
  pace: number;
  turns: number;
}

export class SendFilm extends After {
  onevent: (event: Event) => void = () => {};
  readonly forecast = new Forecast(RATE, 4.4);
  /** The walker and the leg in somebody's hand. */
  taken: { machine: Machine; leg: number } | null = null;
  /** Somebody holds the walker still. */
  stopped = false;
  private readonly shop: Shop;
  private readonly first: Body;
  private bodies: Body[];
  private readonly keeper: Keeper;
  private readonly kids: Kid[];
  /** The little ones that are not afraid any more, in the order in which they came. */
  private friends: Kid[] = [];
  private final = false;
  private kit = 0;
  private last = 0;
  /** Seconds since the log lies in its place, since a walker was let go, and since somebody holds it still. */
  private since = 0;
  private gone = 0;
  private still_ = 0;
  private seen = false;
  private readonly bow = new Spring(0, 1.9);
  /** The little ones bring their log along, and roll it away once nobody has to hide any more. */
  private readonly rolled = new Spring(1, 1.9);
  private readonly log: Thing = { at: [LOG.x + AWAY, LOG.r, LOG.z], r: LOG.r, log: LOG.half };
  private aside = 3;

  constructor(brush: Painter, cast: Cast) {
    super(brush, cast);
    this.shop = new Shop(brush).log('log', LOG.r / U, (2 * LOG.half) / U, 5);
    stock(this.shop);
    const machine = new Machine(legsOf(MINE.build, [...MINE.longs]), [0.8, 0.7, 0.3]);
    this.first = new Body(this.shop, machine, MINE.build, { stain: MINE.stain, hair: HAIR_OF_MO });
    this.bodies = [this.first];
    this.keeper = new Keeper(this.bori, machine, {
      spot: BENCH,
      faces: [0.72, 0, 1.2],
      arms: [0.5, 0.66, 0.3],
      yaw: -0.5,
      sent: 0,
    });
    this.keeper.onlet = () => {
      [this.gone, this.seen] = [0, false];
      if (this.final) this.give();
    };
    this.kids = (
      [
        ['snow', [2.74, 0, 0.5], 0.52, { pace: 0.62, patience: 1.3, slow: 1.5 }],
        ['cocoa', [3.04, 0, 0.1], 0.56, { pace: 0.52, patience: 2, slow: 1.7 }],
        ['dove', [3.3, 0, -0.28], 0.46, { pace: 0.44, patience: 2.8, slow: 1.9 }],
      ] as const
    ).map(([coat, home, size, body]) => {
      const who = new Walker(home[0] + AWAY, home[2], size);
      // Fewer hairs on a phone, like everybody else.
      const hairs = Math.round(0.18 * cast.bori.hair.count);
      this.others.push(new Dressed(who, brush, little(cast.bori, COATS[coat], hairs)));
      const shy = new Shy(who, [...home], { ...body }, this.log);
      const hair = linear(COATS[coat][1]);
      return { who, shy, hair, keeper: null, goes: false, there: 0, since: 0, pace: 1, turns: 0 };
    });
  }

  get machine() {
    return this.keeper.machine;
  }
  private get body() {
    return this.bodies.find(({ machine }) => machine === this.machine)!;
  }
  /** Whether its legs can be changed now, and whether it is on its way. */
  get ready() {
    return this.keeper.doing === 'hold' && this.body.here >= 1;
  }
  get away() {
    return this.keeper.doing === 'watch';
  }

  // ---- what a hand can do
  /** All walkers somebody can take by a leg now. The one that Bori holds comes first. */
  get within(): Machine[] {
    const own = this.final ? this.kids.flatMap(({ keeper }) => (keeper?.doing === 'watch' ? [keeper.machine] : [])) : []; // prettier-ignore
    return this.ready ? [this.machine, ...own] : own;
  }
  /** Takes the leg whose foot is closest to a place in the picture. */
  take_(machine: Machine, x: number, y: number) {
    const off = machine.legs.map((_, i) => {
      const [a, b] = this.view.place(machine.foot(i));
      return Math.hypot(a - x, b - y);
    });
    this.taken = { machine, leg: off.indexOf(Math.min(...off)) };
  }
  /** Pulls it to a place in the picture: as far as the point where the line of sight comes closest to the leg. */
  pull(x: number, y: number) {
    if (!this.taken) return;
    const { machine, leg: i } = this.taken;
    const leg = machine.legs[i];
    const { view } = this;
    const { x: u, y: v, u: du, v: dv } = swing(leg, machine.angle);
    const from = machine.place(lean(leg, u, v));
    const way = unit(sub(machine.place(lean(leg, u + du, v + dv)), from));
    const to = view.reach(x, y, machine.foot(i));
    const sight = unit(sub(to, view.eye));
    const d = sub(to, from);
    const b = dot(way, sight);
    leg.goal = clamp(
      (dot(way, d) - b * dot(sight, d)) / Math.max(0.2, 1 - b * b) / MM,
      SHORT,
      LONG,
    );
  }
  /** Without a pointer: a leg of the walker that Bori holds, by so many millimetres. */
  stretch(i: number, by: number) {
    const leg = this.machine.legs[i];
    this.taken = { machine: this.machine, leg: i };
    leg.goal = clamp(leg.goal + by, SHORT, LONG);
  }
  let_() {
    if (!this.ready) return;
    this.taken = null;
    this.onevent({ what: 'let', walk: this.walk });
    this.keeper.enter('lower');
  }
  /** Bori brings it back. */
  fetch() {
    this.stopped = false;
    if (this.away) this.keeper.enter('fetch');
  }
  stop_(still: boolean) {
    this.stopped = still && this.away;
    this.still_ = 0;
  }
  /** What the lights on the grass say about its walk. */
  private get walk(): Walk {
    const { path } = this.forecast;
    const [first, end] = [path[0], path[path.length - 1]];
    let [way, turned] = [0, 0];
    for (let i = 1; i < path.length; i++) {
      way += long(sub(path[i].at, path[i - 1].at));
      turned += wrap(angleOf(path[i].ahead) - angleOf(path[i - 1].ahead));
    }
    const pace = way / Math.max(0.1, path.length * 0.1);
    return {
      pace: pace > 0.5 ? 'quick' : pace > 0.29 ? 'easy' : 'slow',
      way:
        Math.abs(turned) > 1.9 || long(sub(end.at, first.at)) < 0.4 * way
          ? 'round'
          : Math.abs(turned) < 0.3
            ? 'straight'
            : turned > 0
              ? 'left'
              : 'right',
      fell: end.down,
      stays: path.every(({ at }) => long(sub(at, first.at)) < 0.4),
    };
  }

  // ---- the story
  protected override begin_() {
    this.rewind();
  }
  /** Everything is the way it was before the little ones have seen the walker. */
  private rewind() {
    this.since = 0;
    this.friends = [];
    for (const kid of this.kids) {
      [kid.keeper, kid.goes, kid.there] = [null, false, 0];
      kid.shy.forget();
    }
    if (!this.bodies.includes(this.first)) this.bodies.push(this.first);
    for (const body of this.bodies) body.wanted = body === this.first;
    this.keeper.machine = this.first.machine;
    this.keeper.enter('back');
  }
  /** From one of the two scenes to the other one. */
  private change(final: boolean) {
    this.final = final;
    this.stopped = false;
    this.taken = null;
    if (!final) return this.rewind();
    // Somebody has mended the short leg by now.
    const legs = this.first.machine.legs;
    if (legs.every(({ goal }, i) => goal === MINE.longs[i])) legs[0].goal = MINE.longs[1];
    this.friends = [...this.kids];
    for (const { shy } of this.kids) shy.friend = true;
    this.gone = 0;
    // This one has shown its walk already, so its owner may bring it to its place at once.
    if (this.away) this.give(this.forecast.seconds);
    else this.keeper.enter('lower');
  }
  /** Who gets the next one: somebody without a walker, or whoever has had one for the longest time. */
  private get next() {
    const { kids, bodies } = this;
    const age = ({ keeper }: Kid) => bodies.findIndex(({ machine }) => machine === keeper?.machine);
    return kids.reduce((a, b) => (age(b) < age(a) ? b : a));
  }
  /** The walker on the ground belongs to a little one now. */
  private give(since = 0) {
    const { next: kid, machine } = this;
    // Whoever has one already puts it back into the bag.
    for (const body of this.bodies) if (body.machine === kid.keeper?.machine) body.wanted = false;
    [kid.since, kid.pace, kid.turns] = [since, 1, 0];
    const spot = PLAYGROUNDS[this.kids.indexOf(kid)];
    const faces = add(spot, [0.4, 0, 0.6]);
    kid.keeper = new Keeper(kid.who, machine, {
      spot,
      faces,
      arms: [0, 0, 0.5],
      yaw: Math.atan2(0.4, 0.6) - Math.PI / 2,
      sent: null,
    });
    kid.keeper.enter('watch');
    kid.who.leap(undefined, undefined, 0.16);
  }
  /** The next one comes out of the bag. */
  private unpack() {
    const { build, longs, stain } = KITS[this.kit++ % KITS.length];
    const { at, turn: q } = this.keeper.held;
    const machine = new Machine(legsOf(build, longs), at, q);
    this.bodies.push(new Body(this.shop, machine, build, { stain, hair: this.next.hair }));
    this.keeper.machine = machine;
    this.keeper.enter('hold');
  }

  override step(seconds: number, idle: boolean) {
    const { rolled, kids, log } = this;
    const free = kids.every(({ who }) => who.at[0] < log.at[0] - 0.3);
    const lies = this.on && !(this.at > 2.5 && (free || rolled.at > 0.5));
    log.at[0] = LOG.x + AWAY * rolled.step(lies ? 0 : 1, seconds);
    super.step(seconds, idle);
    this.last = seconds;
    if (this.on) return;
    // Nobody else is there while Bori and Mo meet.
    for (const { who, shy } of kids) {
      shy.stand();
      shy.go(shy.den, 0.14);
      who.facing = null;
      who.step(seconds, this.mood(who, [9, 0.5, 0]), null, false, 0);
    }
    for (const body of this.bodies) body.grow(seconds, false);
  }
  protected override perform(seconds: number, idle: boolean) {
    const final = this.at > 2.5;
    if (final !== this.final) this.change(final);
    const { keeper, kids, machine } = this;
    if (this.rolled.at < 0.04) this.since += seconds;
    this.aside -= seconds;
    if (this.aside < -1.2) this.aside = 3 + 3 * Math.random();

    const was = this.ready;
    keeper.step(seconds);
    if (keeper.doing === 'hold') {
      machine.wants = this.taken?.machine === machine || idle ? 0 : IDLE;
      this.forecast.think(machine.legs, keeper.landing, 0.5, final ? [] : [this.log]);
    } else if (this.away) {
      this.gone += seconds;
      if (!final) this.follow(seconds);
      else if (this.gone > 1) this.unpack();
    }
    if (final) for (const kid of kids) this.tend(kid, seconds);
    this.roll(seconds);
    if (this.ready && !was) this.onevent({ what: 'ready' });

    for (const { shy } of kids) shy.stand();
    if (final) for (const kid of kids) this.play_(kid, seconds);
    else this.meet(seconds, idle);
    this.stepBori(seconds, idle);
    this.stepMo(seconds, idle);
  }

  private roll(seconds: number) {
    const { bori, mo, kids, bodies, final } = this;
    const still: Thing[] = [
      ...(final ? [] : [this.log]),
      { at: add(bori.at, [0, 0.3, 0]), r: 0.2 },
      { at: mo.nose, r: 0.16 },
      ...kids.map(({ who }): Thing => ({ at: add(who.at, [0, 0.16, 0]), r: 0.12 })),
    ];
    const walking = bodies.filter(({ machine }) => !machine.held);
    for (const body of bodies) {
      const { machine } = body;
      // Bori takes one out of the bag once she stands where she builds.
      const waits = machine === this.machine && this.keeper.doing === 'back' && !body.here;
      body.grow(seconds, body.wanted && !waits);
      const others = walking.filter((other) => other !== body);
      machine.step(seconds, machine.held ? [] : [...still, ...others.map(({ machine: { at } }) => ({ at, r: 0.16 }))]); // prettier-ignore
      if (machine.held) continue;
      machine.legs.forEach((_, i) => {
        const [x, y, z] = machine.foot(i);
        if (y < 0.03) this.press(x, z, 0.075, 150);
      });
    }
    this.bodies = bodies.filter(({ here, wanted }) => wanted || here > 0);
  }

  // ---- the first scene: one walker, and three who hide
  private follow(seconds: number) {
    const { machine, bori } = this;
    const done = this.kids.every(({ there }) => there > 0);
    machine.wants = this.stopped || done ? 0 : RATE;
    this.still_ = this.stopped ? this.still_ + seconds : 0;
    const [x, , z] = machine.at;
    const fell = machine.down > 1.1;
    if (fell || x < -0.5 || x > 3.7 || z > 1.3 || z < -1.3) {
      if (!this.friends.length) this.onevent({ what: fell ? 'fell' : 'lost' });
      return this.fetch();
    }
    // Bori stays behind it, and does not move while somebody makes up its mind.
    const busy = this.kids.some(({ shy }) => shy.nerve.courage > 0.05 && !shy.friend);
    const to: V3 = [clamp(x - 0.72, -0.1, 1.3), 0, clamp(z - 0.42, -0.6, 0.4)];
    if (!busy && long(sub(to, bori.at)) > 0.26) bori.walk(to[0], to[2], 0.1);
    bori.facing = machine.at;
  }
  /** Close enough for the little ones to see it. */
  get near() {
    return this.away && !this.friends.length && this.kids.some(({ shy }) => shy.gap < 1);
  }
  private meet(seconds: number, idle: boolean) {
    const { kids, friends, machine, mo } = this;
    if (this.near && !this.seen) {
      this.seen = true;
      this.onevent({ what: 'seen' });
    }
    const dared = kids.some(({ shy }) => shy.friend || shy.met > 0.3);
    for (const kid of kids) {
      const { who, shy } = kid;
      if (shy.friend) {
        this.join(kid, seconds);
        continue;
      }
      const before = shy.nerve.state;
      // The first thing they see of the giant is its head, on its way down to them.
      if (this.since > 1.1 && this.since - seconds <= 1.1) shy.scare();
      shy.step(seconds, machine, dared ? 0.72 : 1, this.crowd(kid));
      const { state } = shy.nerve;
      if (state !== before && state === 'startled' && this.near) this.onevent({ what: 'ducked' });
      if (state !== before && state === 'coming') this.onevent({ what: 'came', seconds: this.still_ }); // prettier-ignore
      if (shy.friend) friends.push(kid);
      const look = shy.nerve.state === 'startled' || this.since < 2.4 ? mo.head : shy.look;
      who.step(seconds, this.mood(who, look, shy.mood), shy.paw, false, shy.hide);
    }
    // Now the giant tries it once more, and this time somebody knows it already.
    const asks = friends.some(({ who }) => who.at[0] < LOG.x) && !kids.some(({ shy }) => shy.met > 0 && !shy.friend); // prettier-ignore
    this.bow.step(asks ? 1 : 0, idle ? 1 : seconds);
    let free = this.bow.at > 0.86;
    for (const kid of friends) {
      if (free && !kid.goes) {
        kid.goes = true;
        if (kid === friends[0]) this.onevent({ what: 'mo' });
      }
      free = kid.there > 0.7;
    }
    // Whoever still hides sees that nothing happens to the others.
    const shyest = kids.find(({ shy }) => !shy.friend);
    if (free && shyest) {
      shyest.shy.friend = true;
      friends.push(shyest);
    }
  }
  /** A friend goes wherever the walker goes, and then to the giant. */
  private join(kid: Kid, seconds: number) {
    const { bori, machine, mo, friends } = this;
    const { who, shy } = kid;
    const order = friends.indexOf(kid);
    let paw: V3 | null = null;
    if (kid.goes) {
      const { nose } = mo;
      const a = [0.05, -0.8, 0.85][order];
      const to: V3 = [nose[0] + 0.32 * Math.cos(a), 0, nose[2] - 0.12 + 0.36 * Math.sin(a)];
      if (shy.go(to, 0.1, [bori.at])) paw = add(nose, [0.03, -0.05, 0.03]);
      kid.there = paw ? kid.there + seconds : 0;
      who.facing = nose;
    } else {
      const to = machine.held
        ? ([1.1 + 0.34 * order, 0, 0.62 - 0.1 * order] as V3)
        : add(flat(along(machine.at, machine.ahead, 0.1 - 0.3 * order)), [0, 0, order % 2 ? -0.46 : 0.46]); // prettier-ignore
      if (long(sub(to, who.at)) > 0.16) shy.go(to, 0.1, [bori.at]);
      who.facing = machine.at;
    }
    const mood = { eager: 0.9, joy: paw ? 1 : 0.5 };
    who.step(seconds, this.mood(who, kid.goes ? mo.head : machine.at, mood), paw, false, 0);
  }

  // ---- the second scene: one for everybody
  /** Follows its own walker, turns it around, and helps it up. */
  private tend(kid: Kid, seconds: number) {
    const { keeper, who } = kid;
    if (!keeper) return;
    if (keeper.doing === 'hold' && keeper.t > 0.5) keeper.enter('lower');
    keeper.step(seconds);
    if (keeper.doing !== 'watch') return;
    const { machine } = keeper;
    const taken = this.taken?.machine === machine;
    machine.wants = taken ? 0 : RATE;
    if (machine.down > 0.9) return keeper.enter('fetch');
    kid.since += seconds;
    kid.pace += (dot(machine.speed, machine.ahead) - kid.pace) * Math.min(1, seconds * 1.2);
    if (taken) kid.pace = 1;
    kid.turns = kid.pace < 0.08 ? 1.1 : kid.turns - seconds;
    if (kid.turns > 1) kid.pace = 1;
    // First it goes wherever its legs take it. Then its owner brings it to a place where nobody is in the way.
    const way = sub(keeper.way.spot, flat(machine.at));
    const off = wrap(angleOf(way) - angleOf(machine.ahead));
    const guided = kid.since > this.forecast.seconds && long(way) > WIDE;
    machine.steer = guided ? clamp(2 * off, -TURN, TURN) : kid.turns > 0 ? TURN : 0;
    const behind = flat(along(machine.at, machine.ahead, -0.56));
    if (long(sub(behind, who.at)) > 0.2) kid.shy.go(behind, 0.09, this.crowd(kid));
    who.facing = machine.at;
    if (machine.steer) keeper.paw = machine.place([-70, 8, 0]);
  }
  /** Where everybody else stands. */
  private crowd(kid: Kid) {
    return [this.bori.at, ...this.kids.filter((other) => other !== kid).map(({ who }) => who.at)];
  }
  private play_(kid: Kid, seconds: number) {
    const { bori, kids, machine, taken } = this;
    const { who, shy, keeper } = kid;
    const place = kids.filter((other) => !other.keeper).indexOf(kid);
    if (!keeper) {
      shy.go(QUEUE[place], 0.1, [bori.at]);
      who.facing = machine.at;
    }
    const mine = keeper?.machine ?? machine;
    const pulled = taken?.machine === mine;
    const look = pulled ? mine.foot(taken.leg) : mine.at;
    const joy = keeper ? 0.9 : pulled && !place ? 0.8 : 0.2;
    const glances = this.aside < 0 && kid === kids[1];
    const mood = this.mood(who, glances ? this.visitor : look, { eager: 1, joy });
    who.near = keeper?.near ?? null;
    who.step(seconds, mood, keeper?.paw ?? null, false, 0);
  }

  private stepBori(seconds: number, idle: boolean) {
    const { bori, keeper, machine, taken } = this;
    const { doing } = keeper;
    const watches = doing === 'watch';
    const tilt = machine.held ? 0 : clamp((1 - machine.up[1]) * 1.6, 0, 1);
    const met = !this.final && this.friends.length > 0;
    const pulled = taken?.machine === machine;
    const hands = pulled ? machine.foot(taken.leg) : machine.place([30, -30, 0]);
    const asks = doing === 'hold' && !pulled && this.aside < 0 && !idle;
    const mood: Partial<Mood> = {
      eager: watches ? 0.95 : 0.6,
      fear: watches ? 0.8 * tilt : 0,
      joy: met && watches && tilt < 0.4 ? 0.9 : 0,
    };
    bori.near = keeper.near;
    const look = asks ? this.visitor : doing === 'hold' ? hands : machine.at;
    bori.step(seconds, this.mood(bori, look, mood), keeper.paw, false, 0);
  }
  private stepMo(seconds: number, idle: boolean) {
    const { mo, machine, final, since } = this;
    const bow = final ? 0 : this.bow.at;
    const guest = this.friends.find(({ goes }) => goes);
    // It leans over to say hello, sees them duck, and makes itself small.
    const leans = final ? 0 : ease(0.1, 1, since) - ease(1.5, 2.4, since);
    const rest: V3 = final ? [-0.05, -0.2, 0.1] : [-0.16 + 0.36 * leans, -0.12 - 0.1 * leans, 0.1 * leans]; // prettier-ignore
    const look: V3 = since < 1.8 && !final ? [this.log.at[0], 0.3, 0] : guest && bow > 0.5 ? guest.who.face : this.aside < -0.4 && !idle ? this.visitor : machine.at; // prettier-ignore
    const touched = this.friends.some(({ there }) => there > 0);
    mo.step(
      seconds,
      this.mood(mo, look, { eager: 0.6 + 0.3 * bow, joy: touched ? 1 : final ? 0.7 : 0 }),
      between(add(mo.home, rest), [0.12, 0.44, 0.46], ease(0, 1, bow)),
      mix(3.2, 2.4, bow),
    );
  }

  // ---- the picture
  /** The loop of every foot while it hangs in the air, and lights on the grass where it would go. */
  protected override lights() {
    const { machine, forecast, taken } = this;
    if (!this.on) return [];
    const out: number[] = [];
    const light = (p: V3, size: number, warm: V3, bright: number) => out.push(...p, size, ...warm, bright); // prettier-ignore
    const loop = (whose: Machine, i: number, size: number, bright: number) => {
      for (let k = 0; k < 26; k++) {
        const a = (k / 26) * Math.PI * 2;
        const behind = ((((whose.angle - a) / (Math.PI * 2)) % 1) + 1) % 1;
        light(whose.place(footOf(whose.legs[i], a)), size, [1, 0.86, 0.5], bright * (1 - 0.75 * behind)); // prettier-ignore
      }
    };
    if (this.ready) {
      machine.legs.forEach((_, i) => loop(machine, i, 0.017, 0.34));
      forecast.path.forEach(({ at: [x, , z], down }, i) => {
        if (i % 2) return;
        const bright = (1 - 0.6 * (i / 44)) * (0.75 + 0.25 * Math.sin(this.time * 5 - i * 0.5));
        if (down) light([x, 0.1, z], 0.11, [1, 0.4, 0.2], 1.4 * bright);
        else light([x, 0.1, z], 0.07, [1, 0.8, 0.36], bright);
      });
    }
    if (taken) loop(taken.machine, taken.leg, 0.026, 0.9);
    return out;
  }
  protected override props() {
    // The first two scenes look the way they always did.
    return !this.on && this.rolled.at > 0.97 ? {} : super.props();
  }
  protected override things(): Item[] {
    const [x, y, z] = this.log.at;
    const lying = turn([1, 0, 0], Math.PI / 2);
    const log = pose([x, y - 0.02, z], turn([0, 0, 1], (LOG.x - x) / LOG.r));
    return [
      ...this.shop.putLog('log', within(log, [0, 0, -LOG.half], lying)),
      ...this.bodies.flatMap((body) => body.items(this.last)),
    ];
  }
}
