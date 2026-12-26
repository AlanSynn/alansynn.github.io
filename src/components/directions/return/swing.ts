// What a few taps say about a string.
//
// A small swing keeps the same time whatever its width: it passes the middle every
// pi * sqrt(length / g) seconds. So the beat somebody taps gives the length of the string, and a
// new length gives the beat to expect.

export const G = 981; // centimetres per second, per second
export const beat = (length: number) => Math.PI * Math.sqrt(length / G);
export const lengthOf = (seconds: number) => G * (seconds / Math.PI) ** 2;

export interface Fit {
  length: number; // centimetres
  give: number; // how far off that could be, judged from how evenly the taps came
  beat: number; // seconds from one pass to the next
  pass: number; // the time of one pass, the latest that was tapped
  every: 1 | 2; // tapped on every pass, or once per round trip
}

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

/**
 * Fit a steady beat to tap times in seconds. `longest` is the longest string that could hang there.
 * Tapping once per round trip looks just like a string four times as long, so when `every` is not
 * given, anything longer than that is taken to be round trips.
 */
export function listen(taps: number[], longest: number, every?: 1 | 2): Fit | null {
  if (taps.length < 3) return null;
  const middle = mean(taps);
  // A longer gap may be a pass that was missed. Try each gap as the beat and keep the one that explains the taps best.
  // Being a little late is far more common than missing a pass, so every pass a fit calls missed counts against it.
  const best = taps
    .slice(1)
    .map((t, i) => {
      let n = 0;
      const usual = t - taps[i],
        count = taps.map((u, k) =>
          k ? (n += Math.max(1, Math.round((u - taps[k - 1]) / usual))) : 0,
        );
      const mn = mean(count),
        spread = count.reduce((a, c) => a + (c - mn) ** 2, 0);
      const step = count.reduce((a, c, k) => a + (c - mn) * (taps[k] - middle), 0) / spread;
      const off = Math.sqrt(
        count.reduce((a, c, k) => a + (taps[k] - middle - step * (c - mn)) ** 2, 0) /
          (taps.length - 2),
      );
      const missed = n - taps.length + 1,
        odds = taps.length * Math.log(Math.max(off, 0.004) / step) + 2 * missed;
      return { step, off, spread, odds, pass: middle + step * (n - mn) };
    })
    .reduce((a, b) => (b.odds < a.odds - 1e-9 ? b : a));
  const { step, off, spread, pass } = best,
    trips = every ?? (lengthOf(step) > longest ? 2 : 1),
    length = lengthOf(step / trips);
  return {
    length,
    give: (4 * length * Math.max(off, 0.012)) / Math.sqrt(spread) / step,
    beat: step / trips,
    pass,
    every: trips,
  };
}

const wrap = (a: number, around: number) => a - around * Math.round(a / around);

/** A swing that can change its mind: it slides to a new length and falls into a new step. */
export class Swing {
  private aim: { length: number; pass: number; turn: number; around: number } | null = null;
  constructor(
    public length: number,
    private phase: number,
    private last: number,
    public width = 0.26,
  ) {}
  get angle() {
    return this.width * Math.sin(this.phase);
  }
  /** Which way it is heading: 1 is right. */
  get way() {
    return Math.cos(this.phase) < 0 ? -1 : 1;
  }
  /** When it last passed the middle. */
  get pass() {
    return this.last - ((this.phase % Math.PI) / Math.PI) * beat(this.length);
  }
  /** Pass the middle at `pass`, heading `way` if that is known, on a string of this length. */
  follow(length: number, pass: number, way?: number) {
    this.aim = {
      length,
      pass,
      turn: way === -1 ? Math.PI : 0,
      around: way ? 2 * Math.PI : Math.PI,
    };
  }
  flip() {
    this.phase += Math.PI;
    if (this.aim) this.aim.turn += Math.PI;
  }
  to(now: number) {
    const dt = Math.max(0, now - this.last),
      { aim } = this;
    this.last = now;
    if (aim) this.length += (aim.length - this.length) * (1 - Math.exp(-dt * 5));
    this.phase += (Math.PI / beat(this.length)) * dt;
    if (aim)
      this.phase +=
        wrap(aim.turn + (Math.PI * (now - aim.pass)) / beat(aim.length) - this.phase, aim.around) *
        (1 - Math.exp(-dt * 6));
  }
}

/** The taps so far, and what they say. */
export class Taps {
  count = 0;
  fit: Fit | null = null;
  every?: 1 | 2;
  private list: { time: number; way?: number }[] = [];
  constructor(private longest: number) {}
  /** `way` is where the thing was heading, if we can see it. False when this was only a bounce of the finger. */
  add(time: number, way?: number) {
    const last = this.last;
    if (time - last < 0.2) return false;
    if (time - last > Math.max(2.5, 4 * (this.fit?.beat ?? 0))) this.list = []; // they stopped, and start again
    this.list = [...this.list.slice(-15), { time, way }];
    this.count++;
    this.hear();
    return true;
  }
  undo() {
    if (this.list.pop()) this.count--;
    this.hear();
  }
  hear() {
    this.fit = listen(
      this.list.map((t) => t.time),
      this.longest,
      this.every,
    );
  }
  get last() {
    return this.list.at(-1)?.time ?? -Infinity;
  }
  get way() {
    return this.list.at(-1)?.way;
  }
}

/** A press anywhere on the wall counts from the moment it lands. One that turns out to be a scroll is taken back. */
export function onTap(
  root: HTMLElement,
  pad: HTMLElement,
  tap: (time: number) => void,
  undo: () => void,
) {
  root.addEventListener('pointerdown', (e) => {
    if (!e.button && !(e.target as Element).closest('a, button:not([data-tap])'))
      tap(e.timeStamp / 1000);
  });
  root.addEventListener('pointercancel', undo);
  pad.addEventListener('keydown', (e) => {
    if ((e.key !== ' ' && e.key !== 'Enter') || e.repeat) return;
    e.preventDefault();
    tap(e.timeStamp / 1000);
  });
}
