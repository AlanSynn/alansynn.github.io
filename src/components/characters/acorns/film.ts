// After the hello: a hollow log that plays. Whatever is written on it with acorns happens, to the tongues, to Mo, to Bori
// and later to three little ones.
import { After } from '../after/film';
import { COATS, Dressed, little } from '../after/little';
import { Shop, pose, type Pose } from '../after/shop';
import type { Cast } from '../meeting/perform';
import { HOME, NOSE } from '../stage/film';
import {
  add,
  along,
  between,
  clamp,
  cross,
  dot,
  ease,
  mix,
  mul,
  sub,
  swing,
  then,
  turn,
  unit,
  type V3,
} from '../stage/math';
import type { Painter } from '../stage/paint';
import type { Item } from '../stage/wood';
import { Dancer, Giant, type Move } from './dancers';
import { Drum, LONG, STANDS, STEP, WOOD } from './drum';
import {
  AXIS,
  FIVE,
  FRONT,
  Log,
  MIDDLE,
  STANDS_AT,
  STUMP,
  TRUNK,
  TWO,
  around,
  crank,
  hub,
  nut,
  ring,
} from './log';
import { ROWS, STEPS, filled, flipped, type Hole } from './tune';

/** Who stands where, as the style sheet says it for each of the two scenes. */
export interface Places {
  nose: V3;
  bori: V3;
  heap: V3;
}
/** Which move belongs to a row while only Bori and Mo are there, and later, when the little ones have the middle rows. */
const EARLY: Move[] = ['hop', 'hop', 'ears', 'paw', 'hop'],
  LATER: Move[] = ['hop', 'hop', 'spin', 'paws', 'hop'];
/** How long before its note each of them has to begin. */
const AHEAD = [0.57, 0.07, 0.07, 0.07, 0.08];
/** Faster than this, no paw can stay on the crank. */
const FAST = 9;
const FLIGHT = 0.3;

interface Flight {
  from: V3;
  /** Where it goes, or nowhere but back to the heap. */
  hole: Hole | null;
  t: number;
}

export class AcornFilm extends After {
  declare readonly bori: Dancer;
  declare readonly mo: Giant;
  readonly drum = new Drum();
  readonly kids: Dancer[] = [];
  places: Places[] = [];
  private here: Places = { nose: NOSE, bori: [HOME, 0, 0], heap: [0, 0, 0] };
  /** A tongue has just been plucked. */
  onpluck: (hole: Hole, ago: number) => void = () => {};
  /** An acorn has hit wood. */
  ontok: () => void = () => {};
  /** The hole under the pointer. */
  over: Hole | null = null;
  /** The hole that somebody has just filled. Whoever it is for has a look at it. */
  private news: { hole: Hole; t: number } | null = null;
  private readonly log: Log | null = null;
  private readonly cued: (number | null)[] = [null, null, null, null, null];
  private readonly shine = [0, 0, 0, 0, 0];
  private readonly flights: Flight[] = [];
  /** The acorn that starts it all, on its way down and then to the others. */
  private first: { at: V3; v: V3; hit: boolean; t: number } | null = null;
  private began = false;
  private was: V3 = NOSE;
  /** How much of the music the little ones have heard. */
  private heard = 0;
  private looks = 3;
  /** How much of the instrument is there. Nothing of it can be seen in the two shots of 05. */
  built = 0;
  private mown = 0;
  /** How far each of the little ones has climbed onto the trunk. */
  private readonly climbed = [0, 0, 0];

  constructor(brush: Painter | null, cast: Cast | null) {
    super(brush, cast);
    const [bori, mo] = [new Dancer(HOME), new Giant(NOSE)];
    Object.assign(this, { bori, mo });
    [bori, mo].forEach(({ rig: { now, late } }, i) => Object.assign(this.actors[i], { now, late }));
    (['snow', 'cocoa', 'dove'] as const).forEach((coat, i) => {
      const [x, , z] = this.stage(i, 0.4);
      const kid = new Dancer(x, z, 0.58);
      kid.at[1] = -0.7;
      this.kids.push(kid);
      this.others.push(
        new Dressed(
          kid,
          brush,
          cast && little(cast.bori, COATS[coat], Math.round(0.18 * cast.bori.hair.count)),
        ),
      );
    });
    if (brush) this.log = new Log(new Shop(brush));
  }

