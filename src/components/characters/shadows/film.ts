// The others hear the story. First Bori shows them how big a giant is, with a small piece of wood and a lamp. Then the
// camera goes around the sheet, and whoever is watching plays the next part.
import { After } from '../after/film';
import { COATS, Dressed, little } from '../after/little';
import type { Cast } from '../meeting/perform';
import { NOSE } from '../stage/film';
import { add, along, between, clamp, ease, long, sub, unit, type V3 } from '../stage/math';
import type { Actor, Painter, Picture } from '../stage/paint';
import { Felt, HIDDEN, Kid, MEANT, seats, type Reach } from './audience';
import { Cloth, LAYERS, type Light, type Stick } from './cloth';
import { HAND, RABBIT, distance, distances, faceOf, type Dot, type Figure } from './cut';
import { Line, whoIsIn } from './line';
import { nightly } from './night';
import {
  ALONG,
  FAR,
  FLOOR,
  HIGH,
  LOW,
  TOP,
  TO_LAMP,
  own,
  thrown,
  under,
  world,
  type Own,
} from './place';
import { Giant, LEAST, Puppet, Rehearsal, Wood, type Cutout } from './players';
import { FIRE, Theatre } from './set';

/** What happened, for the page to say. */
export type News = 'ducked' | 'small' | 'big' | 'came' | 'closer' | 'pulled' | 'met' | 'touched';
/** Bori's place during the play, behind the lamp and out of the light. */
const BEHIND = world([0.3, 0, 1.95]);
/** The giant has the last of the outlines. */
const GIANTS = LAYERS - 1;

export class ShadowFilm extends After {
  readonly kids: Kid[];
  readonly wood = new Wood();
  readonly hero: Puppet;
  readonly giant = new Giant();
  /** Everybody who has been cut out. The first one is the rabbit that Bori has made. */
  readonly made: Cutout[] = [];
  /** Tells what happened, and after how many seconds of waiting. */
  onnews: (what: News, waited: number) => void = () => {};

  /** Half the width of the sheet, and where Mo keeps its nose: seen from the lamp, and from the seats. */
  half = 1.08;
  noses: [V3, V3] = [NOSE, NOSE];
  /** On a small picture the same hand crosses more of the clearing. The others feel only this much of its speed. */
  gear = 1;

  /** Whether a hand holds somebody right now, whether one has played yet, and whether it has moved the present figure. */
  has = false;
  played = false;
  moved = false;
  /** While a line is drawn there is nobody else on that side of the sheet, and also before the next one. */
  drawing = false;
  empty = false;

  private readonly theatre: Theatre | null;
  private readonly cloth: Cloth | null;
  private readonly bodies: { bori: number; mo: number } | null;
  private readonly line = new Line();
  private readonly felt = new Felt();
  private readonly rehearsal = new Rehearsal(() => ({ u: 0.32 * this.half, more: 1.35 }));
  /** Where the smallest one can touch the shadow. */
  private touch: Reach | null = null;
  /** Somebody new has just appeared on the sheet. */
  private fresh = 0;
  private lit: Light = {
    half: this.half,
    hangs: 0,
    fire: FIRE,
    bright: 0,
    figures: [],
    sticks: [],
    paws: [],
    ink: 0,
  };

  constructor(brush: Painter | null, cast: Cast | null) {
    super(brush, cast);
    this.theatre = brush && new Theatre(brush);
    this.cloth = brush && new Cloth(brush);
    this.bodies = brush && cast && nightly(brush, cast);
    this.cloth?.keep(GIANTS, this.giant.cut);
    this.hero = new Puppet(this.cut_(RABBIT));
    this.kids = [
      new Kid(0.44, { pace: 0.75, patience: 1.5, slow: 2.3 }),
      new Kid(0.56, { pace: 0.66, patience: 2.3, slow: 2.6 }),
      new Kid(0.5, { pace: 0.6, patience: 3, slow: 2.6 }),
    ];
    [COATS.snow, COATS.cocoa, COATS.dove].forEach((dye, i) =>
      this.others.push(
        new Dressed(this.kids[i], brush, cast && little(cast.bori, dye, i ? 10500 : 9000)),
      ),
    );
  }
  /** Cuts somebody out of a board and tells the sheet about the outline. */
  private cut_(figure: Figure): Cutout {
    const cut = distances(figure);
    // When there is no room left, the oldest one makes way. The rabbit always stays.
    const [old] = this.made.length === GIANTS ? this.made.splice(1, 1) : [];
    const cutout = { figure, cut, layer: old?.layer ?? this.made.length };
    this.cloth?.keep(cutout.layer, cut);
    this.theatre?.cut('puppet ' + cutout.layer, figure);
    this.made.push(cutout);
    return cutout;
  }

