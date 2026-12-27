// Gives a drawing a third dimension and a coat. Every piece of it is a ball or a limb that is as thick as the line is wide
// there, so what comes out has the outline that somebody drew.
import { clamp, ease, mix, type V3 } from '../stage/math';
import { STRIDE, Sculpture, thing, type Creature, type Part } from '../stage/sculpt';
import type { Ball, Dot, Figure } from './shape';

/** The colours of a coat: at the roots, at the tips. */
export type Dye = [string, string];
export interface Order {
  figure: Figure;
  dye: Dye;
  hairs: number;
  /** Two eyes and a mouth, when somebody has moved them. The hair is short around them. */
  marks?: Dot[];
}
export interface Made {
  creature: Creature;
  /** Where the bones turn in the resting body: the joints, two eyes and a mouth. */
  bones: { at: V3; parent: number }[];
  /** Which bones every point of the edge belongs to. */
  held: { bones: number[]; weights: number[] }[];
  /** How thick the body is at each joint. */
  deep: number[];
}

const rgb = (hex: string): V3 => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as V3;
/** Thin pieces are round. The thicker a piece, the flatter it is, like a cushion. */
const cushion = (r: number) => 1 / Math.sqrt(1 + (r / 0.44) ** 2);
export const EYE = (r: number) => clamp(0.155 * r, 0.02, 0.05);
const FACE = { eyes: [0.36, 0.1], mouth: -0.24 } as const;

/** One straight piece: from the edge of the piece it grows out of to its own middle. */
interface Limb {
  a: Dot;
  /** Its direction and its length. */
  way: Dot;
  long: number;
  r: [number, number];
  thin: [number, number];
}
/** Where a joint sits between two pieces: in the neck, or where the thinner one leaves the thicker one. */
function hinge(p: Ball, b: Ball): number {
  const d = Math.hypot(b.at[0] - p.at[0], b.at[1] - p.at[1]) || 1e-4;
  return clamp(Math.min(p.r / (p.r + b.r), (0.9 * p.r + 0.5 * b.r) / d), 0.05, 0.95);
}
/** How thick the body is on the way from one piece to the next, `x` from the middle of the first. */
function profile(p: Ball, b: Ball, d: number) {
  const neck = Math.min(b.neck, p.r * 0.999);
  const edge = Math.sqrt(p.r * p.r - neck * neck);
  return (x: number) =>
    x <= edge
      ? Math.sqrt(p.r * p.r - x * x)
      : mix(neck, b.r, clamp((x - edge) / Math.max(d - edge, 1e-3), 0, 1));
}

const CELL = 0.08;
export class Plush extends Sculpture {
  private readonly limbs: Limb[] = [];
  private readonly low: Dot;
  private readonly wide: number;
  private readonly near: { all: Limb[]; far: number }[] = [];
  private readonly dye: [V3, V3];
  private readonly edges: {
    from: Ball;
    way: Dot;
    long: number;
    bones: [number, number];
    turn: number;
    soft: number;
    blend: number;
    thick: (x: number) => number;
    /** 1 for a thin limb, 0 for a part of the body. */
    limb: number;
  }[];
  readonly face: Ball;
  /** Two eyes and a mouth. */
  readonly marks: Dot[];

  constructor(
    readonly figure: Figure,
    [root, tip]: Dye,
    marks?: Dot[],
  ) {
    super([]);
    this.dye = [rgb(root), rgb(tip)];
    const { balls, joints, box } = figure;
    for (const b of balls) {
      const p = balls[b.parent];
      if (p) {
        // The end of a limb is a ball already.
        const d = Math.hypot(b.at[0] - p.at[0], b.at[1] - p.at[1]);
        const way: Dot = [(b.at[0] - p.at[0]) / d, (b.at[1] - p.at[1]) / d];
        const neck = Math.min(b.neck, p.r * 0.999);
        const from = Math.sqrt(p.r * p.r - neck * neck) * 0.9;
        if (from < d) {
          this.limbs.push({
            a: [p.at[0] + way[0] * from, p.at[1] + way[1] * from],
            way,
            long: d - from,
            r: [neck, b.r],
            thin: [cushion(neck), cushion(b.r)],
          });
          continue;
        }
      }
      this.limbs.push({ a: b.at, way: [1, 0], long: 0, r: [b.r, b.r], thin: [cushion(b.r), 1] });
    }
    // Which pieces matter in each square of the drawing.
    this.low = [box[0] - 0.5, -0.5];
    this.wide = Math.ceil((box[1] - box[0] + 1) / CELL);
    const high = Math.ceil((box[2] + 1) / CELL);
    for (let j = 0; j < high; j++)
      for (let i = 0; i < this.wide; i++) {
        const at: Dot = [this.low[0] + (i + 0.5) * CELL, this.low[1] + (j + 0.5) * CELL];
        const off = this.limbs.map((l) => {
          const [x, y] = [at[0] - l.a[0], at[1] - l.a[1]];
          const h = clamp(x * l.way[0] + y * l.way[1], 0, l.long);
          return (
            Math.hypot(x - l.way[0] * h, y - l.way[1] * h) -
            mix(l.r[0], l.r[1], l.long ? h / l.long : 0)
          );
        });
        const far = Math.min(...off);
        this.near.push({
          all: this.limbs.filter((_, k) => off[k] < Math.min(0.17, far + 0.28)),
          far,
        });
      }
    this.edges = joints.slice(1).map((b, i) => {
      const p = joints[b.parent];
      const long = Math.hypot(b.at[0] - p.at[0], b.at[1] - p.at[1]);
      return {
        from: p,
        way: [(b.at[0] - p.at[0]) / long, (b.at[1] - p.at[1]) / long],
        long,
        bones: [b.parent, i + 1],
        turn: hinge(p, b) * long,
        soft: 0.012 + 0.2 * Math.min(p.r, b.r),
        blend: clamp(0.8 * Math.min(p.r, b.r), 0.02, 0.45 * long),
        thick: profile(p, b, long),
        limb: clamp((0.56 - Math.min(p.r, b.r) / joints[0].r) / 0.2, 0, 1),
      };
    });
    const face = (this.face = joints[figure.face]);
    const [ex, ey] = FACE.eyes;
    this.marks =
      marks ??
      [
        [-ex, ey],
        [ex, ey],
        [0, FACE.mouth],
      ].map(([u, v]) => [face.at[0] + u * face.r, face.at[1] + v * face.r]);
  }

