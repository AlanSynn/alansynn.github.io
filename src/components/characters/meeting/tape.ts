// A meeting, written down: what both of them did, sixty times a second. It can be recorded while somebody performs it, or
// worked out in a few milliseconds by performing it without a picture, so that a changed hello has an answer at once.
import { Bori, Mo, type Mood } from '../stage/acts';
import { Film, HOME, type Beat, type Report, type Who } from '../stage/film';
import { Spring3, clamp, mix, type V3 } from '../stage/math';
import type { Body } from '../stage/nerve';
import type { Hello } from '../stage/take';

export const RATE = 60;

export interface Meeting {
  who: Who;
  hello: Hello;
  beats: Beat[];
  /** Seconds: when the wait begins and ends, and when they touch. */
  stop: number;
  end: number;
  met: number | null;
  what: Report['what'];
  /** Whether the way there was too fast already, before anybody could wait. */
  fast: boolean;
}
/** What it came to, in one word. */
export const verdict = ({ met, what, fast, stop, end }: Meeting) =>
  met !== null
    ? 'came'
    : what !== 'startled'
      ? 'unsure'
      : fast
        ? 'fast'
        : end - stop < 0.25
          ? 'rushed'
          : 'fled';
export const long = ({ beats }: Meeting) => (beats.length - 1) / RATE;

/** The moment at `t` seconds, between the two that were written down around it. */
export function moment(beats: Beat[], t: number): Beat {
  const at = clamp(t * RATE, 0, beats.length - 1);
  const i = Math.min(Math.floor(at), beats.length - 2),
    k = at - i;
  const [a, b] = [beats[i], beats[i + 1]];
  return {
    ...(k < 0.5 ? a : b),
    s: mix(a.s, b.s, k),
    h: mix(a.h, b.h, k),
    fear: mix(a.fear, b.fear, k),
    courage: mix(a.courage, b.courage, k),
    came: mix(a.came, b.came, k),
    lead: mix(a.lead, b.lead, k),
    open: mix(a.open, b.open, k),
  };
}

/** Bori without a body: only the places that Mo would notice. */
export class QuickBori extends Bori {
  private readonly tip = new Spring3([HOME - 0.4, 0.35, -0.03], 40);
  private stand = HOME;
  override get hopping() {
    return false;
  }
  override go(x: number) {
    this.stand = x;
  }
  private from = (x: number, y: number, z: number): V3 => [
    this.x + x * this.size,
    y * this.size,
    z * this.size,
  ];
  override get reach() {
    return this.tip.at;
  }
  override get face() {
    return this.from(-0.03, 0.78, 0.34);
  }
  override get head() {
    return this.from(0, 0.82, 0.02);
  }
  override get belly() {
    return this.from(0, 0.36, 0);
  }
  override step(seconds: number, mood: Mood, paw: V3 | null, held: boolean) {
    this.size += (this.grown - this.size) * Math.min(1, seconds * 7);
    const dt = seconds / Math.sqrt(this.size);
    this.fear = mood.fear;
    this.x += (this.stand - this.x) * Math.min(1, dt * 5);
    this.tip.step(paw ?? this.from(-0.4, 0.35, -0.03), dt, held ? 44 : paw ? 20 : 9);
  }
}
export class QuickMo extends Mo {
  override get head(): V3 {
    const [x, y, z] = this.nose;
    return [x - 0.55, y + 0.03, z - 0.21];
  }
  override step(seconds: number, mood: Mood, goal: V3, heavy: number) {
    this.fear = mood.fear;
    this.point.step(goal, seconds, heavy);
  }
}
class Rehearsal extends Film {
  what: Report['what'] | null = null;
  constructor() {
    super(null, null, { bori: new QuickBori(HOME), mo: new QuickMo([-0.42, 0.93, 0.05]) });
    this.view = { eye: [0, 1, 6] } as unknown as Film['view'];
    this.onreport = ({ what }) => (this.what ??= what);
  }
  /** Whoever tried again at once did not begin at home. */
  override play(hello: Hello) {
    super.play(hello);
    this.target = { ...hello.path[0], t: 0 };
  }
  protected override press() {}
  protected override dress() {}
  protected override light() {}
  get home() {
    const { state, fear, came } = this.nerve;
    return (
      Math.abs(this.target.s) < 0.012 &&
      state === 'waiting' &&
      fear < 0.05 &&
      came < 0.02 &&
      !this.busy
    );
  }
}

export interface Setting {
  who?: Who;
  /** How big Bori is, and where Mo rests its nose. */
  size?: number;
  nose?: V3;
  /** What the one who listens is like, if it is not as usual. */
  body?: Body;
}
/** Performs a hello from the first movement until both are back where they were. */
export function rehearse(
  hello: Hello,
  { who = 'bori', size = 1, nose, body }: Setting = {},
): Meeting {
  const film = new Rehearsal();
  if (nose) film.settle(nose);
  if (body) Object.assign(film.listeners[who], { body });
  film.grow(size);
  film.bori.size = size;
  if (who !== film.who) film.lead(who);
  for (let i = 0; i < 40; i++) film.step(1 / RATE, true);
  film.hello[who] = hello;
  film.play(hello);
  const beats: Beat[] = [film.beat];
  for (let i = 0; i < RATE * 16; i++) {
    film.step(1 / RATE, true);
    beats.push(film.beat);
    if (i > 20 && film.home) break;
  }
  const [met, fled] = ['meeting', 'startled'].map((name) =>
    beats.findIndex(({ state }) => state === name),
  );
  const end = hello.stop + hello.wait;
  return {
    who,
    hello,
    beats,
    stop: hello.stop,
    end: met < 0 ? end : Math.min(end, met / RATE),
    met: met < 0 ? null : met / RATE,
    what: film.what ?? 'apart',
    fast: hello.wait >= 0.25 && fled >= 0 && fled / RATE < end,
  };
}
