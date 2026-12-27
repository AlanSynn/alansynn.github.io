// The clearing with a sheet of paper in it. What is drawn there gets a coat, comes off the paper and takes Bori's place in
// front of Mo. Bori has seen all of this before, and watches.
import { Bori, type Mood } from '../stage/acts';
import { Film } from '../stage/film';
import {
  Spring,
  add,
  along,
  between,
  clamp,
  dot,
  ease,
  long,
  mix,
  mul,
  sub,
  unit,
  type V3,
} from '../stage/math';
import type { Actor, Painter, Picture } from '../stage/paint';
import type { Creature } from '../stage/sculpt';
import { plain, read as moment, type Hello, type Moment } from '../stage/take';
import { linear } from '../stage/wood';
import type { Cast } from '../meeting/perform';
import { Guest } from './guest';
import { dyed, type Made } from './plush';
import { CRAYONS, Crayons, Sheet } from './sheet';
import { read, type Figure } from './shape';
import { rabbit } from './ready';

/** How much of the paper Bori would take. Everybody else is measured by it. */
export const BORI = read(rabbit)!.area;
const COAT = {
  lift: 0.85,
  weight: 0.12,
  wave: 0.05,
  hold: 0.24,
  lock: 0.055,
  width: 0.0088,
  depth: 0.026,
  rows: 4,
};
const NOWHERE: V3 = [0, -9, 0];

/** What becomes of a line: it is drawn, coloured, sewn, gets up, is here, and can go back. */
export type Phase = 'paper' | 'colour' | 'swell' | 'leap' | 'here' | 'back';

export class YoursFilm extends Film {
  readonly sheet: Sheet;
  readonly crayons: Crayons;
  readonly friend: Bori;
  guest: Guest | null = null;
  phase: Phase = 'paper';
  /** Skips everything that only looks nice. */
  quick = false;
  onphase: (phase: Phase) => void = () => {};
  /** Where the paper stands while somebody draws and while they meet, and the same for Bori. */
  places = { sheet: [1.75, 2.3], friend: [3.35, 2.75], size: 0.8, noses: [HOME_NOSE, HOME_NOSE] };
  /** What everybody looks at while somebody draws. */
  seen: V3 | null = null;
  private readonly own: Actor;
  private readonly theirs: Actor;
  private readonly camera = new Spring(0, 4.6, 1);
  private readonly slide = new Spring(1.75, 4.4, 1);
  private ready: { made: Made; figure: Figure } | null = null;
  private coat: Creature | null = null;
  private last: { grip: Guest['grip']; hello: Hello } | null = null;
  private since = 0;
  private stroked: V3 | null = null;
  private wave = 0;
  private look = 3;

  constructor(
    readonly brush: Painter,
    cast: Cast,
  ) {
    super(brush, cast);
    this.sheet = new Sheet(brush);
    this.crayons = new Crayons(brush);
    this.friend = this.bori;
    this.own = this.actors[0];
    this.theirs = {
      ...this.own,
      body: -1,
      size: 0,
      touches: new Float32Array(16),
      balls: new Float32Array(24),
      glows: new Float32Array(18),
    };
  }

  /** Puts everybody where the picture has room for them. */
  arrange() {
    const { places, friend } = this;
    const k = this.cut > 0.5 ? 1 : 0;
    friend.size = friend.grown = places.size;
    friend.x = places.friend[k];
    this.slide.at = this.sheet.x = places.sheet[k];
    this.settle(places.noses[k]);
  }
  /** The camera has its own idea of how far away it has to be. */
  protected override get farther() {
    return 1;
  }