  // ---- places
  /** Where a little one stands behind the trunk, or on top of it. */
  private stage(i: number, behind = 0): V3 {
    return add(add(TRUNK.at, mul(AXIS, ring(i + 1) * 2.05)), mul(FRONT, -behind));
  }

  /** The top of the heap. */
  get source() {
    return add(this.here.heap, [0, 0.16, 0]);
  }

  // ---- what a hand does
  /** The hole, or the acorn, that lies under a place in the picture. */
  under(x: number, y: number): Hole | null {
    const { eye } = this.view;
    const ray = unit(sub(this.view.reach(x, y, MIDDLE), eye));
    // Acorns stand out, so they come first.
    let best: Hole | null = null;
    let near = 1e3;
    for (let row = 0; row < ROWS; row++)
      for (let step = 0; step < STEPS; step++) {
        const hole = { row, step };
        if (!filled(this.drum.tune, hole)) continue;
        const to = sub(nut(this.drum, hole), eye);
        const d = dot(to, ray);
        const off = Math.sqrt(Math.max(0, dot(to, to) - d * d));
        if (off < 0.085 && d < near - 0.02) [best, near] = [hole, d];
      }
    const wood = this.surface(x, y);
    if (!wood) return best;
    if (best && near < wood.far + 0.05) return best;
    const row = Math.round(wood.along / (ring(1) - ring(0)) + (ROWS - 1) / 2);
    if (row < 0 || row >= ROWS) return null;
    const step = Math.round((wood.angle + this.drum.turn) / STEP);
    return { row, step: ((step % STEPS) + STEPS) % STEPS };
  }
  /** Where a place in the picture meets the log: how far along, at which angle, and how far away. */
  surface(x: number, y: number, r = WOOD + 0.02) {
    const { eye } = this.view;
    const ray = unit(sub(this.view.reach(x, y, MIDDLE), eye));
    const flat = (v: V3): [number, number] => [dot(v, FRONT), v[1]];
    const [o, d] = [flat(sub(eye, MIDDLE)), flat(ray)];
    const a = d[0] * d[0] + d[1] * d[1];
    const b = o[0] * d[0] + o[1] * d[1];
    const c = o[0] * o[0] + o[1] * o[1] - r * r;
    const root = b * b - a * c;
    if (root < 0) return null;
    const far = (-b - Math.sqrt(root)) / a;
    const p = sub(along(eye, ray, far), MIDDLE);
    const [front, up] = flat(p);
    return { along: dot(p, AXIS), angle: Math.atan2(up, front), far };
  }
  /** The part of the picture that belongs to the log and its acorns, as seen by the camera. */
  get outline(): V3[] {
    const to = sub(this.view.eye, MIDDLE);
    // Seen from the side, a log is as high as the two lines where it turns away from the camera.
    const [front, up] = [dot(to, FRONT), to[1]];
    const out = WOOD + STANDS;
    const facing = Math.atan2(up, front);
    const edge = Math.acos(out / Math.hypot(front, up));
    const [left, right] = [ring(0) - 0.14, ring(ROWS - 1) + 0.14];
    const line = (far: number, side: number) =>
      [0, 0.5, 1].map((k) => around(facing + edge * mix(-side, side, k), out, far));
    return [...line(left, 1), ...line(right, -1)];
  }
  /** The angle of the log under a hand that holds on to it, also when the hand has left the log. */
  grip(x: number, y: number) {
    const hit = this.surface(x, y);
    if (hit) return hit.angle;
    const p = this.view.reach(x, y, MIDDLE);
    return p[1] > MIDDLE[1] ? 1.85 : -0.95;
  }
  /** An acorn on its way into a hole, from the heap or from wherever a hand has let go of it. */
  put(hole: Hole, from: V3 = this.source) {
    if (this.flights.some(({ hole: h }) => h?.row === hole.row && h.step === hole.step)) return;
    this.flights.push({ from, hole, t: 0 });
    this.news = { hole, t: 0 };
  }
  /** Takes an acorn out. Says where it was. */
  pick(hole: Hole) {
    const { drum } = this;
    const from = nut(drum, hole, 0);
    if (filled(drum.tune, hole)) drum.change(flipped(drum.tune, hole));
    return from;
  }
  /** Back to the others. */
  drop(from: V3) {
    this.flights.push({ from, hole: null, t: 0 });
  }

