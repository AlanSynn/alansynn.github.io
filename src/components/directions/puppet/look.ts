// Colours, buttons and the pattern a performance leaves in the wool.
import { COUNT, PATTERN, ROWS, Yarn, stitches } from './sock';
import type { Puppet } from './body';

export type Colour = [number, number, number];
export const linear = (hex: string) =>
  [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as Colour;

export interface View {
  width: number;
  height: number;
  dpr: number;
  /** CSS pixels per world unit at the drawer front. */
  unit: number;
  eye: { x: number; y: number; z: number };
  /** Where the camera's axis meets the canvas, in CSS pixels from the top left. */
  axis: { x: number; y: number };
}
export interface Scene {
  socks: { puppet: Puppet; tint: Tint }[];
  wood: Colour;
  shade: Colour;
  knob: Colour;
  knobs: number[];
  knobHeight: number;
  /** Half the width of the lit region. */
  reach: number;
  /** Light bounced from the wall above and the drawer below. */
  sky: Colour;
  floor: Colour;
}

export interface Wool {
  body: string;
  contrast: string;
  trim: string;
  /** The two yarns that carry a performance: moving, and speaking. */
  move: string;
  speak: string;
  hair: string;
  mouth: string;
  tongue: string;
  buttons: [string, string];
}

/** One row of a performance: how wide the pattern grows, and whether the mouth was open. */
export interface Row {
  wide: number;
  speak: boolean;
}

/** The colour of every stitch. Changing a row makes its stitches stand up for a moment. */
export class Tint {
  readonly data = new Float32Array(COUNT * 4);
  version = 0;
  readonly hair: Colour;
  readonly mouth: Colour;
  readonly tongue: Colour;
  readonly buttons: Colour[];
  private readonly yarn: Record<'body' | 'contrast' | 'trim' | 'move' | 'speak', Colour>;
  private readonly fresh = new Float32Array(ROWS + 8);

  constructor(readonly wool: Wool) {
    this.yarn = {
      body: linear(wool.body),
      contrast: linear(wool.contrast),
      trim: linear(wool.trim),
      move: linear(wool.move),
      speak: linear(wool.speak),
    };
    this.hair = linear(wool.hair);
    this.mouth = linear(wool.mouth);
    this.tongue = linear(wool.tongue);
    this.buttons = wool.buttons.map(linear);
    this.plain();
  }

  plain() {
    for (let i = 0; i < COUNT; i++) this.dye(i, this.own(i));
    this.fresh.fill(0);
    this.version++;
  }
  private own(i: number) {
    const { yarn } = stitches[i];
    return yarn === Yarn.Contrast
      ? this.yarn.contrast
      : yarn === Yarn.Trim
        ? this.yarn.trim
        : this.yarn.body;
  }
  private dye(i: number, colour: Colour) {
    this.data.set(colour, i * 4);
  }

  /** Knit one row again. A null row goes back to plain wool. */
  knit(row: number, made: Row | null, lively = true) {
    for (let i = 0; i < COUNT; i++) {
      const s = stitches[i];
      if (s.row !== row || s.yarn !== Yarn.Body || s.column < 0) continue;
      this.dye(
        i,
        made && inPattern(s.column, made)
          ? this.yarn[made.speak ? 'speak' : 'move']
          : this.yarn.body,
      );
    }
    if (lively) this.fresh[row] = 1;
    this.version++;
  }
  /** Let new stitches settle. Returns false once nothing moves. */
  settle(seconds: number) {
    let busy = false;
    for (let row = PATTERN.from; row <= PATTERN.to; row++) {
      if (!this.fresh[row]) continue;
      busy = true;
      this.fresh[row] = Math.max(0, this.fresh[row] - seconds * 3.2);
    }
    if (!busy) return false;
    for (let i = 0; i < COUNT; i++) this.data[i * 4 + 3] = this.fresh[stitches[i].row] ** 2;
    this.version++;
    return true;
  }
}

/** Each repeat is eight stitches wide and grows from its middle, so a row never needs more than two yarns. */
export function inPattern(column: number, { wide }: Row) {
  const at = column % PATTERN.repeat;
  const off = at < PATTERN.repeat / 2 ? PATTERN.repeat / 2 - 1 - at : at - PATTERN.repeat / 2;
  return off < wide;
}

// A button: radius, height, and the direction the surface faces.
const bend = (from: number, to: number, r: number, cr: number, cz: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [cr + r * Math.cos(a), cz + r * Math.sin(a), Math.cos(a), Math.sin(a)];
  });
export const button = {
  profile: [
    [0, 0.02, 0, 1],
    [0.42, 0.02, 0, 1],
    [0.56, 0.045, -0.4, 0.9],
    ...bend(Math.PI * 0.82, -0.5, 0.17, 0.83, 0.05, 9),
    [0.86, -0.12, 0.2, -1],
    [0, -0.12, 0, -1],
  ],
  sizes: [0.175, 0.132],
  holes: [4, 2],
};

const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const thread = linear('#1d1d1f');
/** The loose threads that hold each button, written in the layout of one strand of yarn each. */
export function tangle(buttons: Float32Array, out: Float32Array, start: number, size: number) {
  let o = start;
  for (let i = 0; i < 2; i++) {
    const b = Array.from(buttons.subarray(i * 9, i * 9 + 9));
    const at = b.slice(0, 3),
      n = b.slice(3, 6),
      up = b.slice(6, 9);
    const side = cross(up, n);
    const r = button.sizes[i];
    for (let k = 0; k < 2; k++) {
      // Four holes make a cross; two holes take the thread twice.
      const a = button.holes[i] === 4 ? Math.PI / 4 + (k * Math.PI) / 2 : 0;
      const shift = button.holes[i] === 4 ? 0 : (k - 0.5) * 0.12;
      const put = (along: number, lift: number) =>
        at.map(
          (v, c) =>
            v +
            r *
              (side[c] * (Math.cos(a) * along * 0.27) +
                up[c] * (Math.sin(a) * along * 0.27 + shift) +
                n[c] * lift),
        );
      out.set(
        [...put(-1, -0.02), ...put(0, 0.24 + k * 0.08), ...put(1, -0.02), ...thread, r * 0.055],
        o,
      );
      o += size;
    }
  }
}
