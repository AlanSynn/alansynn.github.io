// The box and its machine on paper, in millimetres: one file for a saw, and two pages for a printer. Red is cut. Blue is
// only drawn. Round parts are seen from the back of the box.
import { PAGE } from '../meeting/paper';
import { path } from '../table/flat';
import { egg, limb, shift, turn, type Outline, type Point } from '../table/shapes';
import { ROLLER, TURNS, outline, radius, rides, type Pair, type Wait } from './cams';
import * as box from './parts';

type Words = Record<string, string>;
interface Part {
  name: string;
  thick: number;
  /** The outside first, then everything that is cut out of it. */
  edges: Outline[];
  marks?: string;
}
const TURN = Math.PI * 2;
const n = (v: number) => String(+v.toFixed(2));
const safe = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const bore = (x: number, y: number, d: number) => shift(egg(d, d, 2, 0, 32), x, y);
/** The hole for the shaft is flat towards the beginning, so that both discs can only go on one way. */
const key = (d = 6.1): Outline =>
  Array.from({ length: 40 }, (_, i): Point => {
    const a = (i / 40) * TURN;
    return [(d / 2) * Math.sin(a), Math.min(2.4, (d / 2) * Math.cos(a))];
  });
const { HALF, WALL, LOW, HIGH, FRONT, BACK, DROP, SHAFT, CRANK, FINGERS, OPENING, PEGS } = box;
const [OUT, TOP, FLOOR] = [HALF + WALL, HIGH + WALL, LOW - WALL];
const DEEP = FRONT - BACK,
  STEP = DEEP / FINGERS;

/** A wall from the left, with its back edge on the left side. Every other finger belongs to the lid. */
const side = (): Outline => {
  const edge = (long: number, short: number) =>
    Array.from({ length: FINGERS }, (_, i): Outline => {
      const y = i % 2 ? short : long;
      return [
        [i * STEP, y],
        [(i + 1) * STEP, y],
      ];
    }).flat();
  return [...edge(FLOOR, LOW), ...edge(TOP, HIGH).reverse()];
};
/** The lid and the floor, with the back edge below. */
const lid = (): Outline => {
  const edge = Array.from({ length: FINGERS }, (_, i): Outline => {
    const x = i % 2 ? OUT : HALF;
    return [
      [x, i * STEP],
      [x, (i + 1) * STEP],
    ];
  }).flat();
  return [...edge, ...edge.map(([x, y]): Point => [-x, y]).reverse()];
};
const wheel = (): Outline[] => {
  const pegs = PEGS * 1.085,
    [far, near, half] = [pegs * 0.79, 10.5, 5];
  const window = (k: number): Outline => {
    const [a, b] = [k, k + 1].map((i) => ((i + 0.25) / 5) * TURN);
    const arc = (r: number, from: number, to: number) =>
      Array.from({ length: 14 }, (_, i): Point => {
        const t = from + ((to - from) * i) / 13;
        return [r * Math.cos(t), r * Math.sin(t)];
      });
    const [u, v] = [Math.asin(half / far), Math.asin(half / near)];
    return [...arc(far, a + u, b - u), ...arc(near, b - v, a + v)];
  };
  return [
    egg(pegs * 2, pegs * 2),
    key(),
    ...Array.from({ length: 5 }, (_, k) => window(k)),
    ...Array.from({ length: 6 * TURNS }, (_, i) => {
      const a = (i / (6 * TURNS)) * TURN;
      return bore(Math.cos(a) * PEGS, Math.sin(a) * PEGS, 3.4);
    }),
  ];
};
const LONG = Math.abs(box.LEVER.bori.end - box.LEVER.bori.pivot[0]),
  MIDDLE = Math.abs(box.LEVER.bori.pivot[0]);
