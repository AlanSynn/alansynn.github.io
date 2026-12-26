// A carpenter's pencil on plaster. Everything it writes is drawn stroke by stroke.

type Point = [number, number];

// Numerals and the few letters the wall needs, written by hand in a box one unit wide and tall
const letters: Record<string, { wide: number; strokes: Point[][] }> = {
  '0': {
    wide: 0.66,
    strokes: [
      [
        [0.56, 0.03],
        [0.24, 0.14],
        [0.08, 0.5],
        [0.22, 0.88],
        [0.5, 0.98],
        [0.8, 0.84],
        [0.92, 0.48],
        [0.76, 0.13],
        [0.46, 0.03],
        [0.3, 0.1],
      ],
    ],
  },
  '1': {
    wide: 0.46,
    strokes: [
      [
        [0.16, 0.26],
        [0.56, 0.02],
        [0.53, 0.5],
        [0.52, 0.99],
      ],
    ],
  },
  '2': {
    wide: 0.68,
    strokes: [
      [
        [0.12, 0.26],
        [0.3, 0.05],
        [0.64, 0.03],
        [0.82, 0.25],
        [0.68, 0.52],
        [0.34, 0.8],
        [0.08, 0.97],
        [0.45, 0.92],
        [0.94, 0.97],
      ],
    ],
  },
  '3': {
    wide: 0.64,
    strokes: [
      [
        [0.15, 0.1],
        [0.5, 0.01],
        [0.82, 0.17],
        [0.7, 0.4],
        [0.4, 0.47],
        [0.75, 0.55],
        [0.86, 0.78],
        [0.6, 0.97],
        [0.28, 0.96],
        [0.08, 0.82],
      ],
    ],
  },
  '4': {
    wide: 0.7,
    strokes: [
      [
        [0.58, 0.02],
        [0.34, 0.36],
        [0.06, 0.65],
        [0.5, 0.66],
        [0.96, 0.62],
      ],
      [
        [0.7, 0.36],
        [0.66, 0.7],
        [0.63, 1.02],
      ],
    ],
  },
  '5': {
    wide: 0.66,
    strokes: [
      [
        [0.24, 0.05],
        [0.2, 0.25],
        [0.16, 0.45],
        [0.46, 0.39],
        [0.8, 0.54],
        [0.82, 0.8],
        [0.54, 0.98],
        [0.1, 0.92],
      ],
      [
        [0.24, 0.05],
        [0.56, 0.05],
        [0.9, 0.0],
      ],
    ],
  },
  '6': {
    wide: 0.64,
    strokes: [
      [
        [0.74, 0.02],
        [0.36, 0.25],
        [0.12, 0.6],
        [0.2, 0.9],
        [0.5, 0.99],
        [0.82, 0.82],
        [0.78, 0.58],
        [0.5, 0.5],
        [0.2, 0.68],
      ],
    ],
  },
  '7': {
    wide: 0.64,
    strokes: [
      [
        [0.08, 0.06],
        [0.5, 0.07],
        [0.93, 0.03],
        [0.66, 0.4],
        [0.46, 0.7],
        [0.38, 1.0],
      ],
    ],
  },
  '8': {
    wide: 0.66,
    strokes: [
      [
        [0.74, 0.14],
        [0.46, 0.02],
        [0.22, 0.18],
        [0.38, 0.4],
        [0.7, 0.58],
        [0.82, 0.8],
        [0.54, 0.99],
        [0.2, 0.88],
        [0.22, 0.65],
        [0.55, 0.42],
        [0.76, 0.22],
        [0.68, 0.08],
      ],
    ],
  },
  '9': {
    wide: 0.64,
    strokes: [
      [
        [0.82, 0.2],
        [0.5, 0.03],
        [0.2, 0.18],
        [0.2, 0.42],
        [0.5, 0.5],
        [0.78, 0.32],
        [0.84, 0.14],
        [0.78, 0.55],
        [0.64, 1.0],
      ],
    ],
  },
  '.': {
    wide: 0.3,
    strokes: [
      [
        [0.4, 0.93],
        [0.5, 0.97],
      ],
    ],
  },
  c: {
    wide: 0.5,
    strokes: [
      [
        [0.88, 0.52],
        [0.54, 0.43],
        [0.2, 0.62],
        [0.24, 0.88],
        [0.54, 0.99],
        [0.92, 0.86],
      ],
    ],
  },
  m: {
    wide: 0.84,
    strokes: [
      [
        [0.08, 0.46],
        [0.1, 0.98],
        [0.14, 0.62],
        [0.32, 0.46],
        [0.47, 0.58],
        [0.47, 0.97],
        [0.52, 0.62],
        [0.7, 0.46],
        [0.87, 0.58],
        [0.9, 0.98],
      ],
    ],
  },
  s: {
    wide: 0.5,
    strokes: [
      [
        [0.84, 0.5],
        [0.5, 0.42],
        [0.26, 0.54],
        [0.5, 0.7],
        [0.78, 0.83],
        [0.52, 0.99],
        [0.16, 0.92],
      ],
    ],
  },
  '?': {
    wide: 0.6,
    strokes: [
      [
        [0.16, 0.22],
        [0.46, 0.02],
        [0.82, 0.2],
        [0.68, 0.42],
        [0.48, 0.56],
        [0.47, 0.74],
      ],
      [
        [0.45, 0.93],
        [0.49, 0.98],
      ],
    ],
  },
  ' ': { wide: 0.3, strokes: [] },
};

