// The meeting as a toy for two sheets of paper. Stand the board on its end, and its two edges are where the two of them
// are: a fastener in the slot carries each figure, and pulling the strip down brings them together.
//
// Everything is in millimetres on paper, with y down. The page shows the same parts that come out of the printer.
import { BORI, pose as poseOf, type Body } from '../table/bori';
import { art, portrait } from '../table/flat';
import { long, moment, type Meeting } from './tape';

/** A figure around its fastener. `reach` is how far the paw or the nose is in front of it. */
export interface Cutout {
  svg: string;
  reach: number;
  box: [number, number, number, number];
}
export const PAGE = [190, 259] as const; // fits on A4 and on US Letter
const COBALT = '#2148c7',
  INK = '#131a38',
  PALE = '#dfe7fb',
  ORANGE = '#ff682e',
  GREEN = '#4f9b72',
  GOLD = '#ffc145';
const HIGH = 40, // the whole way between them
  PIN = 2.3,
  END = 13,
  SIDE = 11;
const n = (v: number) => String(+v.toFixed(2));
const safe = (text: string) => text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const words = (
  x: number,
  y: number,
  text: string,
  size = 3.6,
  { fill = INK, weight = 600, middle = false, turn = 0 } = {},
) =>
  `<text x="${n(x)}" y="${n(y)}" font-family="Hanken Grotesk, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}"${middle ? ' text-anchor="middle"' : ''}${turn ? ` transform="rotate(${turn} ${n(x)} ${n(y)})"` : ''}>${safe(text)}</text>`;

/** Bori, turned to the left, with a paw held out. */
export function rabbit(body: Body = BORI, size = 0.27): Cutout {
  const held = poseOf({ paw: 27, ear: 14, head: 20 });
  const figure = portrait(body, art(body, INK), { ...held, flop: -2.2, bag: 0, lean: 0 });
  return {
    svg: `<g transform="scale(${-size} ${-size}) translate(0 -196)">${figure}</g>`,
    reach: (37 + 63 * Math.cos(held.paw)) * size,
    box: [-31, -52, 27, 14],
  };
}