const lever = (): Outline[] => {
  const arc = (x: number, y: number, r: number, from: number, to: number) =>
    Array.from({ length: 13 }, (_, i): Point => {
      const a = ((from + ((to - from) * i) / 12) * Math.PI) / 180;
      return [x + r * Math.cos(a), y + r * Math.sin(a)];
    });
  return [
    [
      ...arc(0, 0, 4.6, 90, 270),
      [MIDDLE - 4.4, -4.3],
      ...arc(MIDDLE, -box.HANG, 3, 180, 360),
      [MIDDLE + 4.4, -4.2],
      ...arc(LONG, 0, 4, -90, 90),
    ],
    bore(0, 0, 4.2),
    bore(MIDDLE, -box.HANG, 2.6),
    bore(LONG, 0, 2.1),
  ];
};
const small = PEGS / TURNS;
const lantern = (): Outline[] => [
  egg((small + 3.4) * 2, (small + 3.4) * 2),
  key(),
  ...Array.from({ length: 6 }, (_, i) =>
    bore(Math.sin((i / 6) * TURN) * small, Math.cos((i / 6) * TURN) * small, 3.2),
  ),
];

/** What is drawn on a disc: where it begins, and the wait. */
const drawn = (edge: Float32Array, wait: Wait, words: Words) => {
  const place = (at: number, r: number) =>
    `${n(r * Math.sin(at * TURN))} ${n(-r * Math.cos(at * TURN))}`;
  const steps = Array.from({ length: 41 }, (_, i) => wait.from + ((wait.to - wait.from) * i) / 40);
  const r = radius(edge, 0);
  return (
    `<path d="M0 ${n(-r)}v2.6M${steps.map((at) => place(at, radius(edge, at) - 2)).join('L')}" fill="none" stroke="#00f" stroke-width="0.3"/>` +
    `<text x="1.2" y="${n(-r + 3)}" font-family="sans-serif" font-size="2.4" fill="#00f">${safe(words.drawStart)}</text>`
  );
};
export function parts(pair: Pair, wait: Wait, words: Words) {
  const plate = (x0: number, x1: number, y0: number, y1: number): Outline => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ];
  const screws = [TOP - 6, OPENING.low - 8, FLOOR + 7].flatMap((y) =>
    [-1, 1].map((s) => bore(s * (OUT - 5), y, 3)),
  );
  const discs: Part[] = [
    {
      name: words.partMo,
      thick: 5,
      edges: [outline(pair.mo), key()],
      marks: drawn(pair.mo, wait, words),
    },
    {
      name: words.partBori,
      thick: 5,
      edges: [outline(pair.bori), key()],
      marks: drawn(pair.bori, wait, words),
    },
  ];
  const machine: Part[] = [
    { name: words.partWheel, thick: 5, edges: wheel() },
    ...[1, 2].map(() => ({ name: words.partLantern, thick: 3, edges: lantern() })),
    ...[1, 2].map(() => ({
      name: words.partRoller,
      thick: 5,
      edges: [egg(ROLLER * 2, ROLLER * 2), bore(0, 0, 2.6)],
    })),
    {
      name: words.partCrank,
      thick: 4,
      edges: [limb(CRANK.arm, 8, 6.2, 64), turn(key(), -Math.PI / 2), bore(CRANK.arm, 0, 5)],
    },
    ...[1, 2].map(() => ({ name: words.partLever, thick: 3, edges: lever() })),
  ];
  const wall: Outline = [
    [-HALF, LOW],
    [HALF, LOW],
    [HALF, box.EARS],
    [box.EAR, box.EARS],
    [box.EAR, 0],
    [-box.EAR, 0],
    [-box.EAR, box.EARS],
    [-HALF, box.EARS],
  ];
  // The wall is seen from the back, where Bori is on the left.
  const posts = [box.LEVER.bori.pivot, box.LEVER.mo.pivot].map(([x, y]) => bore(-x, y, 4.2));
  const panels: Part[] = [
    {
      name: words.partFront,
      thick: 9,
      edges: [
        box.rounded(-OUT - 2, OUT + 2, FLOOR - 2, TOP + 2, 7),
        box.rounded(OPENING.left, OPENING.right, OPENING.low, OPENING.high, OPENING.round),
        bore(0, SHAFT, 6.4),
        ...screws,
      ],
    },
    {
      name: words.partRight,
      thick: WALL,
      edges: [side(), bore(CRANK.z - BACK, SHAFT, 6.4)],
    },
    { name: words.partLeft, thick: WALL, edges: [side()] },
    { name: words.partLid, thick: WALL, edges: [lid()] },
    { name: words.partFloor, thick: WALL, edges: [lid()] },
    { name: words.partWall, thick: 6, edges: [wall, bore(0, SHAFT, 6.4), ...posts] },
    { name: words.partStage, thick: 5, edges: [plate(-HALF, HALF, 0, FRONT - DROP)] },
    { name: words.partClock, thick: 3, edges: [egg(box.FACE * 2, box.FACE * 2), bore(0, 0, 6.4)] },
  ];
  return { discs, machine, panels };
}

