// Bori cut from paper. A part is a few flat shapes around the point it turns on. The plan draws
// them, the printed sheet cuts them out, and a browser without WebGL shows them on the bench.

import {
  EAR,
  FLOP,
  HEAD,
  MIDDLE,
  NECK,
  OTHER,
  PARTS,
  REST,
  SHELF,
  SHOULDER,
  STRAP,
  WHEEL,
  eyes,
  fold,
  pieces,
  rodPath,
  type Body,
  type Part,
  type Pose,
} from './bori';
import { egg, shift, turn, type Outline, type Point } from './shapes';

export interface Shape {
  d: string;
  fill?: string;
  line?: string;
  width?: number;
}
export const COBALT = '#2148c7',
  PALE = '#ffe8c4',
  INK = '#131a38',
  BRASS = '#ffc145';
const BAG = '#16349b',
  FLAP = '#1b3fb2';

const run = (o: Outline) => 'M' + o.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L');
export const path = (o: Outline) => run(o) + 'Z';
export const disc = (x: number, y: number, r: number) =>
  path(shift(egg(r * 2, r * 2, 2, 0, 48), x, y));

/** Everything she is made of, for one body. A thin gap between two pieces is drawn as a seam. */
export function art(body: Body, seam = COBALT) {
  const s = pieces(body),
    cut = (o: Outline, fill: string): Shape => ({ d: path(o), fill, line: seam, width: 1.6 }),
    pin = (x = 0, y = 0): Shape => ({ d: disc(x, y, 3.3), fill: BRASS, line: seam, width: 1.2 });
  const on = (o: Outline, x: number, y: number, angle = 0) => shift(turn(o, angle), x, y),
    skin = body.tint;
  const smile: Point[] = Array.from({ length: 13 }, (_, i) => {
    const a = -0.44 - (2.26 * i) / 12;
    return [HEAD[0] + Math.cos(a) * 6.4, HEAD[1] - 12.4 + Math.sin(a) * 4.8];
  });
  const [a, b] = STRAP,
    lean = Math.atan2(b[1] - a[1], b[0] - a[0]),
    [dx, dy] = [-Math.sin(lean) * 3.1, Math.cos(lean) * 3.1],
    up = MIDDLE;
  return {
    body: [
      cut(shift(s.body.outline, 0, up), skin),
      {
        d: path([
          [a[0] + dx, a[1] + dy + up],
          [b[0] + dx, b[1] + dy + up],
          [b[0] - dx, b[1] - dy + up],
          [a[0] - dx, a[1] - dy + up],
        ]),
        fill: BAG,
      },
      ...[-22, 22].map((x) => cut(shift(s.foot.outline, x, SHELF + 10.5), PALE)),
    ],
    rest: [
      cut(on(s.rest.outline, ...OTHER, -1.02), skin),
      cut(on(s.mitten.outline, ...OTHER, -1.02), PALE),
      pin(...OTHER),
    ],
    bag: [cut(s.bag.outline, BAG), { ...cut(s.flap.outline, FLAP) }, pin(1, -20.5)],
    head: [
      cut(on(s.stem.outline, ...FLOP, -0.46), skin),
      cut(s.head.outline, skin),
      { d: path(shift(s.muzzle.outline, HEAD[0], HEAD[1] - 15)), fill: PALE },
      { d: run(smile), line: INK, width: 1.9 },
      ...eyes(body).map(([x, y]) => ({ d: path(shift(egg(8.4, 11.6), x, y)), fill: INK })),
    ],
    ear: [cut(s.ear.outline, skin), { d: path(s.inner.outline), fill: PALE }],
    tip: [cut(s.tip.outline, skin), pin()],
    arm: [cut(s.arm.outline, skin), cut(s.paw.outline, PALE), pin()],
  } satisfies Record<string, Shape[]>;
}
export type Art = ReturnType<typeof art>;

const kept = new Map<string, Path2D>();
export function draw(g: CanvasRenderingContext2D, shapes: Shape[]) {
  for (const { d, fill, line, width } of shapes) {
    let p = kept.get(d);
    if (!p) {
      if (kept.size > 400) kept.clear();
      kept.set(d, (p = new Path2D(d)));
    }
    if (fill) {
      g.fillStyle = fill;
      g.fill(p);
    }
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = width!;
      g.stroke(p);
    }
  }
}
type Heights = Record<Part, number>;
export interface Look {
  wire: string;
  wood: string;
  seam: string;
}

