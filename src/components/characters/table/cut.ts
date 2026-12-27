// The same parts in wood, at full size, as one drawing for a scroll saw, a laser or a router.
// Red is cut. Blue is only a label.

import {
  EAR,
  FLOP,
  MIDDLE,
  NECK,
  OTHER,
  PARTS,
  REST,
  ROD,
  SHELF,
  SHOULDER,
  WHEEL,
  fold,
  pieces,
  rodPath,
  type Body,
  type Part,
} from './bori';
import { path } from './flat';
import { egg, shift, turn, type Outline } from './shapes';
import type { Cut } from './short';

interface Piece {
  name: string;
  thick: number;
  edges: Outline[];
}
const box = (w: number, h: number): Outline => [
  [0, 0],
  [w, 0],
  [w, h],
  [0, h],
];
const bore = (x: number, y: number, r = 1.6) => shift(egg(r * 2, r * 2, 2, 0, 24), x, y);

function wood(
  body: Body,
  wheels: Record<Part, number>,
  cut: Cut,
  labels: Record<string, string>,
): Piece[] {
  const s = pieces(body),
    line: Outline = Array.from({ length: Math.ceil(cut.long * 2) + 1 }, (_, i) => {
      const x = Math.min(cut.long, i / 2);
      return [x, cut.at(x)];
    }),
    lag = wheels.paw - Math.min(...PARTS.map((p) => wheels[p]));
  const holes: Record<string, Outline[]> = {
    body: [SHOULDER, NECK, OTHER].map(([x, y]) => bore(x, y - MIDDLE)),
    head: [bore(0, 0), bore(...EAR), bore(...FLOP)],
    ear: [bore(0, 0)],
    stem: [bore(0, 0), bore(0, fold(body))],
    tip: [bore(0, 0)],
    arm: [bore(0, 0)],
    rest: [bore(0, 0)],
  };
  const parts = Object.entries(s).flatMap(([id, { outline, thick }]) =>
    Array.from({ length: id === 'foot' ? 2 : 1 }, () => ({
      name: labels[id] ?? id,
      thick,
      edges: [outline, ...(holes[id] ?? [])],
    })),
  );
  // The bridge from above, with a hole for each wire
  const top = [
    box(192, 78),
    ...PARTS.map((p) => bore(96 + ROD[p], { paw: 66, head: 72, ear: 34 }[p], 2.4)),
  ];
  return [
    { name: labels.boardProfile, thick: 18, edges: [[[0, 0], ...line, [cut.long, 0]]] },
    { name: labels.cutLead, thick: 18, edges: [box(195, REST)] },
    { name: labels.cutEnd, thick: 18, edges: [box(Math.max(60, lag + 40), REST)] },
    { name: labels.cutBridge, thick: 17, edges: top },
    ...[1, 2].map(() => ({
      name: labels.cutLeg,
      thick: 17,
      edges: [turn(box(17, SHELF - 17), -Math.PI / 2)],
    })),
    ...PARTS.map((p) => ({
      name: `${labels[p]} ${labels.cutWheel}`,
      thick: 5,
      edges: [egg(WHEEL[p] * 2, WHEEL[p] * 2), bore(0, 0)],
    })),
    ...parts,
  ];
}
/** Laid out in rows on one sheet, in millimetres. */
export function cutfile(
  name: string,
  labels: Record<string, string>,
  body: Body,
  wheels: Record<Part, number>,
  cut: Cut,
) {
  const note = labels.cutNote.replace('{name}', name);
  const list = wood(body, wheels, cut, labels);
  const WIDE = Math.max(
    620,
    ...list.map(
      ({ edges: [o] }) => Math.max(...o.map((p) => p[0])) - Math.min(...o.map((p) => p[0])) + 20,
    ),
  );
  let x = 10,
    y = 24,
    row = 0,
    out = '';
  const say = (px: number, py: number, text: string, size = 5) =>
    `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" font-family="sans-serif" font-size="${size}" fill="#00f">${text.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`)}</text>`;
  for (const { name: label, thick, edges } of list) {
    const xs = edges[0].map((p) => p[0]),
      ys = edges[0].map((p) => p[1]),
      left = Math.min(...xs),
      high = Math.max(...ys),
      w = Math.max(...xs) - left,
      h = high - Math.min(...ys),
      text = `${label}, ${Math.round(thick)} mm`,
      room = Math.max(w, text.length * 2.7);
    if (x + room > WIDE - 10) {
      x = 10;
      y += row + 14;
      row = 0;
    }
    out +=
      edges
        .map(
          (o) =>
            `<path d="${path(o.map(([a, b]) => [x + a - left, y + high - b]))}" fill="none" stroke="#f00" stroke-width="0.1"/>`,
        )
        .join('') + say(x, y + h + 7, text);
    x += room + 10;
    row = Math.max(row, h);
  }
  // The bridge guides stay fixed. Sliding a wheel changes the wire bends.
  const start = y + row + 24;
  out += say(10, start, labels.wireGuide);
  PARTS.forEach((p, i) => {
    const bends = rodPath(p, wheels[p])
      .map((point) => '(' + point.map((n) => +n.toFixed(1)).join(', ') + ')')
      .join(' → ');
    out += say(10, start + 9 * (i + 1), labels[p] + '    ' + bends);
  });
  const tall = start + 9 * (PARTS.length + 1);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDE.toFixed(0)}mm" height="${tall.toFixed(0)}mm" viewBox="0 0 ${WIDE.toFixed(0)} ${tall.toFixed(0)}"><title>${name.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`)}</title>${say(10, 14, note, 6)}${out}</svg>`;
}