  // ---- from the line to somebody
  private enter(phase: Phase) {
    this.phase = phase;
    this.since = 0;
    this.onphase(phase);
  }
  /** Fills the line with wax. The coat comes later. */
  begin_(figure: Figure) {
    this.drop();
    this.ready = null;
    this.sheet.colour(figure, CRAYONS[this.crayons.chosen].wax);
    this.sheet.coloured = 0;
    this.enter('colour');
  }
  /** Here is its coat. */
  sewn(figure: Figure, made: Made) {
    this.ready = { figure, made };
  }
  private rise() {
    const { figure, made } = this.ready!;
    const big = clamp(Math.sqrt(figure.area / BORI), 0.55, 1.6);
    const guest = new Guest(figure, made, big, CRAYONS[this.crayons.chosen].dye);
    // The colour may have changed since the coat was ordered.
    this.wear(dyed(made.creature, CRAYONS[this.crayons.chosen].dye));
    this.theirs.now = guest.rig.now;
    this.theirs.late = guest.rig.late;
    this.guest = guest;
    this.ready = null;
    guest.settle(this.places.noses[1], 1.06);
    guest.x = guest.home;
    this.last = null;
    this.enter('swell');
  }
  private wear(creature: Creature) {
    this.coat = creature;
    this.theirs.body = this.brush.add(
      creature,
      COAT,
      undefined,
      this.theirs.body < 0 ? undefined : this.theirs.body,
    );
  }
  /** The same coat in the colour of the crayon in hand. */
  dye() {
    if (!this.guest || !this.coat) return;
    this.wear(dyed(this.coat, CRAYONS[this.crayons.chosen].dye));
    this.guest.shiver();
  }
  /** Another coat for the same body. */
  redress(creature: Creature) {
    if (this.guest) this.wear(creature);
  }
  /** Back into the paper. */
  leave() {
    if (!this.guest || this.phase === 'back') return;
    this.stop();
    this.hand = null;
    this.nerve.reset();
    Object.assign(this, { bori: this.friend });
    this.actors[0] = this.own;
    this.target = { t: 0, s: 0, h: 0 };
    this.walk(this.places.friend[0], 0.2);
    this.settle(this.places.noses[0]);
    this.enter('back');
    if (this.quick) this.drop();
  }
  /** Nobody there any more. */
  drop() {
    if (!this.guest) return;
    if (this.bori !== this.friend) this.leave();
    this.guest = null;
    if (this.phase === 'back') this.enter('paper');
  }

  private grow_(seconds: number) {
    const { guest, sheet } = this;
    this.since += seconds;
    const t = this.quick ? 9 : this.since;
    const { phase } = this;
    if (phase === 'colour') {
      sheet.coloured = Math.min(1, t / 0.62);
      if (sheet.coloured >= 1 && this.ready) this.rise();
    } else if (guest && phase === 'swell') {
      // Air and hair, and then it opens its eyes.
      const k = clamp(t / 0.42, 0, 1);
      guest.full = mix(0.02, 1, k) + 0.34 * Math.sin(k * Math.PI) * k;
      guest.fur = mix(0.3, 1, ease(0, 0.5, t));
      guest.awake =
        clamp((t - 0.34) / 0.16, 0, 1) *
        (1 + 0.35 * Math.max(0, Math.sin(clamp((t - 0.34) / 0.3, 0, 1) * Math.PI)));
      if (t > 0.66) {
        sheet.coloured = 0;
        sheet.lean.speed += this.quick ? 0 : 1.5;
        this.settle(this.places.noses[1]);
        this.walk(this.places.friend[1], 0.22);
        this.enter('leap');
      }
    } else if (guest && phase === 'leap') {
      guest.awake = guest.fur = guest.full = 1;
      guest.risen = clamp(t / 0.6, 0, 1);
      if (guest.risen >= 1) {
        Object.assign(this, { bori: guest });
        this.actors[0] = this.theirs;
        this.nerve.reset();
        this.target = { t: 0, s: 0, h: 0 };
        this.way.bori[0] = guest.rest;
        this.offer();
        // Without a jump there is nothing to swing back from.
        if (this.quick) for (let i = 0; i < 60; i++) this.act(1 / 30, true, false);
        this.enter('here');
      }
    } else if (guest && phase === 'back') {
      guest.risen = 1 - clamp(t / 0.42, 0, 1);
      const k = 1 - clamp((t - 0.4) / 0.2, 0, 1);
      guest.full = Math.max(0.02, k);
      guest.fur = guest.awake = k;
      if (k <= 0) this.drop();
    }
    if (guest) guest.sheet = { at: sheet.place(this.origin(guest), 0.012), turn: sheet.turn };
    const there = phase === 'leap' || phase === 'here' ? 1 : 0;
    this.cut = this.quick ? there : clamp(this.camera.step(there, seconds), 0, 1);
    this.camera.at = this.cut;
    sheet.x = this.quick
      ? this.places.sheet[there]
      : this.slide.step(this.places.sheet[there], seconds);
    sheet.lean.step(0.05, seconds);
  }
  private origin({ figure }: Guest): [number, number] {
    // Somebody who grows while getting up keeps the middle of the drawing.
    return [figure.from[0], figure.from[1]];
  }

