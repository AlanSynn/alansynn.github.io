// What moves on the drawing, the numbers next to it, and the page that comes out of the printer. The server loads this too,
// so it stays away from `stage/math.ts`, whose export `then` keeps a loader waiting.
import type { Figure, Point } from './drawing';
import type { Name } from './insides';
import type { Weights } from './shelf';
import { cm, temper } from './temper';

export const NAMES: Name[] = ['mo', 'bori'];
const INK = '#17202c',
  PALE = '#8b8577',
  BRASS = '#d88a1c';
const n = (v: number) => String(+v.toFixed(2));

/** Where a weight stands, and which way its rail runs there, in degrees. */
export function stand(track: Point[], share: number): { at: Point; way: number } {
  const at = Math.min(1, Math.max(0, share)) * (track.length - 1),
    i = Math.min(track.length - 2, Math.floor(at)),
    k = at - i;
  const [p, q] = [track[i], track[i + 1]];
  return {
    at: [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k],
    way: (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI,
  };
}
/** The weight itself, seen from the side it shows. */
const SHAPE: Record<Name, string> = {
  mo: '<rect x="-13" y="-10" width="26" height="20" rx="1.4"/><path d="M-7-10V10M-4-10V10M4-10V10M7-10V10"/><path class="slide" d="M-19-4.5-23.5 0-19 4.5M19-4.5 23.5 0 19 4.5"/>',
  bori: '<path d="M-7-8.6V8.6L7 6.4V-6.4Z"/><path class="slide" d="M-12-4-16 0-12 4M12-4 16 0 12 4"/>',
};
const tick = (x: number, y: number) => `M${n(x - 2.6)} ${n(y + 2.6)}L${n(x + 2.6)} ${n(y - 2.6)}`;

/** Everything that moves with a weight: the weight, and how far it is from the pivot. */
export function moving(name: Name, { track, pivot }: Figure, share: number) {
  const { at, way } = stand(track, share);
  const [x, y] = at,
    [px, py] = pivot;
  const far = Math.hypot(x - px, y - py);
  // The dimension runs under the neck, or beside the ear. The number steps aside where there is no room between the marks.
  const under = name === 'mo';
  const [a, b]: [Point, Point] = under
    ? [
        [px, 74],
        [x, 74],
      ]
    : [
        [-60, py],
        [-60, y],
      ];
  const [mx, my] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const short = far < (under ? 95 : 50);
  const middle: Point = !short ? [mx, my] : under ? [mx + 12, my + 13] : [mx - 11, my];
  const lines = under
    ? `M${n(px)} ${n(py + 5)}V78M${n(x)} ${n(y + 14)}V78M${n(px)} 74H${n(x)}`
    : `M${n(px - 5)} ${n(py)}H-64M${n(x - 12)} ${n(y)}H-64M-60 ${n(py)}V${n(y)}`;
  return {
    at,
    far,
    middle,
    lines: lines + tick(...a) + tick(...b),
    weight: `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(way)})">${SHAPE[name]}</g>`,
  };
}

export type Say = Record<string, string>;
export const fill = (text: string, value: string) => text.replace('{n}', value);
export function numbers(say: Say, weight: number) {
  const { pace, patience, slow } = temper(weight);
  return [fill(say.cm, cm(pace)), fill(say.s, patience.toFixed(1)), fill(say.s, slow.toFixed(1))];
}

/** One sheet of paper at a third of the size, with everything on it. */
export function page(figures: Record<Name, Figure>, say: Say, weights: Weights) {
  const S = 1 / 3;
  const words = (x: number, y: number, text: string, size = 4, weight = 500, more = '') =>
    `<text x="${n(x)}" y="${n(y)}" font-family="Hanken Grotesk, Helvetica, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${INK}"${more}>${text.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`)}</text>`;
  const art = (name: Name, x: number, y: number) => {
    const f = figures[name];
    const { lines, weight, far, middle } = moving(name, f, weights[name]);
    const [u, v, w, h] = f.box;
    const text = fill(say.mm, far.toFixed(0));
    // On paper the number stands on its line, or beside it where the line is too short.
    const [u0, v0] =
      name === 'mo'
        ? [middle[0], middle[1] + (middle[1] > 80 ? 4 : -4)]
        : [middle[0] - (middle[0] < -65 ? 0 : 5), middle[1]];
    const turned = name === 'bori' ? ` transform="rotate(-90 ${n(u0)} ${n(v0)})"` : '';
    return `<svg x="${n(x)}" y="${n(y)}" width="${n(w * S)}" height="${n(h * S)}" viewBox="${u} ${v} ${w} ${h}" fill="none" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"><path d="${f.skin}" stroke="${PALE}" stroke-width=".9"/><path d="${f.ink}" stroke-width=".75"/><path d="${f.fine}" stroke-width=".5"/>${f.dots.map(({ at, r }) => `<ellipse cx="${at[0]}" cy="${at[1]}" rx="${r[0]}" ry="${r[1]}" fill="${INK}" stroke="none"/>`).join('')}<path d="${lines}" stroke-width=".6"/><g fill="${BRASS}" stroke-width=".9">${weight.replace(/<path class="slide"[^>]*>/, '')}</g>${words(u0, v0, text, 11, 650, ` text-anchor="middle" stroke="#fff" stroke-width="4" paint-order="stroke"${turned}`)}</svg>`;
  };
  const rows = [say.pace, say.patience, say.slow];
  const [mo, bori] = NAMES.map((name) => numbers(say, weights[name]));
  const table = rows
    .map((row, i) => {
      const y = 170 + i * 10;
      return `<path d="M8 ${y - 6.6}H118" stroke="${PALE}" stroke-width=".25"/>${words(8, y, row, 3.7)}${words(56, y, mo[i], 3.7, 650)}${words(88, y, bori[i], 3.7, 650)}`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 259">${words(8, 20, say.sheet, 11, 650, ' letter-spacing="-.4"')}${art('mo', 4, 40)}${art('bori', 126, 146)}${words(56, 160, say.mo, 4.4, 700)}${words(88, 160, say.bori, 4.4, 700)}${table}${words(8, 214, fill(say.scale, '3'), 3.4)}${wrap(
    say.drawNote,
    64,
  )
    .map((line, i) => words(8, 221 + i * 5, line, 3.4))
    .join('')}</svg>`;
}
const wrap = (text: string, most: number) =>
  text.split(/\s+/).reduce<string[]>(
    (lines, word) => {
      const last = lines[lines.length - 1];
      if ((last + ' ' + word).trim().length > most) lines.push(word);
      else lines[lines.length - 1] = (last + ' ' + word).trim();
      return lines;
    },
    [''],
  );