  /** Which side of the sheet the camera is on, and how far it has come around it. */
  private get inside() {
    return this.at < 2.5;
  }
  private get around() {
    return ease(2.3, 2.7, this.at);
  }
  /** Where the wood really is. */
  get puppet(): Own {
    return between(this.wood.at, this.hero.at, this.around);
  }

  protected override begin_() {
    // Whoever scrolls here sees the little ones come out from behind Mo. Whoever jumps here finds everybody in their places.
    const jumped = this.at > 1.9;
    const places = jumped ? seats(this.half, this.inside) : HIDDEN;
    this.kids.forEach((kid, i) => kid.appear(world(places[i].at)));
    if (jumped) this.bori.put(this.post[0], this.post[2]);
  }
  protected override end_() {
    this.lit = { ...this.lit, hangs: 0, bright: 0 };
  }
  protected override perform(seconds: number, idle: boolean) {
    this.wood.step(seconds, idle);
    this.act_(seconds, idle);
    // Without anybody on it the sheet is only a sheet.
    this.felt.step(seconds, !this.inside && this.alone ? [0, 0, 0] : this.puppet, this.gear);
    this.watch(seconds, idle);
    this.puppeteer(seconds, idle);
    this.report_();
    this.shine();
  }

  // ---- the hand in front of the lamp
  /** The middle of the wood, for the hand that holds it. */
  get hold(): V3 {
    return world(add(this.puppet, [0, 0.45 * HAND, 0]));
  }
  private off: Own = [0, 0, 0];
  private lamp_(x: number, y: number): Own {
    return own(under(this.view, x, y, world([0, HIGH, 0.6]), ALONG));
  }
  lift(x: number, y: number) {
    this.has = true;
    this.wood.take();
    this.off = sub(this.wood.goal, this.lamp_(x, y));
  }
  carry(x: number, y: number) {
    this.wood.reach(add(this.lamp_(x, y), this.off), faceOf(this.hero.cutout.figure));
  }
  /** The same with arrow keys. */
  shift(up: number, out: number) {
    this.wood.take();
    this.wood.reach(add(this.wood.goal, [0, up, out]), faceOf(this.hero.cutout.figure));
  }
  drop() {
    this.has = false;
    if (this.inside && !this.wood.big) this.onnews('small', 0);
  }

  // ---- the hand on the sheet
  /** A place in the picture as a point of the sheet. */
  sheet(x: number, y: number): Dot {
    const [u, v] = own(under(this.view, x, y, world([0, 0, 0]), TO_LAMP));
    return [clamp(u, 0.02 - this.half, this.half - 0.02), clamp(v, LOW + 0.02, TOP - 0.02)];
  }
  /** The middle of whoever stands on the sheet. */
  get heart(): V3 {
    const { spot, tall } = this.hero;
    return world([spot.u, FLOOR + 0.5 * tall, 0]);
  }
  /** Whether the giant has nobody to meet. */
  get alone() {
    return this.drawing || this.empty;
  }
  /** Whether somebody stands there. As long as the rabbit plays by itself, there is more room for a line. */
  near(p: Dot) {
    return !this.alone && this.hero.gap(p) < (this.played ? 0.1 : 0.02);
  }
  private grip: Dot = [0, 1];
  grab(p: Dot) {
    this.has = this.played = this.moved = true;
    const [x, y] = this.hero.from(p);
    // Whoever is held by the feet still has to be able to grow.
    this.grip = [x, Math.max(y, 0.35 * this.hero.cutout.figure.box[3])];
  }
  pull([u, y]: Dot) {
    const more = clamp((y - FLOOR) / this.grip[1], LEAST, this.hero.most);
    this.go_(u - this.grip[0] * more, more);
  }
  walk(way: number, grow: number) {
    this.played = this.moved = true;
    const { u, more } = this.hero.goal;
    this.go_(u + way, clamp(more * (1 + grow), LEAST, this.hero.most));
  }
  private go_(u: number, more: number) {
    this.hero.goal = { u: clamp(u, 0.12 - this.half, this.half - 0.1), more };
  }

