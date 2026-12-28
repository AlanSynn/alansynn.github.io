// Meet Me Halfway goes on. The first two shots are the ones everybody knows. Then the same two stay in the same clearing,
// and the camera moves on with them, without a cut.
import { Mo, type Mood } from '../stage/acts';
import type { Shot } from '../stage/camera';
import { Film, HOME, NOSE } from '../stage/film';
import { add, clamp, mul, sub, unit, type V3 } from '../stage/math';
import type { Painter, Picture } from '../stage/paint';
import type { Item } from '../stage/wood';
import type { Cast } from '../meeting/perform';
import { Dressed } from './little';
import { Walker } from './walker';

export abstract class After extends Film {
  declare readonly bori: Walker;
  /** Where the story is. 0 and 1 are the two shots of 05, and from 2 on it is new. */
  at = 0;
  shots: Shot[] = [];
  /** Everybody else in the picture. */
  readonly others: Dressed[] = [];
  private is = false;

  constructor(
    readonly brush: Painter | null,
    cast: Cast | null,
  ) {
    super(brush, cast, { bori: new Walker(HOME), mo: new Mo(NOSE) });
  }

  /** Which shot this is, and whether the story has moved on. */
  get scene() {
    return Math.round(this.at);
  }
  get on() {
    return this.at > 1.5;
  }

  /** What happens now. Call `play`, `watch` and the others from here. */
  protected abstract perform(seconds: number, idle: boolean): void;
  /** The things in the clearing, and whether anybody can see them yet. */
  protected things(): Item[] {
    return [];
  }
  /** Runs when the story goes on, and when somebody scrolls back. */
  protected begin_() {}
  protected end_() {}

  override step(seconds: number, idle: boolean) {
    const { on, bori } = this;
    if (on !== this.is) {
      this.is = on;
      this.stop();
      this.hand = null;
      this.rest = 0;
      this.nerve.reset();
      this.target = { t: 0, s: 0, h: 0 };
      if (on) this.begin_();
      else this.end_();
    }
    if (!on) {
      // Back in the first two shots, Bori belongs where 05 left off.
      bori.facing = bori.near = null;
      if (Math.abs(bori.at[2]) > 0.02 || Math.abs(bori.x - HOME) > 0.6)
        bori.walk(clamp(bori.x, 0.4, HOME + 0.3), 0, 0.12, 0.5);
      return super.step(seconds, idle);
    }
    this.time += seconds;
    this.glow *= Math.exp(-seconds * 6);
    this.push *= Math.exp(-seconds * 2.4);
    this.perform(seconds, idle);
    this.dress();
  }

  /** The direction from somebody to whoever sits in front of the screen. */
  protected toward(p: V3): V3 {
    const [x, , z] = sub(this.view.eye, p);
    return unit([x, 0.04, z]);
  }
  /** A mood, with everything that nobody mentioned left calm. */
  protected mood(who: { head: V3 }, look: V3, some: Partial<Mood> = {}): Mood {
    return { look, fear: 0, joy: 0, eager: 0.4, audience: this.toward(who.head), ...some };
  }
  /** Where somebody who looks at the visitor looks. */
  protected get visitor(): V3 {
    return add(mul(this.view.eye, 0.5), [0.2, 0.2, 0]);
  }

  override frame(_: [Shot, Shot], width: number, height: number, dpr: number) {
    const i = clamp(Math.floor(this.at), 0, this.shots.length - 2);
    this.cut = this.at - i;
    super.frame([this.shots[i], this.shots[i + 1]], width, height, dpr);
  }
  protected override dress() {
    super.dress();
    for (const other of this.others) other.dress();
  }
  protected override props(): Partial<Picture> {
    if (this.at < 0.02) return {};
    return { items: this.things(), actors: [...this.actors, ...this.others.map((o) => o.actor)] };
  }
}