  override step(seconds: number, idle: boolean) {
    this.quick = idle;
    this.grow_(seconds);
    this.crayons.step(seconds);
    this.look -= seconds;
    if (this.look < -1.4) this.look = 3 + 3 * Math.random();
    if (this.phase === 'here') super.step(seconds, idle);
    else {
      this.time += seconds;
      this.watch(seconds, idle);
      this.dress();
    }
    this.friend_(seconds, idle);
  }

  // ---- everybody watches the crayon
  private toward(p: V3): V3 {
    const [x, , z] = sub(this.view.eye, p);
    return unit([x, 0.04, z]);
  }
  private watch(seconds: number, idle: boolean) {
    const { mo, guest } = this;
    this.glow *= Math.exp(-seconds * 6);
    this.push *= Math.exp(-seconds * 3);
    const drawing = this.crayons.exact;
    const audience: V3 = add(mul(this.view.eye, 0.5), [0.2, 0.2, 0]);
    const look = guest
      ? guest.head
      : (this.seen ?? (this.look > 0 || idle ? this.sheet.place([0, 1.1]) : audience));
    const near = this.seen || guest ? unit(sub(look, mo.home)) : ([0, 0, 0] as V3);
    // Whoever draws needs the room more than a nose does.
    const [x, y] = this.seen ? sub(mo.home, this.seen) : [9, 9];
    const away: V3 = [-Math.max(0, 0.66 - Math.hypot(x, y)), 0, 0];
    mo.step(
      seconds,
      {
        look,
        fear: 0,
        joy: 0,
        eager: guest ? 1 : drawing ? 0.8 : 0.45,
        audience: this.toward(mo.head),
      },
      add(add(mo.home, mul(near, 0.09)), away),
      3.6,
    );
    if (guest) {
      const mood: Mood = {
        look: guest.risen > 0.4 ? along(mo.nose, [-0.25, 0.1, 0.1], 1) : audience,
        fear: 0,
        joy: 0,
        eager: 0.6,
        audience: this.toward(guest.head),
      };
      guest.step(seconds, mood, null, false);
    }
  }
  /** Bori makes room. */
  private walk(x: number, high: number) {
    if (this.quick) this.friend.x = x;
    else this.friend.go(x, high);
  }
  /** Bori waves when somebody touches her. */
  greet() {
    this.wave = 1.6;
  }
  private friend_(seconds: number, idle: boolean) {
    const { friend, guest, places } = this;
    this.wave = Math.max(0, this.wave - seconds);
    const here = this.phase === 'here';
    const { state, fear, t } = this.nerve;
    const at = places.friend[here || this.phase === 'leap' ? 1 : 0];
    if (Math.abs(friend.x - at) > 0.03)
      this.walk(idle ? at : clamp(at, friend.x - 0.55, friend.x + 0.55), 0.16);
    const met = here && state === 'meeting';
    const look = here
      ? between(guest!.reach, this.mo.nose, 0.5)
      : guest
        ? guest.head
        : (this.seen ??
          (this.look > 0 || idle
            ? this.sheet.place([0, 1])
            : add(mul(this.view.eye, 0.5), [2, 0, 0])));
    const k = this.wave;
    const paw: V3 | null =
      k > 0 && !idle
        ? [
            friend.x - 0.36 * friend.size,
            (0.92 + 0.12 * Math.sin(k * 15)) * friend.size,
            0.24 * friend.size,
          ]
        : null;
    friend.step(
      seconds,
      {
        look: k > 0 ? this.view.eye : look,
        fear: here && state === 'startled' ? 0.55 * fear : 0,
        joy: met ? ease(0.3, 0.9, t) : k > 0 ? 1 : 0,
        eager: this.crayons.exact || (here && this.hand) ? 0.9 : 0.4,
        audience: this.toward(friend.head),
      },
      paw,
      false,
      here && state === 'startled' ? 0.5 : 0,
    );
  }