  /** Puts somebody else on the sheet, where the one before stood, and into Bori's paws. */
  cast(cutout: Cutout) {
    const { hero, felt, giant, wood } = this;
    hero.cutout = cutout;
    hero.short = 0.1;
    this.go_(hero.goal.u, Math.min(hero.goal.more, hero.most));
    wood.reach(wood.goal, faceOf(cutout.figure));
    this.played = true;
    this.empty = this.moved = false;
    felt.forget();
    giant.forget();
  }
  /** Makes room for the next line. */
  wipe() {
    this.empty = this.played = true;
  }
  draw(line: Dot[]) {
    this.line.draw(line, this.half);
    this.cloth?.write(this.line.picture);
    this.drawing = this.played = true;
  }
  /** The line is done. Says whether there is anybody in it. */
  finish(line: Dot[]) {
    this.drawing = false;
    const found = whoIsIn(line);
    if (!found) return false;
    const { hero } = this;
    this.cast(this.cut_(found.figure));
    // It stays where it was drawn, fills up from the middle, and then stands on its own feet.
    const more = clamp(found.more, LEAST, hero.most);
    hero.spot = { u: found.at[0], more };
    hero.high = Math.max(0, found.at[1] - FLOOR);
    hero.short = -hero.cutout.cut.data.reduce((a, b) => Math.min(a, b));
    this.go_(found.at[0], more);
    this.fresh = 1;
    return true;
  }

  private act_(seconds: number, idle: boolean) {
    const { hero, giant, half, line, inside } = this;
    giant.home = [inside ? -half - 1.3 : half > 1 ? 0.42 - half : 0.3 - half, 0.8];
    if (!inside && !this.played) this.rehearsal.step(seconds, hero, giant, idle);
    hero.step(seconds, this.has ? 30 : 12, idle);
    giant.step(seconds, hero, this.around > 0.9 && !this.alone, this.gear, idle);
    if (!this.drawing) line.ink *= Math.exp(-seconds * 5);
    this.fresh = Math.max(0, this.fresh - seconds / 1.4);
  }

  // ---- whoever watches
  /**
   * Where the shadow ends at this height, on the side where the audience can see the paw that touches it. In the picture
   * with the lamp that is the side where Bori stands.
   */
  private edge(y: number): number | null {
    const [u, v, w] = this.puppet;
    const more = FAR / (FAR - w);
    const { figure, cut } = this.hero.cutout;
    const [left, right] = figure.box;
    for (let k = 0; k < right - left; k += 0.01) {
      const x = this.inside ? left + k : right - k;
      const at = (u + x) * more;
      if (Math.abs(at) < this.half && distance(cut, [x, HIGH + (y - HIGH) / more - v]) < 0)
        return at;
    }
    return null;
  }
  private watch(seconds: number, idle: boolean) {
    const { mo, kids, giant, felt, half, inside } = this;
    const [first] = kids;
    // The smallest one cannot reach more than the feet of a shadow. In the seats there is also the stick.
    const high = 0.62 * first.size;
    const { u: foot, more } = this.hero.spot;
    const edge = this.edge(high) ?? (inside ? null : foot + 0.01 * more);
    // Next to the shadow it turns as far to the audience as it can. In the seats everybody has seen its back all along.
    this.touch =
      edge === null || (!inside && this.alone)
        ? null
        : inside
          ? { at: [edge, high, 0.02], stand: [edge - 0.24, 0, 0.15], face: [edge, 0, 0.24] }
          : { at: [edge, high, -0.01], stand: [edge + 0.16, 0, -0.3], face: [edge, 0, 0] };

    const [u, y, w] = this.puppet;
    const [su, sy] = thrown([u, y + 0.62 * HAND, w]);
    const look = world([clamp(su, -half, half), clamp(sy, 0.3, TOP), 0]);
    const { state, t, fear } = giant.nerve;
    const joy = Math.max(
      !inside && state === 'meeting' ? ease(0.3, 0.9, t) : 0,
      ease(0, 0.5, this.fresh),
    );
    const fright = !inside && state === 'startled' ? fear : 0;
    const places = this.at < 1.8 ? HIDDEN : seats(half, inside);
    kids.forEach((kid, i) => {
      const brave = i && inside && first.met ? 0.7 * ease(0.5, 1.2, first.nerve.t) : 0;
      kid.watch(seconds, places[i], i ? null : this.touch, {
        felt,
        look,
        joy: Math.max(joy, brave),
        fear: 0.7 * fright,
        audience: inside ? this.toward(kid.head) : unit(sub(look, kid.head)),
        idle,
        half,
      });
    });

    // Mo sits behind them. Nobody has told it that it is the giant.
    const nerve = this.listeners.bori;
    nerve.step(seconds, felt.gap * (1 - nerve.came), felt.closing, felt.moving, inside, 1);
    const { courage, came } = nerve;
    const back = inside ? nerve.fear * (nerve.state === 'startled' ? 1 : 0.8) : 0.4 * fright;
    mo.step(
      seconds,
      this.mood(mo, look, {
        fear: back,
        joy: Math.max(joy, nerve.state === 'meeting' ? ease(0.2, 0.9, nerve.t) : 0),
        eager: back > 0.5 ? 0 : 0.4 + 0.5 * courage,
      }),
      add(this.noses[inside ? 0 : 1], [
        0.1 * courage + 0.3 * came - 0.55 * back,
        0.14 * back - 0.06 * courage,
        -0.08 * came,
      ]),
      nerve.state === 'startled' ? 9.5 : 4.2,
    );
  }