  // ---- what happens
  /** The page says where Mo's nose is in 05. While the story goes on, that is only where it comes back to. */
  override settle(nose: V3) {
    const { home } = this.mo;
    super.settle(nose);
    this.was = nose;
    if (this.on) this.mo.home = home;
  }
  protected override begin_() {
    this.was = this.mo.home;
  }
  protected override end_() {
    this.mo.home = this.was;
    this.bori.near = this.bori.goes = null;
    this.bori.at[1] = 0;
    this.drum.pull = this.drum.held = null;
    this.drum.pace = this.heard = 0;
    this.climbed.fill(0);
  }
  /** How far the story has come: 0 while only two of them play, 1 when everybody dances. */
  private get later() {
    return ease(2.35, 2.85, this.at);
  }
  override step(seconds: number, idle: boolean) {
    const goal = clamp((this.at - 1.42) / 0.52, 0, 1);
    this.built = idle ? goal : this.built + clamp(goal - this.built, -1.5 * seconds, 1.5 * seconds);
    super.step(seconds, idle);
  }
  protected override perform(seconds: number, idle: boolean) {
    const { drum, later, here } = this;
    const [one, two] = this.places;
    for (const key of ['nose', 'bori', 'heap'] as const)
      here[key] = between(one[key], two[key], later);
    this.mo.home = between(this.was, here.nose, ease(1.5, 1.95, this.at));
    if (!idle && !this.began && this.built === 1) {
      this.began = true;
      this.first = { at: add(around(0, 0, ring(1)), [0, 2.1, 0]), v: [0, 0, 0], hit: false, t: 0 };
    }
    this.fall(seconds);
    this.fly(seconds, idle);
    if (this.news && (this.news.t += seconds) > 1.1) this.news = null;

    for (const { row, step, ago } of drum.step(seconds)) {
      this.onpluck({ row, step }, ago);
      this.shine[row] = 1;
      this.heard = Math.min(2, this.heard + 0.12);
      if (this.cued[row] !== step) this.cue(row);
      this.cued[row] = null;
    }
    drum.tongues.forEach((_, row) => {
      this.shine[row] *= Math.exp(-seconds / 0.16);
      // Everybody can see the next acorn coming.
      const next = drum.next(row);
      if (next && next.wait < AHEAD[row] && this.cued[row] === null) {
        this.cued[row] = next.step;
        this.cue(row);
      } else if (!next || next.wait > 0.6) this.cued[row] = null;
    });
    this.heard *= Math.exp(-seconds / 14);
    this.looks -= seconds;
    if (this.looks < -1.3) this.looks = 3 + 3 * Math.random();

    this.giant(seconds);
    this.rabbit(seconds, here.bori, idle);
    this.little(seconds, idle);
  }
  /** Somebody's turn. */
  private cue(row: number) {
    const later = this.at > 2.6;
    if (row === 0) this.mo.nod();
    else if (row === 4) this.bori.dance('hop');
    else if (later) this.kids[row - 1].dance(LATER[row]);
    else if (row === 1) this.mo.flap();
    else this.bori.dance(EARLY[row]);
  }
  /** What somebody who listens to these rows looks at: the next acorn that comes to one of them. */
  private watch(rows: number[]): V3 {
    const { drum, news } = this;
    if (news && rows.includes(news.hole.row)) return nut(drum, news.hole);
    let best: { hole: Hole; wait: number } | null = null;
    for (const row of rows) {
      const next = drum.next(row);
      if (next && next.wait < (best?.wait ?? 1.4))
        best = { hole: { row, step: next.step }, wait: next.wait };
    }
    if (best) return nut(drum, best.hole);
    const { at, way } = STANDS_AT[rows[0]];
    return along(at, way, LONG[rows[0]] * 0.8);
  }