  // ---- somebody new performs
  protected override clear(wants: V3): V3 {
    return this.bori === this.friend || !this.guest ? super.clear(wants) : this.guest.within(wants);
  }
  /** Standing still at home says nothing yet. Mo begins to count when the part has left its place. */
  protected override sense(seconds: number, before: Moment, there: boolean) {
    const left = long(sub(this.point(this.target), this.way.bori[0])) > 0.12;
    super.sense(seconds, before, there && (left || this.nerve.state !== 'waiting'));
  }
  protected override act(seconds: number, idle: boolean, there: boolean) {
    const { guest, mo, nerve, wants } = this;
    if (!guest) return;
    const near = clamp(1.1 - this.gap, 0, 1);
    const active = there || this.target.s > 0.08;
    const met = nerve.state === 'meeting';
    const joy = met ? ease(0.15, 0.7, nerve.t) : 0;
    if (!idle)
      this.push += ((met ? 0.75 : 0) - this.push) * Math.min(1, seconds * (met ? 0.9 : 1.6));
    const audience: V3 = add(mul(this.view.eye, 0.5), [0.2, 0.2, 0]);
    const mood: Mood = {
      look: active || idle || this.look > 0 ? add(mo.nose, [-0.25, 0.12, 0.12]) : audience,
      fear: 0.75 * nerve.fear,
      joy,
      eager: active ? 0.75 : 0.3,
      audience: this.toward(guest.head),
    };
    const startled = nerve.state === 'startled';
    const home = guest.home + (startled ? 0.14 : 0);
    const stand = active && !startled ? Math.min(guest.stand(wants), guest.home + 0.5) : home;
    // Whoever is bigger takes bigger steps.
    const step = 0.33 * Math.max(1, guest.size);
    if (Math.abs(stand - guest.x) > (active ? 0.13 : 0.05))
      guest.go(clamp(stand, guest.x - step, guest.x + step), 0.09);
    const tremble = there && !idle ? 0.005 * near * Math.sin(this.time * 51) * (1 - joy) : 0;
    guest.step(
      seconds,
      mood,
      active && !startled ? add(wants, [0, tremble, 0]) : null,
      this.hand !== null,
    );
    this.listen(seconds, guest.reach, near, joy, active, this.toward(mo.head));
  }

  // ---- the hand
  /** From the camera through a place in the picture. */
  ray(x: number, y: number) {
    return unit(sub(this.view.reach(x, y, [0, 0.6, 0]), this.view.eye));
  }
  /** Which part of it is there. */
  under(x: number, y: number, slack = 0.05) {
    return this.guest?.touch(this.view.eye, this.ray(x, y), slack) ?? null;
  }
  /** The part that would greet if somebody took it now. */
  point_({ bone, at }: { bone: number; at: [number, number] }) {
    const { guest } = this;
    if (!guest || this.hand || this.playing) return;
    const other = guest.grip.bone !== bone;
    guest.hold(bone, at);
    this.way.bori[0] = guest.rest;
    this.target = { t: 0, s: 0, h: 0 };
    if (other) this.offer();
  }
  private get far() {
    return long(sub(this.way.bori[1], this.way.bori[0]));
  }
  /** What this part would do by itself: wait where Mo can reach it, for as long as Mo needs. */
  offer() {
    const need = this.listeners.mo.body.patience * this.guest!.size ** 2;
    const { path, stop, wait } = plain(1 - 0.42 / this.far, 0.02, need + 0.35);
    // A longer way takes longer, or it would look like an attack.
    const k = clamp((this.far - 0.42) / 0.64, 1, 2.8);
    this.hello.bori = {
      path: path.map((m) => ({ ...m, t: m.t < stop ? m.t * k : m.t + stop * (k - 1) })),
      stop: stop * k,
      wait,
    };
  }
  /** The last hello once more, with the part that said it. */
  repeat() {
    const { guest, last } = this;
    if (!guest) return;
    if (last) {
      guest.take(last.grip);
      this.way.bori[0] = guest.rest;
      this.hello.bori = last.hello;
    }
    this.play(this.hello.bori);
  }
  protected override keep() {
    super.keep();
    if (this.guest) this.last = { grip: this.guest.grip, hello: this.hello.bori };
  }
  /** Some parts have a long way to go. The light hangs where Mo can reach it. */
  protected override get pause(): Moment {
    if (this.bori === this.friend) return super.pause;
    const { path, stop } = this.hello.bori;
    const { t, s, h } = moment(path, stop);
    return { t, s: 1 - clamp((1 - s) * this.far, 0.28, 0.58) / this.far, h: clamp(h, -0.25, 0.4) };
  }
  override take(x: number, y: number) {
    const { guest } = this;
    if (!guest) return;
    const found = this.under(x, y);
    if (found) {
      this.hand = null;
      this.stop();
      this.point_(found);
    }
    super.take(x, y);
  }
  override get room(): V3[] {
    const { guest } = this;
    if (!guest) return super.room;
    const [left, right, top] = guest.figure.box;
    const [x, y] = this.mo.home;
    const [a, b, c] = [
      Math.min(x + 0.08, guest.x + left),
      guest.x + right + 0.12,
      Math.max(y + 0.3, top + 0.12),
    ];
    return [
      [a, c, 0.1],
      [b, c, 0.1],
      [a, 0, 0.1],
      [b, 0, 0.1],
    ];
  }
  override stroke(x: number, y: number) {
    const ray = this.ray(x, y);
    const { eye } = this.view;
    const { friend, mo, guest } = this;
    let best = 1e3;
    this.stroked = null;
    const all: [V3, number][] = [
      [friend.head, 0.31 * friend.size],
      [friend.belly, 0.24 * friend.size],
      [mo.head, 0.4],
      [mo.throat, 0.32],
      [[-3.1, 0.8, -0.6], 1.62],
      ...(guest?.standing ? guest.balls.map(({ at, r }): [V3, number] => [at, r]) : []),
    ];
    for (const [middle, r] of all) {
      const to = sub(middle, eye);
      const d = dot(to, ray);
      const off = dot(to, to) - d * d;
      if (off > r * r) continue;
      const at = d - Math.sqrt(r * r - off);
      if (at < best) [best, this.stroked] = [at, along(eye, ray, at)];
    }
  }
  override calm() {
    this.stroked = null;
  }