/** Mo's head from the side, as ragged as its coat. */
export const giant: Cutout = (() => {
  const curve = (points: [number, number][], steps = 9) => {
    const out: [number, number][] = [];
    points.forEach((p1, i) => {
      const at = (k: number) => points[(i + k + points.length) % points.length];
      const [p0, p2, p3] = [at(-1), at(1), at(2)];
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        out.push(
          [0, 1].map(
            (k) =>
              0.5 *
              (2 * p1[k] +
                (p2[k] - p0[k]) * t +
                (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
                (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t),
          ) as [number, number],
        );
      }
    });
    return out;
  };
  const line = (points: [number, number][]) =>
    'M' + points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L') + 'Z';
  /** Every other point is pulled out into a tuft that hangs down a little. */
  const ragged = (points: [number, number][], tuft: number) => {
    const [mx, my] = [0, 1].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length);
    return points.map(([x, y], i) => {
      if (i % 2) return [x, y] as [number, number];
      const l = Math.hypot(x - mx, y - my) || 1,
        k = tuft * (0.6 + 0.5 * Math.abs(Math.sin(i * 12.9)));
      return [x + ((x - mx) / l) * k, y + ((y - my) / l) * k + k * 0.7] as [number, number];
    });
  };
  const head = ragged(
    curve([
      [-34, 13],
      [-36, -8],
      [-29, -25],
      [-13, -33],
      [4, -30],
      [15, -21],
      [20, -8],
      [14, 8],
      [2, 17],
      [-16, 21],
    ]),
    4,
  );
  const muzzle = ragged(
    curve([
      [0, -10],
      [13, -15],
      [27, -9],
      [31, 1],
      [25, 11],
      [10, 17],
      [-4, 13],
      [-7, 1],
    ]),
    2.4,
  );
  const mop = ragged(
    curve([
      [-24, -24],
      [-10, -33],
      [6, -29],
      [16, -18],
      [4, -15],
      [-12, -16],
    ]),
    3,
  );
  const ear = curve([
    [-22, -26],
    [-31, -34],
    [-41, -31],
    [-34, -23],
  ]);
  const shape = (d: string, fill: string, stroke = INK) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="0.45" stroke-linejoin="round"/>`;
  return {
    svg:
      shape(line(ear), '#7fbb90') +
      shape(line(head), GREEN) +
      shape(line(muzzle), '#fdf0d2', '#c9b98f') +
      shape(line(mop), '#5dae7f', '#3a7d59') +
      `<ellipse cx="28.5" cy="-7" rx="6" ry="4.6" fill="${INK}"/><ellipse cx="27" cy="-9" rx="1.8" ry="0.9" fill="#fff" opacity="0.65"/>` +
      `<ellipse cx="6.5" cy="-11.5" rx="1.9" ry="2.5" fill="${INK}"/><circle cx="7.2" cy="-12.4" r="0.6" fill="#fff"/>` +
      `<path d="M30 3Q24 8 17 6" fill="none" stroke="${INK}" stroke-width="0.7" stroke-linecap="round"/>`,
    reach: 34.5,
    box: [-43, -40, 35, 25],
  };
})();

export interface Toy {
  meeting: Meeting;
  /** Whoever stands on the left faces right, and the other way around. */
  left: Cutout;
  right: Cutout;
}
/** Where both fasteners are after `t` seconds, from the middle of the strip. */
export function pins({ meeting, left, right }: Toy, t: number): [number, number] {
  const { lead, open } = moment(meeting.beats, t);
  const apart = left.reach + right.reach;
  const wide = 1.04 * HIGH + apart;
  return meeting.who === 'bori'
    ? [wide / 2 - (lead + open) * HIGH - apart, wide / 2 - lead * HIGH]
    : [-wide / 2 + lead * HIGH, -wide / 2 + (lead + open) * HIGH + apart];
}
/** The strip with its slot. Time runs from the bottom to the top, so that pulling it down plays it forwards. */
export function strip(toy: Toy) {
  const T = long(toy.meeting);
  const pace = Math.min(32, (PAGE[1] - 8 - END * 2) / T);
  const L = T * pace + END * 2;
  const y = (t: number) => L - END - t * pace;
  const rows = Array.from({ length: Math.ceil(T * 12) + 1 }, (_, i) => {
    const t = Math.min(T, i / 12);
    const [a, b] = pins(toy, t);
    return [a - PIN, b + PIN, y(t)];
  });
  const [low, high] = [Math.min(...rows.map(([a]) => a)), Math.max(...rows.map(([, b]) => b))];
  const run = (points: number[][]) => points.map(([x, v]) => `${n(x)} ${n(v)}`).join('L');
  const [far, near] = [rows.map(([a, , v]) => [a, v]), rows.map(([, b, v]) => [b, v])];
  const slot = `M${run(far)}L${run([...near].reverse())}Z`;
  const { who, stop, end } = toy.meeting;
  return {
    L,
    pace,
    y,
    left: low - SIDE,
    right: high + SIDE,
    slot,
    /** The strip from its top left corner. `holes` is what is behind the slot. */
    svg(holes = '#fff', print = false) {
      const [x0, x1] = [low - SIDE, high + SIDE];
      const band = (points: number[][], colour: string) =>
        `<path d="M${run(points)}" fill="none" stroke="${colour}" stroke-width="5" stroke-linejoin="round"/>`;
      const waits = who === 'bori' ? near : far;
      const flat = waits[Math.round(((stop + end) / 2) * 12)] ?? waits[0];
      const seconds = Array.from({ length: Math.floor(T) + 1 }, (_, s) =>
        [x0, x1]
          .map(
            (x, i) =>
              `<path d="M${n(x)} ${n(y(s))}h${i ? -4 : 4}" stroke="${COBALT}" stroke-width="0.5"/>`,
          )
          .join(''),
      ).join('');
      return (
        `<path fill-rule="evenodd" d="M${n(x0)} 0H${n(x1)}V${n(L)}H${n(x0)}Z${slot}" fill="${print ? PALE : COBALT}"/>` +
        band(far, who === 'bori' ? GREEN : GREEN) +
        band(near, ORANGE) +
        `<path d="${slot}" fill="${holes}" stroke="${COBALT}" stroke-width="0.6"/>` +
        (print
          ? seconds +
            `<path d="M${n(x0)} 0H${n(x1)}V${n(L)}H${n(x0)}Z" fill="none" stroke="${COBALT}" stroke-width="0.6"/>`
          : seconds.replaceAll(COBALT, '#ffffff99')) +
        (end - stop > 0.6
          ? words(
              flat[0] + (who === 'bori' ? 6.8 : -4.6),
              flat[1],
              `${(end - stop).toFixed(1)} s`,
              3.8,
              { fill: print ? COBALT : '#fff', middle: true, turn: -90 },
            )
          : '')
      );
    },
  };
}
const FRAME = { high: 92, slit: 60 };
const tree = (x: number, w: number, h: number, fill: string) =>
  `<path d="M${n(x - w / 2)} ${h}C${n(x - w / 4)} ${n(h * 0.6)} ${n(x - w / 3)} 14 ${n(x - w / 2.4)} 0H${n(x + w / 2.4)}C${n(x + w / 3)} 14 ${n(x + w / 4)} ${n(h * 0.6)} ${n(x + w / 2)} ${h}Z" fill="${fill}"/>`;
/** The clearing that the strip slides behind, from its top left corner. */
export function clearing(toy: Toy, print = false) {
  const { left, right } = strip(toy);
  const half = Math.min(PAGE[0] / 2 - 1, Math.max(-left, right) + 9);
  const W = half * 2;
  const T = long(toy.meeting);
  const reach = Array.from({ length: Math.ceil(T * 12) + 1 }, (_, i) => pins(toy, i / 12));
  const [a, b] = [Math.min(...reach.map(([v]) => v)) - 2, Math.max(...reach.map(([, v]) => v)) + 2];
  const night = print ? '#e9f1ea' : '#143327',
    trunk = print ? '#cfe0d3' : '#0e261d';
  const grass = Array.from({ length: Math.floor(W / 3) }, (_, i) => {
    const x = i * 3 + 1.5,
      h = 5 + 3 * Math.abs(Math.sin(i * 7.7));
    return `M${n(x - 1.6)} ${FRAME.high}L${n(x + 1.4 * Math.sin(i * 3.1))} ${n(FRAME.high - h - 6)}L${n(x + 1.6)} ${FRAME.high}`;
  }).join('');
  const line = print ? ` stroke="${COBALT}" stroke-width="0.6"` : '';
  return {
    width: W,
    high: FRAME.high,
    slit: FRAME.slit,
    svg:
      `<rect width="${n(W)}" height="${FRAME.high}" rx="${print ? 0 : 2.5}" fill="${night}"${line}/>` +
      [0.07, 0.24, 0.45, 0.63, 0.82, 0.95]
        .map((k, i) => tree(W * k, 8 + 4 * Math.abs(Math.sin(i * 5.3)), FRAME.high - 6, trunk))
        .join('') +
      `<path d="${grass}" fill="${print ? '#b9d6bd' : '#2b6b47'}"/>` +
      `<rect x="${n(half + a)}" y="${FRAME.slit - 1.4}" width="${n(b - a)}" height="2.8" rx="1.4" fill="${print ? '#fff' : '#06130d'}"${line}/>` +
      (print
        ? [0, W]
            .map(
              (x, i) =>
                `<path d="M${n(x)} ${FRAME.slit - 3}l${i ? -4 : 4} 3l${i ? 4 : -4} 3" fill="#fff" stroke="${COBALT}" stroke-width="0.6"/>`,
            )
            .join('')
        : ''),
  };
}
const pin = (x: number, y: number) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="2.6" fill="${GOLD}" stroke="${INK}" stroke-width="0.4"/>`;
const hole = `<circle r="1.2" fill="#fff" stroke="${INK}" stroke-width="0.35"/><path d="M-3 0H3M0-3V3" stroke="${INK}" stroke-width="0.2"/>`;
const at = (x: number, y: number, inside: string) =>
  `<g transform="translate(${n(x)} ${n(y)})">${inside}</g>`;

/** The toy, put together, after `t` seconds. Its origin is the middle of the slit. */
export function together(toy: Toy, t: number, back = '#c6d3c8') {
  const s = strip(toy),
    c = clearing(toy);
  const [a, b] = pins(toy, t);
  return (
    at(0, -s.y(t), s.svg(back)) +
    at(-c.width / 2, -c.slit, c.svg) +
    at(a, 0, toy.left.svg + pin(0, 0)) +
    at(b, 0, toy.right.svg + pin(0, 0))
  );
}

/** Two pages for the printer. */
export function pages(toy: Toy, say: Record<string, string>): string[] {
  const s = strip(toy),
    c = clearing(toy, true);
  const page = (inside: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE[0]} ${PAGE[1]}">${inside}</svg>`;
  const steps = say.steps.split(' | ');
  const top = 6;
  const low = top + c.high + 9;
  const figures = low + 38;
  return [
    page(
      at((PAGE[0] - s.right - s.left) / 2, (PAGE[1] - s.L) / 2, s.svg('#fff', true)) +
        words(PAGE[0] / 2, PAGE[1] - (PAGE[1] - s.L) / 2 - 4.6, say.pullHere, 4.4, {
          middle: true,
          fill: COBALT,
          weight: 700,
        }),
    ),
    page(
      at((PAGE[0] - c.width) / 2, top, c.svg) +
        words(PAGE[0] / 2, top + 9, say.title, 5, { middle: true, fill: COBALT, weight: 700 }) +
        at(
          (PAGE[0] - c.width) / 2,
          low,
          `<rect width="${n(c.width)}" height="24" fill="#fff" stroke="${COBALT}" stroke-width="0.6"/>` +
            [0, c.width - 9]
              .map(
                (x) =>
                  `<rect x="${n(x)}" width="9" height="24" fill="${PALE}" stroke="${COBALT}" stroke-width="0.3"/>`,
              )
              .join('') +
            words(c.width / 2, 13.4, say.strap, 3.6, { middle: true, fill: COBALT }),
        ) +
        at(12 - toy.left.box[0], figures - toy.left.box[1], toy.left.svg + hole) +
        at(PAGE[0] / 2 + 6 - toy.right.box[0], figures - toy.right.box[1], toy.right.svg + hole) +
        steps
          .map((step, i) =>
            words(8, PAGE[1] - 34 + i * 6, `${i + 1}. ${step}`, 3.5, { weight: 500 }),
          )
          .join('') +
        `<path d="M${PAGE[0] - 58} ${PAGE[1] - 4}h50m0-1.5v3m-50-3v3" stroke="${INK}" stroke-width="0.4" fill="none"/>` +
        words(PAGE[0] - 60, PAGE[1] - 3, say.check, 3.1, { weight: 500 }).replace(
          '<text ',
          '<text text-anchor="end" ',
        ),
    ),
  ];
}
/** Sends pages to the printer without leaving anything behind. */
export function print(sheets: string[]) {
  const box = document.createElement('div');
  box.className = 'sheets';
  box.innerHTML = sheets.join('');
  const style = document.createElement('style');
  style.textContent =
    '.sheets{display:none}@page{margin:10mm}@media print{html,body{background:#fff!important;margin:0!important}body>:not(.sheets){display:none!important}.sheets{display:block}.sheets svg{display:block;width:190mm;height:259mm;break-after:page;print-color-adjust:exact;-webkit-print-color-adjust:exact}.sheets svg:last-child{break-after:auto}}';
  document.body.append(style, box);
  addEventListener(
    'afterprint',
    () => {
      box.remove();
      style.remove();
    },
    { once: true },
  );
  window.print();
}
