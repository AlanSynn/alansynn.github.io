// Bori in paper, at three fifths of the wooden one.
//
// The parts, the pins and the wheels are the ones on the bench. Two things differ. The wheel under
// the ear is left out to keep it simple, and a wheel that was slid along keeps its skewer straight:
// the sideways step is made by a flag behind her, where the bridge leaves room for it.

import {
  FLOP,
  NECK,
  REST,
  ROD,
  SHELF,
  SHOULDER,
  WHEEL,
  lift,
  pose,
  type Body,
  type Part,
} from './bori';
import { BRASS, COBALT, INK, art, disc, path, portrait, svg, type Art } from './flat';
import { cm, wheel } from './line';
import type { Cut } from './short';
import type { Outline } from './shapes';

export interface Kept {
  name: string;
  body: Body;
  wheels: Record<Part, number>;
  cut: Cut;
  say: Record<string, string>;
}
type Rod = 'paw' | 'head';

const K = 0.6,
  PAGE = [190, 259]; // fits on A4 and on US Letter
export const boardLengths = (label: string, mm: number) =>
  label.replace('{cm}', cm(mm)).replace('{paper}', cm(mm * K));
const DEEP = 10,
  TAB = 9,
  WIDE = 192 * K,
  HIGH = SHELF * K,
  BAND = 17 * K,
  LEG = 12,
  FLAG = 16; // the bridge and the flags, in paper millimetres
const STRIP = 240,
  LEAD = 195,
  PLAIN = '#dfe7fb'; // the longest strip on a page, and the plain board somebody holds on to
/** The pin on her cheek, seen from the pin in her neck. */
const CHEEK = [ROD.head - NECK[0], 14];

const n = (v: number) => String(+v.toFixed(2)),
  safe = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`),
  clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const at = (x: number, y: number, inside: string, angle = 0) =>
  `<g transform="translate(${n(x)} ${n(y)})${angle ? ` rotate(${angle})` : ''}">${inside}</g>`;
/** Something drawn in the millimetres of the wooden one, with y up. */
const part = (x: number, y: number, inside: string) =>
  at(x, y, `<g transform="scale(${K} ${-K})">${inside}</g>`);
const rect = (x: number, y: number, w: number, h: number, fill = '#fff') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" stroke="${COBALT}" stroke-width="0.6" stroke-linejoin="round"/>`;
const crease = (y: number, w: number) =>
  `<path d="M0 ${n(y)}H${n(w)}" stroke="${COBALT}" stroke-width="0.5" stroke-dasharray="2.4 1.8"/>`;