const board = (
  g: CanvasRenderingContext2D,
  { wood, seam }: Look,
  x: number,
  y: number,
  w: number,
  h: number,
) => {
  g.beginPath();
  g.rect(x, y, w, h);
  g.fillStyle = wood;
  g.fill();
  g.strokeStyle = seam;
  g.lineWidth = 1.6;
  g.stroke();
};
/** The legs of the bridge, which stand behind the board. Millimetres, y up, the middle of the bridge at x = 0. */
export const legs = (g: CanvasRenderingContext2D, look: Look) => {
  for (const x of [-92, 75]) board(g, look, x, 0, 17, SHELF - 17);
};
/** The wheels, the wires and the top of the bridge. */
export function works(
  g: CanvasRenderingContext2D,
  up: Heights,
  wheels: Heights,
  rolled: number,
  look: Look,
) {
  g.lineJoin = g.lineCap = 'round';
  for (const p of ['ear', 'head', 'paw'] as Part[]) {
    g.beginPath();
    for (const [x, y] of rodPath(p, wheels[p])) g.lineTo(x, y + REST + up[p] + WHEEL[p]);
    g.lineWidth = 3.4;
    g.strokeStyle = look.wire;
    g.stroke();
  }
  for (const p of PARTS)
    gear(
      g,
      wheels[p],
      REST + up[p] + WHEEL[p],
      WHEEL[p],
      -(wheels[p] + rolled) / WHEEL[p],
      look.seam,
    );
  board(g, look, -96, SHELF - 17, 192, 17);
}
export function gear(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  angle: number,
  seam: string,
) {
  const n = r > 14 ? 6 : 5,
    rim = Math.max(2, r * 0.18);
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.strokeStyle = BRASS;
  g.lineCap = 'butt';
  g.beginPath();
  g.arc(0, 0, r - rim / 2, 0, 7);
  g.lineWidth = rim;
  g.stroke();
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * (r - rim), Math.sin(a) * (r - rim));
  }
  g.lineWidth = r * 0.15;
  g.stroke();
  g.beginPath();
  g.arc(0, 0, r * 0.27, 0, 7);
  g.fillStyle = BRASS;
  g.fill();
  g.beginPath();
  g.arc(0, 0, r * 0.1, 0, 7);
  g.fillStyle = seam;
  g.fill();
  g.restore();
}
type At = (x: number, y: number, angle: number, inside: () => void) => void;
/** Bori herself, back to front. The canvas and the printed sheet each bring their own way of placing and painting. */
function stand(body: Body, a: Art, pose: Pose, at: At, paint: (shapes: Shape[]) => void) {
  at(0, SHELF, pose.lean, () =>
    at(0, -SHELF, 0, () => {
      at(...NECK, pose.head, () => at(...EAR, pose.ear - pose.head, () => paint(a.ear)));
      paint(a.body);
      at(34, SHELF + 37, pose.bag, () => paint(a.bag));
      paint(a.rest);
      at(...NECK, pose.head, () => {
        paint(a.head);
        at(...FLOP, -0.46, () =>
          at(0, fold(body), pose.flop + 0.46 - pose.head - pose.lean, () => paint(a.tip)),
        );
      });
      at(...SHOULDER, pose.paw, () => paint(a.arm));
    }),
  );
}
export function figure(g: CanvasRenderingContext2D, body: Body, a: Art, pose: Pose) {
  g.lineJoin = g.lineCap = 'round';
  stand(
    body,
    a,
    pose,
    (x, y, angle, inside) => {
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      inside();
      g.restore();
    },
    (shapes) => draw(g, shapes),
  );
}
export const svg = (shapes: Shape[]) =>
  shapes
    .map(
      ({ d, fill, line, width }) =>
        `<path d="${d}" fill="${fill ?? 'none'}"${line ? ` stroke="${line}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"` : ''}/>`,
    )
    .join('');
export function portrait(body: Body, a: Art, pose: Pose) {
  let out = '';
  stand(
    body,
    a,
    pose,
    (x, y, angle, inside) => {
      out += `<g transform="translate(${x} ${y}) rotate(${((angle * 180) / Math.PI).toFixed(2)})">`;
      inside();
      out += '</g>';
    },
    (shapes) => {
      out += svg(shapes);
    },
  );
  return out;
}
