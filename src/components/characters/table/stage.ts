// The bench in the round: puts the board, the wheels and Bori in front of the renderer.

import {
  BORI,
  EAR,
  FLOP,
  HEAD,
  LANE,
  MIDDLE,
  NECK,
  OTHER,
  PARTS,
  SHELF,
  SHOULDER,
  WHEEL,
  eye,
  eyes,
  fold,
  hub,
  loop,
  mouth,
  pieces,
  pin,
  rod,
  snap,
  strap,
  type Body,
  type Part,
  type Pieces,
  type Pose,
} from './bori';
import { REST, type Track } from './line';
import {
  BARE,
  BOARD,
  BRAND,
  Bench,
  DUST,
  INK,
  LEATHER,
  METAL,
  STAINED,
  STAMP,
  TABLE,
  WALL,
  multiply,
  place,
  type Item,
  type Matrix,
  type Solid,
  type Vec,
  type View,
} from './render';
import { pillow, plank, rise, type Mesh } from './shapes';

const CREAM: Vec = [0.9, 0.74, 0.52],
  COBALT: Vec = [0.022, 0.075, 0.52],
  BRASS: Vec = [0.95, 0.72, 0.38],
  GOLD: Vec = [0.98, 0.72, 0.3],
  STEEL: Vec = [0.62, 0.63, 0.64],
  BIRCH: Vec = [0.8, 0.6, 0.38],
  SHAVING: Vec = [0.93, 0.76, 0.5],
  BLACK: Vec = [0.012, 0.009, 0.008];