  override distance([x, y, z]: V3) {
    const [i, j] = [(x - this.low[0]) / CELL, (y - this.low[1]) / CELL].map(Math.floor);
    const square = this.near[clamp(j, 0, 1e4) * this.wide + clamp(i, 0, this.wide - 1)];
    if (!square) return 0.5;
    if (!square.all.length) return Math.hypot(square.far, Math.max(0, Math.abs(z) - 0.1));
    let least = 1e3;
    const each = square.all.map((l) => {
      const [u, v] = [x - l.a[0], y - l.a[1]];
      const h = l.long ? clamp((u * l.way[0] + v * l.way[1]) / l.long, 0, 1) : 0;
      const thin = l.thin[0] + (l.thin[1] - l.thin[0]) * (l.long ? h : 0);
      const e =
        (Math.hypot(u - l.way[0] * h * l.long, v - l.way[1] * h * l.long, z / thin) -
          (l.r[0] + (l.r[1] - l.r[0]) * h)) *
        (0.5 + 0.5 * thin);
      if (e < least) least = e;
      return e;
    });
    // Where pieces meet, they melt into each other.
    let sum = 0;
    for (const e of each) if (e - least < 0.08) sum += Math.exp((least - e) / 0.013);
    return least - 0.013 * Math.log(sum);
  }

  /** Which bones a place on the body belongs to. */
  private hold(x: number, y: number) {
    const weights = new Map<number, number>([[0, this.edges.length ? 0 : 1]]);
    const along_: Dot = [0, 0];
    let total = 0;
    const each = this.edges.map((e) => {
      const [u, v] = [x - e.from.at[0], y - e.from.at[1]];
      const h = clamp(u * e.way[0] + v * e.way[1], 0, e.long);
      return { h, off: Math.hypot(u - e.way[0] * h, v - e.way[1] * h) - e.thick(h) };
    });
    const least = Math.min(...each.map(({ off }) => off));
    each.forEach(({ h, off }, i) => {
      const e = this.edges[i];
      const w = Math.exp((least - off) / e.soft);
      if (w < 0.004) return;
      const k = ease(e.turn - e.blend, e.turn + e.blend, h);
      weights.set(e.bones[0], (weights.get(e.bones[0]) ?? 0) + w * (1 - k));
      weights.set(e.bones[1], (weights.get(e.bones[1]) ?? 0) + w * k);
      const out = w * e.limb * (e.bones[0] ? 1 : k);
      along_[0] += e.way[0] * out;
      along_[1] += e.way[1] * out;
      total += w;
    });
    const four = [...weights].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const sum = four.reduce((a, [, w]) => a + w, 0) || 1;
    while (four.length < 4) four.push([0, 0]);
    return {
      bones: four.map(([bone]) => bone),
      weights: four.map(([, w]) => Math.round((w / sum) * 255)),
      way: [along_[0] / (total || 1), along_[1] / (total || 1)] as Dot,
    };
  }
  held(line: Dot[]) {
    return line.map(([x, y]) => {
      const { bones, weights } = this.hold(x, y);
      return { bones, weights: weights.map((w) => w / 255) };
    });
  }