  // ---- Bori
  private stand: V3 = BEHIND;
  private glances = 0;
  /** Where Bori can reach the wood from: next to it, and just outside of the light. */
  private get post(): V3 {
    if (!this.inside) return BEHIND;
    const [, , w] = this.wood.at;
    const aside = Math.max(this.half, this.half * (1 - w / FAR) + 0.34);
    return world([-aside, 0, clamp(w + 0.12, 0.4, 1.22)]);
  }
  private puppeteer(seconds: number, idle: boolean) {
    const { bori, inside } = this;
    const [first] = this.kids;
    const { state, fear, t } = first.nerve;
    const place = this.post;
    if (long(sub(place, this.stand)) > (this.has ? 0.3 : 0.12)) this.stand = place;
    bori.walk(this.stand[0], this.stand[2], 0.08);
    bori.facing = world([0, 0, inside ? own(bori.at)[2] : 0]);
    // Both paws hold the stick, one behind the other.
    const last = bori.before(0.05, 0.52, 0.3);
    bori.near = inside ? last : null;
    const busy = inside && state !== 'waiting';
    this.glances = (this.glances + seconds) % 5.5;
    const glance = !idle && !this.has && this.glances > 4.3;
    bori.step(
      seconds,
      this.mood(bori, busy ? first.head : glance ? this.visitor : this.hold, {
        joy: inside && first.met ? ease(0.2, 0.8, t) : 0,
        fear: inside && state === 'startled' ? 0.45 * fear : 0,
        eager: this.has || busy ? 0.9 : 0.5,
      }),
      inside ? along(last, unit(sub(this.joint, last)), 0.22) : null,
      this.has,
      0,
    );
  }
  /** Where the stick is fixed to the wood. */
  private get joint(): V3 {
    return world(add(this.puppet, [0, 0.1, 0.02]));
  }

  // ---- what there is to tell
  private readonly heard = new Set<News>();
  private report_() {
    const { kids, giant, wood, felt, heard, inside } = this;
    const [first] = kids;
    // Each thing is told when it begins. What the rabbit does by itself is nobody's news.
    const tell = (what: News, now: boolean, waited = 0) => {
      if (now && !heard.has(what) && (inside || this.played)) this.onnews(what, waited);
      if (now) heard.add(what);
      else heard.delete(what);
    };
    const all = kids.map(({ nerve }) => nerve.state);
    tell('ducked', inside && all.includes('startled'));
    tell('big', wood.tried && wood.big && inside && felt.quiet > 0.15 && all.every((s) => s === 'waiting')); // prettier-ignore
    const there = first.met && first.nerve.t > 0.4;
    tell('came', inside && there, first.waited);
    tell('touched', !inside && there && first.press > 0.5);
    tell('closer', !inside && !this.alone && this.moved && giant.quiet > 1.5 && giant.gap > MEANT);
    tell('pulled', giant.nerve.state === 'startled');
    tell('met', giant.nerve.state === 'meeting' && giant.nerve.t > 0.5, giant.waited);
  }