export const linear = (hex: string): Vec =>
  [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as Vec;

export interface Scene {
  track: Track;
  shift: number;
  wheels: Record<Part, number>;
  up: Record<Part, number>;
  pose: Pose;
  view: View;
  chips: { x: number; y: number; z: number; turn: number; size: number }[];
}
/** Draws on a strip of STAMP millimetres, with y down. */
export type Mark = (g: CanvasRenderingContext2D, width: number, height: number) => void;
export interface Show {
  shape(body: Body): void;
  mark(row: number, draw: Mark): void;
  size(width: number, height: number, share: number): void;
  draw(scene: Scene): void;
}
interface Thing {
  mesh: Solid;
  kind: number;
  tint: Vec;
  gloss: number;
}
const THICK = 9,
  EDGE = 0.9,
  STRIDE = 10,
  WALL_AT = -92;

export class Stage implements Show {
  private bench: Bench;
  private things: Record<string, Thing> = {};
  private still: Item[] = [];
  private stamp = document.createElement('canvas');
  private board: Solid;
  private laid = new Float32Array(0);
  private columns = 0;
  private dust: Solid | null = null;
  private shapes: Pieces = pieces(BORI);
  private body = BORI;
  private rods = {} as Record<Part, Solid>;
  private at = {} as Record<Part, number>;

  constructor(readonly canvas: HTMLCanvasElement) {
    const bench = (this.bench = new Bench(canvas)),
      wood = (tint: Vec, gloss = 0.55) => ({ kind: BARE, tint, gloss });
    bench.sunward = [-0.561, 0.351, 0.75];
    this.add('eye', eye(), INK, BLACK, 0.16);
    this.add('mouth', mouth(), INK, BLACK, 0.4);
    this.add('pin', pin(), METAL, BRASS, 0.24);
    this.add('snap', snap(), METAL, GOLD, 0.2);
    this.add('loop', loop(), METAL, GOLD, 0.25);
    for (const p of PARTS) this.add('wheel-' + p, hub(WHEEL[p]), METAL, BRASS, 0.25);
    const long: [number, number] = [-1400, 1400];
    const fixed: [Mesh, object][] = [
      [plank(long, [0, 9], [10.5, 19]), wood(BIRCH)],
      [plank(long, [0, 9], [-19, -10.5]), wood(BIRCH)],
      [plank([-96, 96], [SHELF - 17, SHELF], [-50, 28], 1.6), wood(BIRCH)],
      [plank([-92, -75], [0, SHELF - 17], [-42, -25]), wood(BIRCH)],
      [plank([75, 92], [0, SHELF - 17], [-42, -25]), wood(BIRCH)],
      [
        flat(
          [
            [-3000, 0, 900],
            [3000, 0, 900],
            [3000, 0, WALL_AT],
            [-3000, 0, WALL_AT],
          ],
          [0, 1, 0],
        ),
        { kind: TABLE, tint: [0.72, 0.52, 0.33], gloss: 0.5 },
      ],
      [
        flat(
          [
            [-3000, -200, WALL_AT],
            [3000, -200, WALL_AT],
            [3000, 1600, WALL_AT],
            [-3000, 1600, WALL_AT],
          ],
          [0, 0, 1],
        ),
        { kind: WALL, tint: [0.47, 0.655, 0.675], gloss: 0.9 },
      ],
    ];
    this.still = fixed.map(
      ([mesh, look]) => ({ mesh: bench.solid(mesh), at: place(0, 0), ...look }) as Item,
    );
    const y = SHELF - 17 + 1.6,
      brand = bench.ribbon(2, [[0, 1]]);
    bench.lay(
      brand,
      new Float32Array(
        [-95, 95].flatMap((x, i) =>
          [
            [x, y, 28.06, 0, 0, 1, i, 1, 0, 0],
            [x, y + 14, 28.06, 0, 0, 1, i, 0.8, 0, 0],
          ].flat(),
        ),
      ),
    );
    this.still.push({
      mesh: brand,
      at: place(0, 0),
      kind: BRAND,
      tint: [0.16, 0.08, 0.04],
      gloss: 0.8,
    });
    this.board = bench.ribbon(2, [[0, 1]]);
    this.stamp.width = 2048;
    this.stamp.height = 755;
    this.shape(BORI);
  }
  private add(name: string, mesh: Mesh, kind: number, tint: Vec, gloss: number) {
    this.things[name] = { mesh: this.bench.solid(mesh), kind, tint, gloss };
  }
  shape(body: Body) {
    this.body = body;
    this.shapes = pieces(body);
    const skin = linear(body.tint);
    for (const [name, { outline, thick, flat, pale }] of Object.entries(this.shapes)) {
      const mesh = pillow(outline, thick, flat),
        bag = name === 'bag' || name === 'flap',
        had = this.things[name];
      const look = bag
        ? {
            kind: LEATHER,
            tint: (name === 'bag' ? [0.03, 0.1, 0.62] : [0.034, 0.115, 0.68]) as Vec,
            gloss: 0.51,
          }
        : pale
          ? { kind: BARE, tint: CREAM, gloss: 0.5 }
          : { kind: STAINED, tint: skin, gloss: 0.42 };
      if (had) {
        this.bench.recut(had.mesh, mesh);
        Object.assign(had, look);
      } else this.things[name] = { mesh: this.bench.solid(mesh), ...look };
    }
    if (!this.things.strap) this.add('strap', strap(this.shapes), LEATHER, [0.03, 0.1, 0.62], 0.5);
  }
  /** Words pressed into the wood: rows 0 to 3 are for pieces of board, row 4 is for the bridge. */
  mark(row: number, draw: Mark) {
    const g = this.stamp.getContext('2d')!,
      k = this.stamp.width / STAMP[0],
      h = this.stamp.height / 5;
    g.save();
    g.setTransform(1, 0, 0, 1, 0, row * h);
    g.fillStyle = '#000';
    g.fillRect(0, 0, this.stamp.width, h);
    g.beginPath();
    g.rect(0, 0, this.stamp.width, h);
    g.clip();
    g.setTransform(k, 0, 0, k, 0, row * h);
    g.fillStyle = g.strokeStyle = '#fff';
    draw(g, STAMP[0], STAMP[1]);
    g.restore();
    this.bench.label(this.stamp);
  }
  size(width: number, height: number, share: number) {
    this.canvas.width = Math.round(width * share);
    this.canvas.height = Math.round(height * share);
  }

  private lay({ track, shift, view }: Scene) {
    const from = view.middle[0] - view.width / 2 - 30,
      to = from + view.width + 60,
      n = Math.ceil((to - from) / 1.1),
      { bench } = this;
    if (n > this.columns) {
      this.columns = n + 60;
      this.board = bench.ribbon(this.columns, [
        [0, 1],
        [2, 3],
        [4, 5],
      ]);
      this.laid = new Float32Array(this.columns * 6 * STRIDE);
    }
    const d = this.laid,
      step = (to - from) / (this.columns - 1);
    let k = 0;
    for (let i = 0; i < this.columns; i++) {
      const x = from + i * step,
        X = x + shift,
        h = track.height(X),
        slope = (track.height(X + 0.6) - track.height(X - 0.6)) / 1.2,
        l = Math.hypot(1, slope),
        nx = -slope / l,
        ny = 1 / l,
        { piece, x: u } = track.find(X);
      const put = (y: number, z: number, a: number, b: number, c: number) => {
        d[k] = x;
        d[k + 1] = y;
        d[k + 2] = z;
        d[k + 3] = a;
        d[k + 4] = b;
        d[k + 5] = c;
        d[k + 6] = u;
        d[k + 7] = piece.line.length;
        d[k + 8] = Math.max(0, Math.min(1, (piece.paint - u) / 26));
        d[k + 9] = piece.stamp;
        k += STRIDE;
      };
      put(0, THICK, 0, 0, 1);
      put(h - EDGE, THICK, 0, 0, 1);
      put(h - EDGE, THICK, nx * 0.7, ny * 0.7, 0.72);
      put(h, THICK - EDGE, nx * 0.7, ny * 0.7, 0.72);
      put(h, THICK - EDGE, nx, ny, 0);
      put(h, -THICK, nx, ny, 0);
    }
    bench.lay(this.board, d);
  }
  draw(scene: Scene) {
    const { bench, body, shapes } = this,
      { up, wheels, shift, pose, view, chips } = scene,
      items: Item[] = [...this.still],
      put = (name: string, at: Matrix) => {
        items.push({ ...this.things[name], at });
        return at;
      };
    this.lay(scene);
    items.push({ mesh: this.board, at: place(0, 0), kind: BOARD, tint: COBALT, gloss: 0.46 });
    for (const p of PARTS) {
      const x = wheels[p],
        y = REST + up[p] + WHEEL[p];
      if (this.at[p] !== x) {
        const mesh = rod(p, x);
        if (this.rods[p]) bench.recut(this.rods[p], mesh);
        else this.rods[p] = bench.solid(mesh);
        this.at[p] = x;
      }
      items.push({ mesh: this.rods[p], at: place(0, y), kind: METAL, tint: STEEL, gloss: 0.28 });
      put('wheel-' + p, place(x, y, LANE[p], -(x + shift) / WHEEL[p]));
    }
    // Her body stands a little behind the board, and everything else hangs on it
    const on = (at: Matrix, ...p: Parameters<typeof place>) => multiply(at, place(...p)),
      root = on(place(0, SHELF, -12, pose.lean), 0, -SHELF);
    put('body', on(root, 0, MIDDLE));
    put('strap', on(root, 0, MIDDLE));
    for (const s of [-1, 1]) put('foot', on(root, s * 22, SHELF + 10.5, 10));
    const skull = put('head', on(root, NECK[0], NECK[1], 4, pose.head)),
      h = shapes.head,
      face = (x: number, y: number) => rise(h.outline, h.thick, h.flat, x, y);
    put('muzzle', on(skull, HEAD[0], HEAD[1] - 15, face(HEAD[0], HEAD[1] - 15) - 4.2));
    put('mouth', on(skull, HEAD[0], HEAD[1] - 13.5, face(HEAD[0], HEAD[1] - 15) + 3.1));
    for (const [x, y] of eyes(body)) put('eye', on(skull, x, y, face(x, y) - 0.6));
    const ear = put('ear', on(skull, EAR[0], EAR[1], -13, pose.ear - pose.head));
    put('inner', on(ear, 0, 0, 4.6));
    const stem = put('stem', on(skull, FLOP[0], FLOP[1], -13, -0.46));
    put('tip', on(stem, 0, fold(body), 7, pose.flop + 0.46 - pose.head - pose.lean));
    put('pin', on(stem, 0, fold(body), 13));
    const arm = put('arm', on(root, SHOULDER[0], SHOULDER[1], 28, pose.paw));
    put('paw', on(arm, 0, 0, 0.6));
    put('pin', on(arm, 0, 0, 7));
    const rest = put('rest', on(root, ...OTHER, 21, -1.02));
    put('mitten', on(rest, 0, 0, 0.6));
    put('pin', on(rest, 0, 0, 7));
    const bag = put('bag', on(root, 34, SHELF + 37, 14, pose.bag));
    put('loop', on(bag, -2, -2, 1));
    put('flap', on(bag, 0, 0, 4.2));
    put('snap', on(bag, 1, -20.5, 7));
    if (chips.length) {
      const mesh: Mesh = { data: [], index: [] };
      for (let i = 0; i < 90; i++) {
        const c = chips[i] ?? { x: 0, y: -900, z: 0, turn: 0, size: 0 },
          a = Math.cos(c.turn) * c.size,
          b = Math.sin(c.turn) * c.size,
          n = [Math.sin(c.turn * 1.7) * 0.6, 0.5, 0.62],
          k = mesh.data.length / 6;
        for (const [s, t] of [
          [1, 0.5],
          [-1, 0.5],
          [-1, -0.5],
          [1, -0.5],
        ])
          mesh.data.push(c.x + a * s - b * t, c.y + b * s + a * t, c.z + a * t, ...n);
        mesh.index.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
      if (this.dust) bench.recut(this.dust, mesh);
      else this.dust = bench.solid(mesh);
      items.push({ mesh: this.dust, at: place(0, 0), kind: DUST, tint: SHAVING, gloss: 0.8 });
    }
    bench.focus = [view.middle[0] * 0.95, 150, 0];
    bench.reach = [Math.max(320, view.width / 2 + 90), 290];
    bench.draw(view, items);
  }
}
const flat = (corners: number[][], n: number[]): Mesh => ({
  data: corners.flatMap((v) => [...v, ...n]),
  index: [0, 1, 2, 0, 2, 3],
});