  private giant(seconds: number) {
    const { mo, drum, first } = this;
    const look = first ? first.at : this.watch([0]);
    const moving = Math.min(1, Math.abs(drum.speed));
    mo.perform(seconds, this.mood(mo, look, { eager: 0.45 + 0.4 * moving }));
  }
  private rabbit(seconds: number, [x, , z]: V3, idle: boolean) {
    const { bori, drum, first, later } = this;
    const there = bori.walk(x, z, 0.11, 0.42);
    const { speed } = drum;
    const lost = Math.abs(speed) > FAST;
    const handle = crank(drum.turn);
    const far = Math.hypot(bori.at[0] - x, bori.at[2] - z);
    bori.at[1] = STUMP * (1 - ease(0.1, 0.4, far));
    const near = far < 0.3;
    const paw = lost ? bori.before(-0.24, 0.8, 0.2) : near ? crank(drum.turn, 0.24) : null;
    bori.goes = near && !lost ? sub(handle, hub()) : null;
    bori.facing = there || near ? null : [x, 0, z];
    const mine = later > 0.5 ? [4] : [4, 3, 2];
    const look = first
      ? first.at
      : this.looks < 0 && !idle
        ? this.visitor
        : lost
          ? add(handle, [0, 0.2, 0])
          : this.watch(mine);
    bori.perform(seconds, this.mood(bori, look, { eager: 0.7, fear: lost ? 0.5 : 0 }), paw);
  }
  private little(seconds: number, idle: boolean) {
    const { kids, later, drum } = this;
    kids.forEach((kid, i) => {
      // One after the other they climb onto the trunk. Before that, only the music brings them closer.
      const was = this.climbed[i];
      const goal = ease(0.2 + i * 0.16, 0.6 + i * 0.16, later);
      const up = (this.climbed[i] = idle
        ? goal
        : was + clamp(goal - was, -1.8 * seconds, 1.8 * seconds));
      const peek = ease(0.25, 1, this.heard - 0.12 * i);
      const low = mix(-0.66 + 0.4 * peek, 0, ease(0, 0.4, up));
      kid.at[1] = low + (2 * TRUNK.r - 0.03) * ease(0.1, 0.8, up) + 0.5 * up * (1 - up);
      const [x, , z] = this.stage(i, 0.42 * (1 - ease(0.3, 1, up)));
      if (up !== was) kid.put(x, z);
      kid.facing = [x + 0.2, 0, z + 2];
      const look =
        later > 0.5
          ? this.watch([i + 1])
          : drum.speed
            ? nut(drum, { row: i + 1, step: 0 })
            : this.mo.head;
      const calm = Math.abs(drum.speed) < 0.05;
      kid.perform(
        seconds,
        this.mood(kid, calm && later > 0.5 && this.looks < 0 ? this.visitor : look, { eager: 0.8 }),
        null,
      );
    });
  }