  protected override dress() {
    super.dress();
    const { guest, own, theirs, friend, mo } = this;
    const big = this.actors[1];
    const put = (list: Float32Array, i: number, p: V3, r: number) => list.set([...p, r], i * 4);
    const pet = this.stroked ?? NOWHERE;
    put(big.touches, 1, pet, 0.13);
    put(own.touches, 1, pet, 0.055);
    if (guest) {
      theirs.size = guest.fur;
      theirs.fright = 0.5 * guest.fear;
      [theirs.joy, theirs.open] = [guest.joy / Math.max(0.1, guest.open), guest.open];
      const inward = unit(sub(mo.head, mo.nose));
      put(theirs.touches, 0, along(mo.nose, inward, 0.2), 0.17);
      put(theirs.touches, 1, pet, 0.06);
      guest.eyes.forEach(({ at, r }, i) =>
        put(theirs.touches, 2 + i, at, r * 1.32 * Math.min(1, guest.awake)),
      );
      put(theirs.balls, 0, mo.head, 0.4);
      theirs.glows.set([0.1, 0.11, 0.075], 0);
      put(theirs.balls, 1, [-3.1, 0.8, -0.6], 1.6);
      theirs.glows.set([0.01, 0.03, 0.02], 3);
      if (this.phase === 'here') {
        // What it touches gives way, and its colour falls on Mo.
        const { grip } = guest;
        const r = guest.figure.joints[grip.bone].r;
        put(
          big.touches,
          0,
          along(guest.reach, unit(sub(guest.belly, guest.reach)), 0.6 * Math.min(r, 0.1)),
          Math.min(r, 0.11),
        );
        const glow = mul(linear(CRAYONS[this.crayons.chosen].wax), 0.3);
        const [head, belly] = [guest.figure.joints[guest.figure.face].r, guest.figure.joints[0].r];
        put(big.balls, 0, guest.head, head);
        big.glows.set(glow, 0);
        put(big.balls, 1, guest.belly, belly);
        big.glows.set(mul(glow, 0.85), 3);
        put(own.touches, 0, NOWHERE, 0);
        put(own.balls, 0, guest.belly, belly);
        own.glows.set(mul(glow, 0.5), 0);
        for (const { at, r } of guest.balls)
          if (at[1] < r + 0.08) this.press(at[0], at[2], r * 1.2, 235);
        this.press(friend.x, 0.05, 0.2 * friend.size, 200);
        own.size = friend.size;
        own.fright = 0.5 * friend.fear;
        [own.joy, own.open] = [friend.joy / friend.open, friend.open];
      }
    }
    // Nothing grows where the paper stands, or around the crayons.
    this.press(this.sheet.x, this.sheet.z + 0.05, 1.1, 90);
    for (const [x, , z] of this.crayons.homes) this.press(x, z, 0.1, 130);
  }

  protected override props(): Partial<Picture> {
    const others =
      this.bori === this.friend
        ? this.guest && this.theirs.body >= 0
          ? [this.theirs]
          : []
        : [this.own];
    return {
      actors: [...this.actors, ...others],
      items: [...this.sheet.items, ...this.crayons.items],
    };
  }
  /** How far apart they still are, for tests and captions. */
  get distance() {
    return long(sub(this.mo.nose, this.bori.reach));
  }
}
const HOME_NOSE: V3 = [-0.42, 0.93, 0.05];
