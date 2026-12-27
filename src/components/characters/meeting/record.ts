// Writes a hello down while somebody performs it, sixty times a second.
import type { Beat, Film } from '../stage/film';
import { clamp, mix } from '../stage/math';
import { RATE, type Meeting } from './tape';

interface Taken {
  t: number;
  beat: Beat;
}
/** What was written down at the speed of the screen, at an even pace. */
function even(taken: Taken[]): Beat[] {
  const all = taken[taken.length - 1]?.t ?? 0;
  const out: Beat[] = [];
  let i = 0;
  for (let n = 0; n <= Math.max(1, Math.floor(all * RATE)); n++) {
    const t = n / RATE;
    while (i < taken.length - 1 && taken[i + 1].t < t) i++;
    const [a, b] = [taken[i], taken[Math.min(i + 1, taken.length - 1)]];
    const k = clamp((t - a.t) / (b.t - a.t || 1), 0, 1);
    out.push({
      ...(k < 0.5 ? a : b).beat,
      s: mix(a.beat.s, b.beat.s, k),
      h: mix(a.beat.h, b.beat.h, k),
      lead: mix(a.beat.lead, b.beat.lead, k),
      open: mix(a.beat.open, b.beat.open, k),
    });
  }
  return out;
}

export class Recorder {
  private readonly taken: Taken[] = [];
  clock = 0;
  /** Whether one of them has fled. */
  gone = false;
  constructor(private readonly film: Film) {}
  /** Call this for every picture. */
  add(seconds: number) {
    this.clock += seconds;
    this.taken.push({ t: this.clock, beat: this.film.beat });
  }
  /** Everything so far. */
  get beats() {
    return even(this.taken);
  }
  /** Whether both of them are back where they were. */
  get over() {
    const { film, clock } = this,
      { state, fear, came } = film.nerve;
    return (
      !film.holding &&
      ((film.idle && state === 'waiting' && fear < 0.06 && came < 0.03) || clock > 24)
    );
  }
  /** The meeting up to here, once, a moment after one of them has fled. */
  fled(): Meeting | null {
    const { state, t } = this.film.nerve;
    if (this.gone || state !== 'startled' || t < 0.3) return null;
    this.gone = true;
    return this.done();
  }
  /** The whole meeting, or nothing if the other one cannot have seen it. */
  done(): Meeting | null {
    const { film, beats } = this;
    const [met, fled] = ['meeting', 'startled'].map((name) =>
      beats.findIndex(({ state }) => state === name),
    );
    if (fled < 0 && Math.max(...beats.map(({ lead }) => lead)) < 0.2) return null;
    // Once they touch, or one of them has fled, nobody is waiting any more.
    const hello = film.hello[film.who],
      over = met >= 0 ? met : fled,
      until = hello.stop + hello.wait,
      end = over < 0 ? until : Math.min(until, over / RATE),
      stop = Math.min(hello.stop, end);
    return {
      who: film.who,
      hello,
      beats,
      stop,
      end,
      met: met < 0 ? null : met / RATE,
      what: met >= 0 ? 'met' : fled >= 0 ? 'startled' : 'apart',
      fast: met < 0 && fled >= 0 && end - stop < 0.25,
    };
  }
}