  // ---- acorns in the air
  private fall(seconds: number) {
    const { first } = this;
    if (!first) return;
    first.t += seconds;
    if (first.t < 0.35) return;
    first.v[1] -= 17 * seconds;
    first.at = along(first.at, first.v, seconds);
    const top = MIDDLE[1] + WOOD + 0.07;
    if (!first.hit && first.at[1] < top) {
      // Tok.
      first.hit = true;
      first.at[1] = top;
      const to = sub(this.source, first.at);
      const high = 3.1;
      const lasts = (high + Math.sqrt(high * high + 2 * 17 * -to[1])) / 17;
      first.v = [to[0] / lasts, high, to[2] / lasts];
      this.ontok();
      this.mo.flap();
      this.bori.dance('ears');
    } else if (first.hit && first.at[1] < this.source[1]) this.first = null;
  }
  private fly(seconds: number, idle: boolean) {
    const { flights, drum } = this;
    for (const flight of flights) flight.t += idle ? 1 : seconds / FLIGHT;
    for (let i = flights.length - 1; i >= 0; i--) {
      const { t, hole } = flights[i];
      if (t < 1) continue;
      flights.splice(i, 1);
      if (hole && !filled(drum.tune, hole)) drum.change(flipped(drum.tune, hole));
      if (hole) this.ontok();
    }
  }
  /** An acorn that a hand carries. */
  carried: V3 | null = null;
  private *loose(): Generator<Pose> {
    const { first, flights, drum, carried } = this;
    if (first)
      yield pose(first.at, turn(unit([0.6, 0.2, 0.7]), first.t * 9 * (first.hit ? 1 : 0.4)));
    if (carried) yield pose(carried, swing([0, 1, 0], unit([0.2, 0.6, 0.8])));
    for (const { from, hole, t } of flights) {
      const goal = hole ? nut(drum, hole, 0) : this.source;
      const at = add(between(from, goal, ease(-0.3, 1, t)), [0, 1.3 * t * (1 - t), 0]);
      const out: V3 = hole ? unit(sub(goal, around(0, 0, ring(hole.row)))) : [0, 1, 0];
      yield pose(at, then(turn(AXIS, (1 - t) * 5), swing([0, 1, 0], out)));
    }
  }

  // ---- the picture
  protected override lights() {
    if (!this.on) return [];
    const { drum, over, shine } = this;
    const out: number[] = [];
    shine.forEach((k, row) => {
      if (k < 0.03) return;
      const { at, way } = STANDS_AT[row];
      const tip = along(at, way, LONG[row] - 0.03);
      out.push(...along(tip, cross(AXIS, way), 0.03), 0.17, 1, 0.78, 0.4, 0.75 * k);
    });
    if (over) out.push(...nut(drum, over, 0.03 + STANDS * 0.3), 0.12, 1, 0.86, 0.55, 0.7);
    return out;
  }
  protected override things(): Item[] {
    const { log, drum, later, built } = this;
    if (!log || !built) return [];
    const coats = TWO.map((coat, row) => between(coat, FIVE[row], later));
    return [
      ...log.items(drum, coats, this.here.heap, this.here.bori, built),
      ...[...this.loose()].flatMap((at) => log.acorn(at)),
    ];
  }
  /** Nobody has to draw little ones who cannot be seen. */
  protected override props() {
    const seen = this.on && (this.heard > 0.1 || this.climbed.some((up) => up));
    return { ...super.props(), ...(seen ? {} : { actors: this.actors }) };
  }
  protected override dress() {
    super.dress();
    const { built, here, bori, time } = this;
    if (built < 0.9 || time < this.mown) return;
    this.mown = time + 0.3;
    // Nothing grows where so many feet and logs have been.
    for (const { at } of STANDS_AT) this.press(at[0], at[2], 0.16, 190);
    this.press(here.heap[0], here.heap[2], 0.26, 220);
    this.press(bori.at[0], bori.at[2], 0.3, 200);
    for (const far of [-0.6, 0, 0.6]) {
      const [x, , z] = add(MIDDLE, mul(AXIS, far));
      this.press(x, z, 0.4, 150);
      const [u, , w] = add(TRUNK.at, mul(AXIS, far * 1.3));
      this.press(u, w, 0.36, 190);
    }
  }
}