const size = ({ edges: [o] }: Part) => {
  const [xs, ys] = [o.map((p) => p[0]), o.map((p) => p[1])];
  const [left, right, low, high] = [
    Math.min(...xs),
    Math.max(...xs),
    Math.min(...ys),
    Math.max(...ys),
  ];
  return { left, high, w: right - left, h: high - low };
};
/** One part with its top left corner here. */
const lay = (part: Part, x: number, y: number, line = '#f00', width = 0.1) => {
  const { left, high } = size(part);
  const down = (o: Outline) => path(o.map(([a, b]): Point => [a, -b]));
  return (
    `<g transform="translate(${n(x - left)} ${n(y + high)})">` +
    `<path d="${part.edges.map(down).join('')}" fill="none" stroke="${line}" stroke-width="${width}"/>` +
    (part.marks ?? '') +
    '</g>'
  );
};
const say = (x: number, y: number, text: string, size = 4.2, colour = '#00f') =>
  `<text x="${n(x)}" y="${n(y)}" font-family="Hanken Grotesk, sans-serif" font-size="${size}" fill="${colour}">${safe(text)}</text>`;
/** What cannot be cut from a board. */
const rods = (words: Words) =>
  words.drawRods
    .replace('{shaft}', (box.ON - BACK + 2).toFixed(0))
    .replace('{axle}', (CRANK.x - 29).toFixed(0))
    .replace('{long}', (DROP - box.DEPTH.lever).toFixed(0))
    .replace('{short}', (DROP - box.DEPTH.slide).toFixed(0))
    .split(' | ');