/** A smooth line through the points, with the small wobble of a hand. */
function smooth(points: Point[], step: number, wobble: number): Point[] {
  const p = [points[0], ...points, points.at(-1)!],
    out: Point[] = [];
  for (let i = 1; i < p.length - 2; i++) {
    const [a, b, c, d] = [p[i - 1], p[i], p[i + 1], p[i + 2]],
      n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const t = k / n,
        at = (j: 0 | 1) =>
          0.5 *
          (2 * b[j] +
            (c[j] - a[j]) * t +
            (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
            (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      out.push([at(0) + (Math.random() - 0.5) * wobble, at(1) + (Math.random() - 0.5) * wobble]);
    }
  }
  return out;
}

export class Pencil {
  readonly canvas = document.createElement('canvas');
  private g = this.canvas.getContext('2d')!;
  private lines: {
    points: Point[];
    width: number;
    dark: number;
    from: number;
    speed: number;
    drawn: number;
  }[] = [];
  private clock = 0;
  private free = 0; // when the hand has finished what it was given
  private changed = true;

  /** A sheet covering `box`: left, top, width and height in centimetres. */
  lay(box: [number, number, number, number], res: number) {
    this.canvas.width = Math.round(box[2] * res);
    this.canvas.height = Math.round(box[3] * res);
    this.g.setTransform(res, 0, 0, res, -box[0] * res, -box[1] * res);
    this.g.lineCap = 'round';
    this.changed = true;
    for (const l of this.lines) l.drawn = 0; // whatever is there gets written again at the new size
  }
  /** A line through `points`. `now` skips the wait for whatever else is being written. */
  line(
    points: Point[],
    { width = 0.13, dark = 0.85, speed = 55, now = false, wobble = 0.035 } = {},
  ) {
    const path = smooth(points, 0.14, wobble),
      from = now ? this.clock : Math.max(this.clock, this.free);
    this.lines.push({ points: path, width, dark, from, speed, drawn: 0 });
    if (!now) this.free = from + (path.length * 0.14) / speed + 0.03;
  }
  /** Write from the left at x with the top of the numerals at y. Gives back where it ends. */
  write(text: string, x: number, y: number, tall: number, options = {}) {
    for (const letter of text) {
      const { wide, strokes } = letters[letter];
      const w = wide * tall,
        lean = 0.14 * tall;
      for (const s of strokes)
        this.line(
          s.map(([u, v]) => [x + u * w + (1 - v) * lean, y + v * tall] as Point),
          { width: 0.06 + tall * 0.034, ...options },
        );
      x += w + 0.1 * tall;
    }
    return x;
  }
  clear() {
    this.lines = [];
    this.free = this.clock;
    this.g.save();
    this.g.setTransform(1, 0, 0, 1, 0, 0);
    this.g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.g.restore();
    this.changed = true;
  }
  /** Take back the newest line. */
  undo() {
    const lines = this.lines.slice(0, -1),
      { clock } = this;
    this.clear();
    this.lines = lines;
    this.clock = clock;
    for (const l of lines) l.drawn = 0;
  }
  get busy() {
    return this.lines.some((l) => l.drawn < l.points.length - 1);
  }
  /** Write as much as `seconds` allows. True when the sheet looks different. */
  tick(seconds: number) {
    const { g } = this;
    this.clock += seconds;
    for (const l of this.lines) {
      const until = Math.min(
        l.points.length - 1,
        Math.floor(((this.clock - l.from) * l.speed) / 0.14),
      );
      if (until <= l.drawn) continue;
      g.strokeStyle = `rgb(255 255 255 / ${l.dark})`;
      for (let i = l.drawn; i < until; i++) {
        g.lineWidth = l.width * (0.82 + 0.3 * Math.sin(i * 0.31 + l.from)); // the pressure of a hand
        g.beginPath();
        g.moveTo(...l.points[i]);
        g.lineTo(...l.points[i + 1]);
        g.stroke();
      }
      l.drawn = until;
      this.changed = true;
    }
    const { changed } = this;
    this.changed = false;
    return changed;
  }
}

/** A column of guesses. Each is crossed out when a better one comes. */
export class Ledger {
  private row = -1;
  private end = 0;
  constructor(
    private pencil: Pencil,
    private x: number,
    private y: number,
    private tall: number,
  ) {}
  put(text: string) {
    const { pencil, x, tall } = this,
      high = tall * 1.48,
      y = this.y + this.row * high + tall * 0.55;
    if (this.row >= 0)
      pencil.line(
        [
          [x - 0.3, y + 0.35],
          [x + (this.end - x) * 0.4, y - 0.1],
          [this.end - 0.1, y + 0.05],
        ],
        { width: 0.17 },
      );
    this.row++;
    this.end = pencil.write(text, x, this.y + this.row * high, tall);
  }
  /** A tick beside the last one: the world agrees. */
  tick() {
    const x = this.end + 0.5,
      y = this.y + this.row * this.tall * 1.48;
    this.pencil.line(
      [
        [x, y + this.tall * 0.55],
        [x + 0.6, y + this.tall * 0.95],
        [x + 2, y - 0.1],
      ],
      { width: 0.22 },
    );
  }
  get rows() {
    return this.row + 1;
  }
}