  // ---- the light
  private get flicker() {
    const t = this.time;
    return (
      0.5 * Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1) +
      0.5 * Math.sin(t * 13.7 + 2 * Math.sin(t * 3.1))
    );
  }
  private shine() {
    const { at, half, hero, bori, kids, flicker, puppet, touch, inside } = this;
    const joint = add(puppet, [0, 0.08, 0.01]);
    const nose = this.giant.shade(GIANTS);
    const mine = { ...hero.shade, at: puppet, ...(inside && { tilt: 0, wide: 1 }) };
    const stick: Stick = {
      from: joint,
      to: inside ? own(bori.near!) : add(joint, [0, -0.5, 0]),
      r: 0.0095,
    };
    const giants: Stick = {
      from: add(nose.at, [-0.4, -0.2, 0]),
      to: add(nose.at, [-0.5, -1.2, 0]),
      r: 0.011,
    };
    this.lit = {
      half,
      hangs: ease(1.7, 1.92, at),
      fire: [0.004 * flicker, HIGH + 0.004 * flicker, FAR],
      bright: ease(1.66, 1.95, at) * (1 + 0.05 * flicker),
      figures: inside ? [mine] : this.alone ? [nose] : [nose, mine],
      sticks: [
        ...(inside ? [stick] : this.alone ? [giants] : [giants, stick]),
        ...kids.flatMap((kid) => kid.dark),
      ],
      paws: touch
        ? [[touch.at[0], touch.at[1], 0.075, (inside ? -0.05 : 0.05) * kids[0].press]]
        : [],
      ink: this.line.ink,
    };
  }
  protected override dress() {
    super.dress();
    if (!this.on) return;
    // The sheet throws light on whoever stands in front of it. In the seats, nobody's back gets much of the moon.
    const { inside } = this;
    const { bright } = this.lit;
    for (const actor of [...this.others.map((o) => o.actor), this.actors[1]]) {
      actor.balls.set(inside ? [...world([0, 0.7, 0]), 1] : [...world([1.5, 1, -3.6]), 2.3], 8);
      actor.glows.set(inside ? [2.2 * bright, 1.2 * bright, 0.5 * bright] : [0, 0, 0], 6);
    }
  }
  protected override lights() {
    const { bright } = this.lit;
    if (bright < 0.02) return [];
    const p = world(FIRE);
    return [...p, 0.34, 1, 0.55, 0.2, 0.55 * bright, ...p, 0.085, 1, 0.8, 0.45, 0.9 * bright];
  }
  /** Everybody in the picture. In the first two shots nobody has heard of the little ones. */
  private get seen(): Actor[] {
    const { bodies, on, at, around, others } = this;
    if (!on || !bodies) return this.actors;
    const [bori, mo] = this.actors;
    return [
      around > 0.95 ? { ...bori, body: bodies.bori } : bori,
      at > 1.8 ? { ...mo, body: bodies.mo } : mo,
      ...others.map(({ actor }) => actor),
    ];
  }
  protected override props(): Partial<Picture> {
    const { at, theatre, cloth, lit, bori, joint } = this;
    const up = ease(1.48, 1.78, at);
    const items = theatre
      ? [...theatre.frame(this.half, up), ...theatre.light(up, lit.bright, this.flicker)]
      : [];
    if (theatre && this.on)
      items.push(...theatre.board('puppet ' + this.hero.cutout.layer, this.puppet));
    if (theatre && this.on && bori.near)
      items.push(theatre.stick(joint, along(bori.near, unit(sub(bori.near, joint)), 0.1)));
    return {
      ...super.props(),
      actors: this.seen,
      items,
      day: 1 - 0.965 * ease(1.1, 1.8, at),
      // In the seats it is the sheet that shines.
      lamp: [...world(between(FIRE, [0.25, 0.75, -0.3], this.around)), 0.5 * lit.bright],
      guest: (when, picture) => {
        if (when === 'made') cloth?.draw(picture, lit);
        if (when === 'glass') cloth?.shine(picture, lit, 1 - ease(2.1, 2.6, at));
      },
    };
  }
}