  override spot(p: V3) {
    const [x, y, z] = p;
    const { bones, weights, way } = this.hold(x, y);
    const { face, marks } = this;
    // How thick the body is here says how long the hair is.
    let r = 0;
    for (const b of this.figure.balls)
      if (Math.hypot(x - b.at[0], y - b.at[1]) < b.r * 1.1) r = Math.max(r, b.r);
    let hair = clamp(0.021 + 0.085 * r, 0.02, 0.058);
    // It lies towards the tips of the limbs, falls down on a body, and grows away from the middle of a face.
    let lie: V3 = [way[0], way[1] - (1 - Math.hypot(...way)) * 1.1 - 0.12, 0.1];
    const front = z > 0 ? ease(0.75, 0.3, this.off(x, y)) : 0;
    if (front) {
      const [u, v] = [0, 1].map(
        (k) => ([x, y][k] - marks.reduce((sum, m) => sum + m[k] / 3, 0)) / face.r,
      );
      lie = [mix(lie[0], u * 1.4, front), mix(lie[1], v * 1.4 - 0.1, front), mix(lie[2], 0, front)];
      hair *= mix(1, 0.62, front);
    }
    return { bones, weights, root: this.dye[0], tip: this.dye[1], hair, lie };
  }

  /** How far a place is from the nearest eye or mouth, if the head measures 1. */
  off(x: number, y: number) {
    return Math.min(...this.marks.map(([u, v]) => Math.hypot(x - u, y - v))) / this.face.r;
  }

  /** The front of the body behind a place in the picture. */
  front(x: number, y: number) {
    let [inside, outside] = [0, 1.2];
    if (this.distance([x, y, 0]) > 0) return 0;
    for (let i = 0; i < 18; i++) {
      const z = (inside + outside) / 2;
      if (this.distance([x, y, z]) < 0) inside = z;
      else outside = z;
    }
    return inside;
  }
}

/** The same coat in other colours. Every hair keeps its own shade. */
export function dyed({ mesh, hair, things }: Creature, dye: Dye): Creature {
  const [root, tip] = dye.map(rgb);
  const bytes = new Uint8Array(hair.data);
  for (let i = 0; i < hair.count; i++) {
    const o = i * STRIDE;
    const shade = 0.9 + 0.2 * ((i * 0.618034) % 1);
    for (let k = 0; k < 3; k++) {
      bytes[o + 28 + k] = Math.min(255, root[k] * shade);
      bytes[o + 32 + k] = Math.min(255, tip[k] * shade);
    }
  }
  for (let i = 0; i < mesh.tint.length; i += 4)
    for (let k = 0; k < 3; k++) mesh.tint[i + k] = mix(root[k], tip[k], 0.4);
  return { mesh, hair, things };
}

export function sew({ figure, dye, hairs, marks }: Order): Made {
  const body = new Plush(figure, dye, marks);
  const { joints, box, balls } = figure;
  const thick = Math.max(...balls.map(({ r }) => r * cushion(r))) + 0.06;
  const cell = clamp(Math.max(box[1] - box[0], box[2]) / 58, 0.017, 0.03);
  const mesh = body.mesh(
    [box[0] - 0.08, -0.08, -thick],
    [box[1] + 0.08, box[2] + 0.08, thick],
    cell,
  );
  const { face } = body;
  const eye = EYE(face.r);
  const n = joints.length;
  // The eyes and the mouth are made in one place and moved by their own bones.
  const places = new Plush(figure, dye).marks.map(([x, y], i): V3 => [
    x,
    y,
    body.front(x, y) + (i < 2 ? eye * 0.45 : 0.012),
  ]);
  const wide = clamp(0.034 * face.r, 0.0055, 0.0125);
  const hair = body.grow(mesh, hairs, 0.055, 7, (p) => {
    const near = p[2] > 0 && body.off(p[0], p[1]) < 0.55;
    return [near ? 0.4 : 0.48, near ? 1.3 : 1, 1];
  });
  return {
    creature: {
      mesh,
      hair,
      things: [
        ...[0, 1].map((k) =>
          thing(
            [
              {
                bones: [n + k, n + k],
                from: places[k],
                size: [eye * 0.76, eye, eye * 0.62],
                tip: '#1c0d0a',
              },
            ],
            eye * 0.19,
            'eye',
          ),
        ),
        thing(
          [-4, -3, -2, -1, 0, 1, 2, 3].map((i) => {
            const point = (k: number): V3 => {
              const x = places[2][0] + k * wide;
              const y = places[2][1] + 0.09 * wide * k * k;
              return [x, y, body.front(x, y) + 0.015];
            };
            return {
              bones: [n + 2, n + 2] as Part['bones'],
              from: point(i),
              to: point(i + 1),
              size: [wide * 0.5, wide * 0.5],
              tip: '#3d1210',
            };
          }),
          wide * 0.26,
          'thread',
        ),
      ],
    },
    bones: [
      ...joints.map((b, i): { at: V3; parent: number } => {
        if (!i) return { at: [b.at[0], b.at[1], 0], parent: -1 };
        const p = joints[b.parent];
        const t = hinge(p, b);
        return { at: [mix(p.at[0], b.at[0], t), mix(p.at[1], b.at[1], t), 0], parent: b.parent };
      }),
      ...places.map((at) => ({ at, parent: figure.face })),
    ],
    held: body.held(figure.rim),
    deep: joints.map((b) => b.r * cushion(b.r)),
  };
}