const hole = (x: number, y: number, r = 1.1) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="0.35"/><path d="M${n(x - r - 1.2)} ${n(y)}h${n(2 * r + 2.4)}M${n(x)} ${n(y - r - 1.2)}v${n(2 * r + 2.4)}" stroke="${INK}" stroke-width="0.2"/>`;
const slot = (from: number, to: number, y: number) =>
  `<rect x="${n(from - 1.3)}" y="${n(y - 1.2)}" width="${n(to - from + 2.6)}" height="2.4" rx="1.2" fill="#fff" stroke="${INK}" stroke-width="0.35"/>`;

let ruler: CanvasRenderingContext2D | null = null;
/** Words, broken into lines that fit. */
function words(
  x: number,
  y: number,
  text: string,
  size: number,
  { width = 999, weight = 500, fill = INK, middle = false } = {},
) {
  ruler ??= document.createElement('canvas').getContext('2d')!;
  ruler.font = `${weight} ${size * 10}px "Hanken Grotesk", sans-serif`;
  const lines = [''],
    step = size * 1.32;
  for (const word of text.split(' ')) {
    const line = lines[lines.length - 1],
      next = line ? `${line} ${word}` : word;
    if (line && ruler.measureText(next).width / 10 > width) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return {
    height: lines.length * step,
    svg: `<text font-family="Hanken Grotesk, sans-serif" font-size="${n(size)}" font-weight="${weight}" fill="${fill}"${middle ? ' text-anchor="middle"' : ''}>${lines.map((l, i) => `<tspan x="${n(x)}" y="${n(y + i * step)}">${safe(l)}</tspan>`).join('')}</text>`,
  };
}
const note = (x: number, y: number, text: string, middle = false, width = 999) =>
  words(x, y, text, 3.2, { weight: 600, fill: COBALT, middle, width }).svg;

/** Everything the skewers and slots have to allow for over the whole hello. The visitor may have slid a wheel anywhere. */
export function fit({ cut, wheels }: Pick<Kept, 'cut' | 'wheels'>) {
  const edge = 96 - LEG / K - 8;
  let paw = clamp(wheels.paw, -edge, edge),
    head = clamp(wheels.head, -edge, edge);
  // Preserve the order of the two skewers, even at the ends of the paper bridge.
  const separation = 14;
  if (Math.abs(head - paw) < separation) {
    const half = separation / 2;
    const middle = clamp((head + paw) / 2, -edge + half, edge - half);
    const offset = wheels.head > wheels.paw ? half : -half;
    head = middle + offset;
    paw = middle - offset;
  }
  const poses = Array.from({ length: Math.ceil(cut.long) + 260 }, (_, i) =>
    pose({
      ear: 0,
      paw: wheel(cut.at, i - 130, WHEEL.paw) - REST,
      head: wheel(cut.at, i - 130, WHEEL.head) - REST,
    }),
  );
  const along = poses.map((a) => (ROD.paw - SHOULDER[0]) / Math.cos(a.paw)),
    side = poses.map((a) => CHEEK[0] * Math.cos(a.head) - CHEEK[1] * Math.sin(a.head) - CHEEK[0]),
    rest = pose({ paw: 0, ear: 0, head: 0 });
  return {
    at: { paw, head } as Record<Rod, number>,
    slot: {
      paw: [Math.min(...along), Math.max(...along)],
      head: [Math.min(...side), Math.max(...side)],
    } as Record<Rod, number[]>, // along her arm, and along the flag behind her cheek
    pin: {
      paw: SHOULDER[1] - lift(0) - REST - WHEEL.paw,
      head:
        NECK[1] +
        CHEEK[0] * Math.sin(rest.head) +
        CHEEK[1] * Math.cos(rest.head) -
        REST -
        WHEEL.head,
    } as Record<Rod, number>, // how far each pin is above the middle of its wheel
  };
}
type Fit = ReturnType<typeof fit>;

function bridge({ say }: Kept, f: Fit) {
  const top = TAB,
    front = top + DEEP,
    floor = front + HIGH,
    back = floor + DEEP,
    end = back + HIGH,
    mid = WIDE / 2,
    x = (p: Rod) => mid + f.at[p] * K;
  return (
    `<path d="M4 0H${n(WIDE - 4)}L${n(WIDE)} ${TAB}V${n(end)}H0V${TAB}Z" fill="#fff" stroke="${COBALT}" stroke-width="0.6" stroke-linejoin="round"/>` +
    rect(0, front, WIDE, HIGH, PLAIN) +
    rect(LEG, front + BAND, WIDE - 2 * LEG, HIGH - BAND - 8) +
    [top, front, floor, back].map((y) => crease(y, WIDE)).join('') +
    hole(x('paw'), top + DEEP / 2, 3) +
    hole(x('head'), top + DEEP / 2, 3) +
    note(mid, TAB - 3, say.glueBack, true) +
    note(mid, front + BAND + 34, say.window, true) +
    note(mid, back + HIGH / 2, say.back, true)
  );
}
/** A flag folds over the top of a skewer. Its pin sits above the tip, or to one side if the wheel was slid. */
function flag(p: Rod, f: Fit) {
  const step = (ROD[p] - f.at[p]) * K,
    [a, b] = p === 'paw' ? [0, 0] : f.slot.head.map((v) => v * K),
    left = Math.min(0, step + a) - 6.5,
    w = Math.max(0, step + b) + 6.5 - left,
    x = -left;
  const pin = (y: number) =>
    p === 'paw' ? hole(x + step, y) : slot(x + step + a, x + step + b, y);
  return {
    w,
    svg:
      rect(0, 0, w, FLAG * 2) +
      crease(FLAG, w) +
      pin(FLAG - 4) +
      pin(FLAG + 4) +
      `<path d="M${n(x)} ${2 * FLAG}V${n(2 * FLAG - 9)}" stroke="${COBALT}" stroke-width="3" opacity="0.3"/>`,
  };
}
const cog = (r: number) =>
  `<path d="${disc(0, 0, r)}" fill="${BRASS}" stroke="${COBALT}" stroke-width="1"/>` +
  (r > 10
    ? `<path d="${disc(0, 0, r * 0.7)}" fill="#fff" stroke="${COBALT}" stroke-width="0.8"/><path d="${disc(0, 0, r * 0.26)}" fill="${BRASS}" stroke="${COBALT}" stroke-width="0.8"/>`
    : '');

function first(k: Kept, a: Art, f: Fit) {
  const { body, say } = k,
    x = WIDE + 6,
    mid = x + 33,
    low = TAB + 2 * DEEP + 2 * HIGH + 6;
  const body0 = 2 + (NECK[1] + 11) * K,
    arm = body0 - (SHELF - 17) * K + 13,
    thin = x + Math.max(12, body.wide * K * 0.62),
    ear = arm + 13 + (body.ear - 6) * K,
    tip = ear + 10 + (body.ear * 0.6 - 7) * K;
  const base = `<rect x="-52" y="${SHELF - 17}" width="104" height="17" fill="${PLAIN}" stroke="${COBALT}" stroke-width="1"/>`;
  // From almost the bottom of the wheel to just under the pin
  const skewer = (p: Rod, y: number, label: string) => {
    const long = (f.pin[p] + WHEEL[p]) * K - 4;
    return rect(0, y, long, 3) + note(long + 3, y + 2.7, label);
  };
  return (
    bridge(k, f) +
    part(mid, body0, base + svg(a.body) + svg(a.rest)) +
    part(mid + 34 * K, body0 - (SHELF + 37) * K, svg(a.bag)) +
    hole(mid + NECK[0] * K, body0 - NECK[1] * K) +
    hole(mid + SHOULDER[0] * K, body0 - SHOULDER[1] * K) +
    note(mid, body0 - (SHELF - 11) * K, say.glueFront, true) +
    part(x + 8, arm, svg(a.arm)) +
    slot(x + 8 + f.slot.paw[0] * K, x + 8 + f.slot.paw[1] * K, arm) +
    hole(x + 8, arm) +
    part(thin, ear, svg(a.ear)) +
    note(
      thin + body.wide * K * 0.5 + 3,
      ear - 8,
      say.behind,
      false,
      PAGE[0] - thin - body.wide * K * 0.5 - 3,
    ) +
    part(thin, tip, svg(a.tip)) +
    hole(thin, tip) +
    skewer('paw', low, say.skewerPaw) +
    skewer('head', low + 6, say.skewerHead) +
    part(12, low + 25, cog(WHEEL.head)) +
    part(37, low + 25, cog(WHEEL.head)) +
    part(55, low + 25, cog(WHEEL.paw)) +
    part(67, low + 25, cog(WHEEL.paw)) +
    note(80, low + 26, say.feet)
  );
}
const profile = (cut: Cut, from: number, to: number): Outline => [
  [0, 0],
  ...Array.from({ length: Math.ceil((to - from) * 2) + 1 }, (_, i) => {
    const x = Math.min(to - from, i / 2);
    return [x, cut.at(from + x)] as [number, number];
  }),
  [to - from, 0],
];
/** The board, in lengths that fit on the paper. */
function boards({ cut, name, say }: Kept) {
  const count = Math.ceil((cut.long * K) / STRIP),
    each = cut.long / count;
  return Array.from({ length: count }, (_, i) => {
    const label = `${say.stamp.replace('{name}', name)}  ${cm(cut.long * K)} cm${count > 1 ? `  ${i + 1}/${count}` : ''}`;
    return (
      `<g transform="scale(${K} ${-K})"><path d="${path(profile(cut, i * each, (i + 1) * each))}" fill="${COBALT}"/></g>` +
      words(4, -6, label, Math.min(6, (each * K - 8) / (label.length * 0.55)), {
        weight: 700,
        fill: '#fff',
      }).svg
    );
  });
}
function second(k: Kept, a: Art, f: Fit, strips: string[]) {
  const { say, body } = k,
    one = strips.length === 1,
    left = one ? 62 : 0,
    x = left + 88 * K + 2,
    [paw, cheek] = [flag('paw', f), flag('head', f)],
    head = 4 + (FLOP[1] + (body.ear * 0.42 + 8) * 0.95 + 8) * K,
    y = Math.max(head + 14, 70);
  const plain = (long: number, text: string) =>
      rect(0, 0, long * K, REST * K) + note(4, (REST * K) / 2 + 1, text),
    tail = Math.max(60, f.at.paw - f.at.head + 40);
  return (
    (one ? at(0.5, 1, strips[0], 90) : '') +
    part(x, head, svg(a.head)) +
    hole(x, head) +
    hole(x + CHEEK[0] * K, head - CHEEK[1] * K) +
    at(left, y, plain(LEAD, say.lead)) +
    at(left, y + 26, plain(tail, say.tail)) +
    words(left, y + 57, say.boardHow, 4.4, { width: PAGE[0] - left - 2 }).svg +
    at(left, y + 80, paw.svg) +
    at(left, y + 80 + FLAG * 2 + 4, cheek.svg) +
    note(left + Math.max(paw.w + 4, 0), y + 90, say.flags, false, PAGE[0] - left - paw.w - 6)
  );
}
function steps(k: Kept, a: Art, f: Fit) {
  const { say, body, cut } = k,
    crest = Array.from({ length: Math.round(cut.long) }, (_, i) => cut.at(i)).reduce(
      (best, h, i, all) => (h > all[best] ? i : best),
      0,
    );
  let y = 48,
    title = say.stamp.replace('{name}', k.name),
    out =
      words(0, 12, title, Math.min(13, 290 / title.length), { weight: 700 }).svg +
      words(0, 24, say.needs, 4.4, { width: PAGE[0] - 4 }).svg;
  for (let i = 1; i <= 7; i++) {
    const w = words(108, y, say[`step${i}`], 4.4, { width: PAGE[0] - 109 });
    out += words(99, y, String(i), 4.4, { weight: 700, fill: COBALT }).svg + w.svg;
    y += w.height + 4.4;
  }
  const up = {
      paw: wheel(cut.at, crest, WHEEL.paw),
      head: wheel(cut.at, crest + f.at.head - f.at.paw, WHEEL.head),
    },
    now = pose({ paw: up.paw - REST, ear: 44, head: up.head - REST });
  const rod = (p: Rod, top: number) => {
    const axle = up[p] + WHEEL[p];
    return `<path d="M${n(f.at[p])} ${n(axle)}V${top}H${ROD[p]}" fill="none" stroke="#c9a56b" stroke-width="4"/>${at(f.at[p], axle, cog(WHEEL[p]))}`;
  };
  const picture = `<rect x="-96" y="0" width="192" height="${SHELF}" fill="${PLAIN}"/><rect x="-76" y="13" width="152" height="${SHELF - 30}" fill="#fff"/><clipPath id="room"><rect x="-122" y="0" width="246" height="400"/></clipPath><g clip-path="url(#room)"><path d="${path(
    [
      [f.at.paw - crest - LEAD, 0],
      [f.at.paw - crest - LEAD, REST],
      ...profile(cut, 0, cut.long)
        .slice(1, -1)
        .map(([u, h]) => [u + f.at.paw - crest, h] as [number, number]),
      [f.at.paw - crest + cut.long + 200, REST],
      [f.at.paw - crest + cut.long + 200, 0],
    ],
  )}" fill="${COBALT}"/></g>${rod('head', 236)}${rod('paw', SHOULDER[1])}<rect x="-96" y="0" width="192" height="13" fill="${PLAIN}"/><rect x="-96" y="${SHELF - 17}" width="192" height="17" fill="${PLAIN}"/>${portrait(body, a, { ...now, flop: 0.8 + now.head - Math.PI, bag: 0, lean: 0 })}`;
  return (
    out +
    `<g transform="translate(43 206) scale(0.35 -0.35)">${picture}</g>` +
    `<path d="M0 226h100M0 223v6M100 223v6" stroke="${INK}" stroke-width="0.5"/>` +
    words(105, 227.4, say.check, 4.4).svg +
    words(0, 240, say.unbuilt, 4.4, { width: PAGE[0] - 2, weight: 700 }).svg
  );
}
/** Everything to print, one drawing for each page. */
export function pages(k: Kept) {
  const a = art(k.body),
    f = fit(k),
    strips = boards(k),
    more: string[] = [];
  if (strips.length > 1)
    for (let i = 0; i < strips.length; i += 3)
      more.push(
        strips
          .slice(i, i + 3)
          .map((s, j) => at(j * 62 + 0.5, 1, s, 90))
          .join(''),
      );
  const all = [first(k, a, f), second(k, a, f, strips), ...more, steps(k, a, f)];
  return all.map(
    (inside, i) =>
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE.join(' ')}">${inside}${words(0, 257.6, `${i + 1}/${all.length}  ${i < all.length - 1 ? k.say.onCard : k.say.onPaper}`, 3.2, { weight: 600, fill: COBALT }).svg}</svg>`,
  );
}
