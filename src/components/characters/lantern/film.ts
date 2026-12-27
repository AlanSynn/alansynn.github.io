// The clearing at night. Nobody performs here: the visitor carries a light, and both of them come to it, each in its own
// way. Wherever it shines their fur is gone.
//
// One rule holds for both. The farther out the weight sits on its rail, the less they let anything rush, the longer they
// wait, and the slower they come.
import { Film, HOME, NOSE } from '../stage/film';
import {
  Spring,
  Spring3,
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
import type { Nerve } from '../stage/nerve';
import type { Painter, Picture } from '../stage/paint';
import type { Item } from '../stage/wood';
import type { Cast } from '../meeting/perform';
import { INSIDES, type Moves, type Name } from './insides';
import { Lamp } from './lamp';
import { START } from './shelf';
import { Skeleton } from './skeleton';
import { temper } from './temper';

export const BOTH: Name[] = ['bori', 'mo'];
/** How fast the whole body lives. */
const tempo = (w: number) => mix(1.3, 0.84, w);

/** The light hangs in this plane between the two of them, and the lantern hangs above the place it shows. */
export const PLANE = 0.12;
/** How much it counts for each of them when the other one comes closer. */
const LOOMS: Record<Name, number> = { bori: 3.2, mo: 0.6 };
const NIGHT = 0.035;
/** Bori does not reach any higher than this. */
const HIGH = 1.25;

export interface Said {
  what: 'startled' | 'came' | 'met' | 'parted' | 'left';
  who: Name;
  /** Whether it was the light that came too fast, and not the other one. */
  light: boolean;
  /** How long the light had been still by then. */
  seconds: Record<Name, number>;
}

export class LanternFilm extends Film {
  /** Mo listens with `listeners.bori` in the first film, and Bori with `listeners.mo`. Here both listen to the light. */
  readonly minds: Record<Name, Nerve> = { mo: this.listeners.bori, bori: this.listeners.mo };
  /** Where the weights are put, and where they are by now. */
  readonly weights: Record<Name, number>;
  private readonly slides: Record<Name, Spring>;
  /** Where the hand wants the light. */
  want: V3;
  private readonly drift: Spring3;
  /** While somebody looks into one of them or moves a weight, that one holds still. */
  held: Name | null = null;
  /** While the light goes to one of them by itself, nobody has to be afraid of it. */
  aside = false;
  onsaid: (said: Said) => void = () => {};
  /** How long the light has been still, and how long they have been touching. */
  still_ = 0;
  met = 0;
  /** How far the night is over. */
  dawn = 0;
  /** How far the light reaches. */
  reach = 0.42;

  private readonly seconds: Record<Name, number> = { bori: 0, mo: 0 };
  private readonly moves: Record<Name, Moves> = {
    bori: { cam: 0, jaw: 0, pull: 0 },
    mo: { cam: 0, jaw: 0, pull: 0 },
  };
  private paw: V3 | null = null;
  private pawSpeed: V3 = [0, 0, 0];
  /** How long Bori has been trying to get to a light that hangs too high. */
  private tries = 0;
  /** Whether the light bothers it more than the other one does. */
  private readonly pushy: Record<Name, boolean> = { bori: true, mo: true };
  private readonly was: Record<Name, string> = { bori: 'waiting', mo: 'waiting' };
  private readonly skeletons: Record<Name, Skeleton> | null = null;
  private readonly lantern: Lamp | null = null;

  constructor(
    painter: Painter | null,
    cast: Cast | null,
    start: V3 = [0.62, 1.05, PLANE],
    weights: Record<Name, number> = { ...START },
  ) {
    super(painter, cast);
    this.want = start;
    this.drift = new Spring3(start, 17, 0.95);
    this.weights = weights;
    this.slides = { bori: new Spring(weights.bori, 13), mo: new Spring(weights.mo, 13) };
    if (painter) {
      this.skeletons = {
        bori: new Skeleton(painter, this.bori.rig, INSIDES.bori),
        mo: new Skeleton(painter, this.mo.rig, INSIDES.mo),
      };
      this.lantern = new Lamp(painter);
    }
    this.retemper();
  }

  /** Whether a place is between the two of them, where they stand when nothing happens. */
  between_([x]: V3) {
    return x > this.mo.home[0] - 0.02 && x < HOME - 0.22;
  }
  /** Hangs the light somewhere before anybody looks. */
  begin_(place: V3) {
    this.want = place;
    this.drift.shift(place);
  }
  /** Where the flame is, and how far above the place it shows. */
  get flame() {
    return this.lampAt;
  }
  set hang(far: number) {
    this.lantern!.hang = far;
  }
  /** The place the light shows, and where the weights are at this moment. */
  get place_(): V3 {
    return this.drift.at;
  }
  at(who: Name) {
    return clamp(this.slides[who].at, 0, 1);
  }
  private retemper() {
    for (const who of BOTH) Object.assign(this.minds[who].body, temper(this.at(who)));
  }

  /** Whether the light hangs between the two of them, and does not shine on one of them. */
  private amid() {
    if (this.held || this.aside) return false;
    const [x] = this.place_;
    // Whoever is on the way to it leans over it, and still means it.
    const over = BOTH.map((name) => {
      const { state } = this.minds[name];
      return state === 'coming' || state === 'meeting' ? 0.3 : -0.04;
    });
    return x < this.bori.face[0] + over[0] && x > this.mo.nose[0] - 0.06 - over[1];
  }
  private facing(who: Name) {
    const [, y] = this.place_;
    return this.amid() && y > 0.13 && y < (who === 'mo' ? this.mo.home[1] + 0.75 : HIGH);
  }

  protected override direct(seconds: number) {
    this.drift.step(this.want, seconds);
    this.still_ = long(this.drift.speed) < 0.16 ? this.still_ + seconds : 0;
    for (const who of BOTH) this.slides[who].step(this.weights[who], seconds);
    this.retemper();
    return true;
  }

  /** Each of them feels the light, and the other one, who may come just as fast. */
  protected override sense(seconds: number) {
    const { bori, mo, minds } = this;
    const light = this.place_,
      pushed = this.drift.speed;
    const reach = bori.reach;
    const smooth = 1 - Math.exp(-seconds * 11);
    this.pawSpeed = between(
      this.pawSpeed,
      mul(sub(reach, this.paw ?? reach), 1 / Math.max(seconds, 1e-3)),
      smooth,
    );
    this.paw = reach;
    // Nobody minds how the two of them find their places in the first instant, and least of all the other one.
    const settled = this.time > 1.2;
    if (this.time > 0.6)
      for (const who of BOTH) {
        const mind = minds[who];
        const away = mind.state === 'waiting' || mind.state === 'startled';
        const mine = who === 'mo' ? mo.nose : away ? bori.face : reach;
        const [other, theirs] = who === 'mo' ? [reach, this.pawSpeed] : [mo.nose, mo.speed];
        // Whoever has reached the light holds on to it, even if it moves a little.
        const slack = mind.state === 'meeting' ? 0.12 : who === 'bori' && away ? 0.12 : 0.03;
        const gap = Math.max(0, long(sub(mine, light)) - slack);
        const near = long(sub(mine, other));
        // The other one counts as well: a giant for more than the light, and a rabbit for less. Whoever is on the way
        // itself expects somebody.
        const looms = LOOMS[who] * (away ? 1 : 0.4);
        const pushes = dot(pushed, unit(sub(mine, light))),
          comes =
            settled && near > 0.14
              ? (looms * dot(theirs, unit(sub(mine, other))) * (0.35 + gap / 0.6)) /
                (0.35 + near / 0.6)
              : 0;
        this.pushy[who] = pushes >= comes;
        // Whoever gave up on a light it could not reach looks again as soon as the light goes somewhere else.
        if (mind.state === 'leaving' && long(pushed) > 0.25)
          mind.recall({ state: 'waiting', since: 0, fear: mind.fear, courage: 0, came: mind.came });
        mind.step(seconds, gap, Math.max(pushes, comes), long(pushed), this.facing(who), 1);
        this.listenTo(who);
      }
    this.gap = long(sub(mo.nose, reach));
    const both = BOTH.every((who) => minds[who].state === 'meeting');
    if (both && !this.met) this.said_('met', 'mo');
    if (!both && this.met > 0.6) this.said_('parted', 'mo');
    this.met = both ? this.met + seconds : 0;
  }
  private said_(what: Said['what'], who: Name) {
    this.onsaid({ what, who, light: this.pushy[who], seconds: { ...this.seconds } });
  }
  /** Notices when one of them changes its mind. */
  private listenTo(who: Name) {
    const { state } = this.minds[who];
    if (state === this.was[who]) return;
    if (state === 'startled') this.said_('startled', who);
    if (state === 'leaving') this.said_('left', who);
    if (state === 'meeting') {
      this.seconds[who] = this.still_;
      this.said_('came', who);
    }
    this.was[who] = state;
  }

  protected override act(seconds: number, idle: boolean) {
    const { bori, mo, minds, met } = this;
    const light = this.place_;
    const toward = (p: V3): V3 => {
      const [x, , z] = sub(this.view.eye, p);
      return unit([x, 0.04, z]);
    };
    const joy = met ? ease(0.15, 0.8, met) : 0;
    if (!idle) this.push += ((met ? 1 : 0) - this.push) * Math.min(1, seconds * (met ? 0.8 : 1.6));

    {
      const w = this.at('mo'),
        { state, fear, courage, came } = minds.mo;
      const near = clamp(1.1 - long(sub(mo.nose, light)), 0, 1),
        there = this.facing('mo');
      // Whoever carries the weight far out keeps its head low and back.
      const home = add(mo.home, [mix(0.12, -0.1, w), mix(0.1, -0.05, w), 0]);
      let goal = add(home, [0.09 * courage + 0.03 * near, -0.05 * courage, 0]);
      if (state !== 'waiting' && state !== 'startled') goal = between(goal, light, came);
      goal = [
        clamp(goal[0], mo.home[0] - 0.6, mo.home[0] + 0.72),
        clamp(goal[1], 0.34, mo.home[1] + 0.7),
        goal[2],
      ];
      // Fear holds it back, less and less the closer it has come.
      const shy = state === 'startled' ? 1 : state === 'waiting' ? 0.8 : 0.8 * (1 - came);
      goal = add(goal, mul([-0.6, 0.44, 0], fear * shy));
      const gone = state === 'leaving';
      const calm = 0.32 * (1 - w);
      mo.step(
        seconds * tempo(w),
        {
          look: gone
            ? add(home, [1.2, -1.4, 1.6])
            : there
              ? along(light, [0.35, 0.15, 0], 1)
              : bori.head,
          fear: Math.max(fear, 0.1 * w),
          joy,
          eager:
            state === 'waiting'
              ? calm + 0.3 * near + 0.5 * courage
              : state === 'startled' || gone
                ? 0
                : 1,
          audience: toward(mo.head),
        },
        goal,
        state === 'startled' ? 9.5 : state === 'meeting' ? 9 : mix(7.5, 3.4, w),
      );
      this.moves.mo.cam += seconds * tempo(w) * 1.15;
      this.moves.mo.pull = (mo.nose[0] - mo.home[0]) * 90;
      this.moves.mo.jaw = 0.05 + 0.16 * joy + 0.1 * (state === 'coming' ? came : 0);
    }
    {
      const w = this.at('bori'),
        { state, fear, courage, came, t } = minds.bori;
      const near = clamp(1.1 - long(sub(bori.face, light)), 0, 1);
      let hide = 0,
        paw: V3 | null = null,
        stand = HOME + 0.12 * w;
      if (state === 'startled') [hide, stand] = [1, HOME + 0.3];
      else if (state === 'waiting') {
        hide = clamp(fear * 1.5 - 0.25 + 0.47 * ease(0.4, 1, w), 0, 1) * (1 - 0.7 * courage);
        stand += 0.22 * fear + 0.05 * near;
      } else if (state !== 'leaving') {
        // Under a light that hangs high it has to stand closer.
        const under = light[0] + mix(0.47, 0.26, ease(0.86, 1.06, light[1]));
        stand = clamp(
          mix(Math.min(bori.x, HOME), under, ease(0.08, 0.6, came)),
          Math.max(0.08, mo.nose[0] + 0.4),
          HOME + 0.25,
        );
        if (came > 0.3)
          paw = between(
            add(bori.belly, [-0.32, 0.18, 0.2]),
            add(light, [0.015, -0.005, 0.02]),
            ease(0.3, 1, came),
          );
      }
      const above =
        !this.held &&
        !this.aside &&
        light[1] >= HIGH &&
        light[0] < HOME - 0.1 &&
        light[0] > mo.nose[0] - 0.1 &&
        this.still_ > minds.bori.body.patience + 0.3;
      const tried = this.tries;
      this.tries = above ? tried + seconds : 0;
      if (above) stand = clamp(light[0] + 0.5, HOME - 0.22, HOME);
      // Two jumps, twice, and then it needs a rest.
      if (above && this.tries % 9.6 < 4.4) {
        paw = add(bori.belly, [-0.58, 0.6, 0.2]);
        const beat = this.tries % 2.4;
        if (!idle && beat > 0.5 && beat < 1.3)
          bori.go(bori.x + (Math.sin(this.tries * 9) < 0 ? 0.022 : -0.022), mix(0.13, 0.06, w));
        if (tried < 1.5 && this.tries >= 1.5) this.said_('left', 'bori');
      }
      const hop = mix(0.54, 0.22, w);
      if (Math.abs(stand - bori.x) > 0.06)
        bori.go(
          clamp(stand, bori.x - hop, bori.x + 0.34),
          state === 'startled' ? 0.13 : mix(0.1, 0.045, w),
        );
      bori.step(
        seconds * tempo(w),
        {
          // It looks up, but keeps its ears where everyone can see them.
          look:
            light[0] < bori.x
              ? [light[0] - 0.2, Math.min(light[1], bori.head[1] + 0.16), light[2] + 0.2]
              : mo.nose,
          fear:
            state === 'startled'
              ? fear * clamp(1.2 - t * 0.4, 0.4, 1)
              : Math.max(fear * 0.8, 0.34 * w * (1 - came)),
          joy,
          eager: state === 'waiting' && !above ? mix(0.55, 0.05, w) + 0.5 * courage : 1,
          audience: toward(bori.head),
        },
        paw,
        state === 'meeting',
        hide,
      );
      this.moves.bori.cam += seconds * tempo(w) * 2.3;
      this.moves.bori.pull = 14 * (bori.fear - bori.joy);
    }
    this.lantern?.step(seconds, this.drift.speed, idle);
  }

  /** The night ends while they touch, and comes back when they part. */
  protected override light(seconds: number) {
    this.quiet = Math.min(this.still_, 2.4);
    this.glow += (1 - 0.55 * this.dawn - this.glow) * Math.min(1, seconds * 6);
    this.dawn = clamp(this.dawn + (this.met > 0.3 ? seconds / 2.8 : -seconds / 1.3), 0, 1);
  }
  get day() {
    return mix(NIGHT, 1, ease(0, 1, this.dawn));
  }
  /** How far around the light nobody has any fur. */
  get bare() {
    return this.reach * (1 - ease(0.06, 0.6, this.dawn));
  }
  protected override get lampAt(): V3 {
    return this.lantern ? this.lantern.flame(this.place_) : add(this.place_, [0, 0.2, 0]);
  }

  /** A warm haze around the flame. */
  protected override lights() {
    const [x, y, z] = this.lampAt;
    const k = this.glow * (1 - 0.8 * this.dawn);
    return [x, y, z, 0.62, 1, 0.52, 0.16, 0.085 * k, x, y, z, 0.2, 1, 0.66, 0.26, 0.3 * k];
  }

  /** Where a weight is in the picture, and which way its rail runs there. */
  weightAt(who: Name): { at: V3; way: V3 } {
    return this.skeletons![who].weightAt(this.at(who));
  }
  /** Moves a weight to the place on its rail that is closest to a place in the picture. */
  slide(who: Name, x: number, y: number) {
    this.weights[who] = this.skeletons![who].closest(x, y, this.view);
  }

  protected override props(): Partial<Picture> {
    const { bare } = this;
    const [x, y, z] = this.place_;
    const lamp = this.lampAt;
    const items: Item[] = this.lantern!.items(this.place_, this.glow);
    if (bare > 0.01)
      for (const who of BOTH)
        items.push(...this.skeletons![who].items(this.moves[who], this.at(who), [x, y, z], bare));
    return {
      items,
      day: this.day,
      lantern: [x, y + 0.05, z, bare],
      lamp: [lamp[0], lamp[1], lamp[2] + 0.25, mix(0.2, 0.05, this.dawn) * this.glow],
    };
  }
}
export { HOME, NOSE };