/** Everything on one sheet, in rows. */
export function cutfile(pair: Pair, wait: Wait, words: Words) {
  const { discs, machine, panels } = parts(pair, wait, words);
  const WIDE = 600;
  let [x, y, row, out] = [10, 30, 0, ''];
  for (const part of [...discs, ...machine, ...panels]) {
    const { w, h } = size(part),
      text = `${part.name}, ${part.thick} mm`,
      room = Math.max(w, text.length * 2.25);
    if (x + room > WIDE - 10) [x, y, row] = [10, y + row + 15, 0];
    out += lay(part, x, y) + say(x, y + h + 6.4, text);
    x += room + 9;
    row = Math.max(row, h);
  }
  y += row + 20;
  rods(words).forEach((text, i) => (out += say(10, y + i * 7, text)));
  const tall = y + rods(words).length * 7 + 4;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDE}mm" height="${n(tall)}mm" viewBox="0 0 ${WIDE} ${n(tall)}">` +
    `<title>${safe(words.drawSheet)}</title>` +
    say(10, 13, words.drawSheet, 6) +
    say(10, 21, words.drawUnbuilt) +
    out +
    '</svg>'
  );
}
/** The machine as it stands behind the forest when both of them are at rest, seen from the back. */
function together(pair: Pair, words: Words) {
  const line = (d: string, width = 0.8, more = '') =>
    `<path d="${d}" fill="none" stroke="#16241d" stroke-width="${width}" stroke-linejoin="round" ${more}/>`;
  const place = (o: Outline, x = 0, y = 0) => path(o.map(([a, b]): Point => [a + x, y - b]));
  const y = -SHAFT;
  const arm = (who: 'bori' | 'mo') => {
    // From the back the left side is where the crank is.
    const {
      pivot: [px, py],
      end,
    } = box.LEVER[who];
    const wheel = SHAFT + rides(pair[who], 0),
      slope = (wheel + box.HANG - py) / -px,
      far = py + slope * (end - px),
      to = who === 'bori' ? 46 : 78;
    return (
      line(
        `M${n(-px)} ${n(-py)}L${n(-end)} ${n(-far)}`,
        4.6,
        'stroke-linecap="round" opacity="0.3"',
      ) +
      line(
        `M${n(-px)} ${n(-py)}L${n(-end)} ${n(-far)}V${-to}H${n(-end + (who === 'bori' ? 14 : -20))}`,
      ) +
      line(place(egg(ROLLER * 2, ROLLER * 2), 0, -wheel)) +
      line(place(egg(5, 5), -px, -py), 1.4) +
      say(
        -end + (who === 'bori' ? 17 : -34),
        -to + 3,
        who === 'bori' ? words.bori : words.mo,
        9,
        '#16241d',
      )
    );
  };
  return (
    line(`M${-OUT} ${-TOP}H${OUT}V${-FLOOR}H${-OUT}ZM${-HALF} ${-HIGH}H${HALF}V${-LOW}H${-HALF}Z`) +
    line(`M${-HALF} 0H${HALF}`) +
    line(place(egg(PEGS * 2.17, PEGS * 2.17), 0, y), 0.8, 'stroke-dasharray="3 3"') +
    line(place(outline(pair.mo), 0, y), 1.4) +
    line(place(outline(pair.bori), 0, y), 1.4) +
    line(place(egg(6, 6), 0, y), 1.4) +
    line(`M${-CRANK.x} ${y}H${-PEGS + 9}M${-CRANK.x} ${y}V${y - CRANK.arm}H${-CRANK.x - 28}`, 2.4) +
    arm('mo') +
    arm('bori')
  );
}

/** The discs on one page and the rest of the machine on another. The walls are too large for most printers. */
export function pages(pair: Pair, wait: Wait, words: Words) {
  const { discs, machine } = parts(pair, wait, words);
  const [ink, soft] = ['#16241d', '#3d4f45'];
  const page = (inside: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE[0]} ${PAGE[1]}">` +
    say(6, 12, words.drawSheet, 7, ink) +
    say(6, 19, words.drawUnbuilt, 3.6, soft) +
    inside +
    `<path d="M${PAGE[0] - 56} ${PAGE[1] - 4}h50m0-1.5v3m-50-3v3" stroke="${ink}" stroke-width="0.4" fill="none"/>` +
    say(6, PAGE[1] - 3, words.drawCheck, 3.6, soft) +
    '</svg>';
  const put = (part: Part, x: number, y: number) =>
    lay(part, x, y, ink, 0.3) +
    say(x, y + size(part).h + 5.4, `${part.name}, ${part.thick} mm`, 3.6, ink);
  const stand = (part: Part): Part => ({
    ...part,
    edges: part.edges.map((o) => turn(o, Math.PI / 2)),
  });
  const note = (y: number, lines: string[]) =>
    lines.map((text, i) => say(6, y + i * 5.6, text, 3.9, ink)).join('');
  const [mo, bori] = discs;
  const [big, one, two, r1, r2, arm, l1, l2] = machine;
  return [
    page(
      put(mo, 6, 32) +
        put(bori, 112, 32) +
        note(136, words.drawHow.split(' | ')) +
        `<g transform="translate(95 218) scale(0.36)">${together(pair, words)}</g>`,
    ),
    page(
      put(big, 6, 28) +
        put(one, 6, 130) +
        put(two, 64, 130) +
        put(r1, 6, 170) +
        put(r2, 64, 170) +
        put(arm, 6, 192) +
        put(stand(l1), 132, 26) +
        put(stand(l2), 162, 26) +
        note(238, rods(words)),
    ),
  ];
}
