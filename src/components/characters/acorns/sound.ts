// Wooden tongues, made from a few sine waves. A tongue that is held at one end swings in more than one way at once, and
// the second way is 6.27 times as fast. That short bright ring at the beginning is what sounds like wood.
import { dice } from '../stage/sculpt';
import { LONG, NOTES } from './drum';

const KEY = 'acorns-quiet';
/** A picture shows what happened a moment ago. The sound waits for it. */
const LATE = 0.04;

/** One pluck, from the attack to silence. */
export function tongue(context: BaseAudioContext, row: number) {
  const { sampleRate: rate } = context;
  const note = NOTES[row];
  // Longer tongues swing longer.
  const rings = 0.1 + 0.38 * (LONG[row] / LONG[0]);
  const buffer = context.createBuffer(1, Math.ceil(rate * rings * 4.5), rate);
  const data = buffer.getChannelData(0);
  // Small speakers lose the lowest note, so it brings its octave along.
  const parts = [
    [1, 1, rings],
    [2, note < 200 ? 0.42 : 0.16, rings * 0.55],
    [3, note < 200 ? 0.14 : 0.03, rings * 0.35],
    [6.27, 0.13, 0.045],
  ];
  const roll = dice(row + 1);
  let click = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / rate;
    let v = 0;
    for (const [times, loud, long] of parts)
      v += loud * Math.exp(-t / long) * Math.sin(2 * Math.PI * note * times * t);
    // The acorn itself, and the hollow log around it.
    click += (roll() * 2 - 1 - click) * 0.22;
    v += click * 0.5 * Math.exp(-t / 0.006);
    v += 0.16 * Math.exp(-t / 0.05) * Math.sin(2 * Math.PI * 172 * t);
    data[i] = v * Math.min(1, t / 0.0018) * Math.min(1, (data.length - i) / 400);
  }
  return buffer;
}
/** An acorn on wood: tok. */
export function tok(context: BaseAudioContext) {
  const { sampleRate: rate } = context;
  const buffer = context.createBuffer(1, Math.ceil(rate * 0.2), rate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const t = i / rate;
    data[i] =
      (0.6 * Math.exp(-t / 0.022) * Math.sin(2 * Math.PI * 410 * t) +
        0.45 * Math.exp(-t / 0.04) * Math.sin(2 * Math.PI * 172 * t) +
        0.25 * Math.exp(-t / 0.008) * Math.sin(2 * Math.PI * 1130 * t)) *
      Math.min(1, t / 0.001);
  }
  return buffer;
}

/** A small clearing: everything that is played comes back once, softly. Returns where to play. */
export function clearing(context: BaseAudioContext) {
  const [low, wet, air, all] = [
    context.createGain(),
    context.createGain(),
    context.createConvolver(),
    context.createDynamicsCompressor(),
  ];
  const { sampleRate: rate } = context;
  const echo = context.createBuffer(2, Math.ceil(rate * 0.7), rate);
  const roll = dice(9);
  for (let side = 0; side < 2; side++) {
    const data = echo.getChannelData(side);
    let soft = 0;
    for (let i = 0; i < data.length; i++) {
      soft += (roll() * 2 - 1 - soft) * 0.18;
      data[i] = soft * Math.exp(-i / rate / 0.16);
    }
  }
  air.buffer = echo;
  low.gain.value = 0.17;
  wet.gain.value = 0.55;
  // Only for the moment when all five sound at once.
  all.threshold.value = -14;
  all.ratio.value = 4;
  low.connect(all);
  low.connect(air).connect(wet).connect(all);
  all.connect(context.destination);
  return low;
}

/** How loud each row is, so that all five sound equally loud, and where it comes from: Mo is on the left. */
const LOUD = [1, 0.62, 0.56, 0.5, 0.78],
  FROM = [-0.45, -0.2, 0, 0.2, 0.4];
export function play(
  out: AudioNode,
  buffer: AudioBuffer,
  when: number,
  { loud = 1, from = 0, rate = 1 } = {},
) {
  const { context } = out;
  const [source, gain, side] = [
    context.createBufferSource(),
    context.createGain(),
    context.createStereoPanner(),
  ];
  source.buffer = buffer;
  source.playbackRate.value = rate;
  gain.gain.value = loud;
  side.pan.value = from;
  source.connect(gain).connect(side).connect(out);
  source.start(when);
}
export const pluck = (out: AudioNode, notes: AudioBuffer[], row: number, when: number) =>
  play(out, notes[row], when, { loud: LOUD[row], from: FROM[row] });

export class Sound {
  private out: GainNode | null = null;
  private notes: AudioBuffer[] = [];
  private wood!: AudioBuffer;
  private quiet_ = false;

  constructor() {
    try {
      this.quiet_ = localStorage.getItem(KEY) === 'yes';
    } catch {
      // Without a memory it starts with sound.
    }
  }
  get quiet() {
    return this.quiet_;
  }
  set quiet(quiet: boolean) {
    this.quiet_ = quiet;
    try {
      localStorage.setItem(KEY, quiet ? 'yes' : 'no');
    } catch {
      // Then it only lasts for this visit.
    }
  }
  /** Whether anybody can hear it. */
  get awake() {
    return !this.quiet && this.out?.context.state === 'running';
  }
  /** Only while a hand is doing something: nobody hears anything before that, whatever the browser would allow. */
  async wake() {
    if (this.quiet) return;
    if (!this.out) {
      if (!('AudioContext' in window)) return;
      const context = new AudioContext({ latencyHint: 'interactive' });
      this.out = clearing(context);
      this.notes = NOTES.map((_, row) => tongue(context, row));
      this.wood = tok(context);
    }
    const context = this.out.context as AudioContext;
    if (context.state !== 'running') await context.resume().catch(() => {});
  }
  private when(ago: number) {
    return this.out!.context.currentTime + Math.max(0, LATE - ago);
  }
  /** A tongue that slipped off its acorn `ago` seconds before this picture. */
  pluck(row: number, ago: number) {
    if (this.awake) pluck(this.out!, this.notes, row, this.when(ago));
  }
  tok(loud = 0.5) {
    if (this.awake) play(this.out!, this.wood, this.when(0), { loud });
  }
}
