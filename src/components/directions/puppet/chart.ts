// A performance to keep: a swatch for the screen and a knitting chart for paper, both as SVG.
import { inPattern, type Row, type Wool } from './look';
import { PATTERN } from './sock';
import type { Take } from './take';

export interface Words {
  title: string;
  about: string;
  body: string;
  move: string;
  speak: string;
  how: string;
  signed: string;
}

const INK = '#1d1d1f';
const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const yarn = (column: number, row: Row | undefined, wool: Wool) =>
  row && inPattern(column, row) ? (row.speak ? wool.speak : wool.move) : wool.body;

/** Two repeats of the pattern as they would look in wool, with a few plain rows around them. */
export function swatch(take: Take, wool: Wool) {
  const rows = take.rows();
  const plain = 4;
  const w = 32,
    h = 24;
  const columns = PATTERN.repeat * 2;
  const total = rows.length + plain * 2;
  let legs = '';
  // Each row tucks behind the one above it, so draw from the top down.
  for (let line = -1; line <= total; line++) {
    const row = rows[rows.length - 1 - (line - plain)];
    for (let c = 0; c < columns; c++) {
      const x = (c + 0.5) * w,
        y = line * h;
      const colour = yarn(c, row, wool);
      for (const s of [-1, 1])
        legs += `<path fill="${colour}" d="M${x} ${y + h + 8}C${x + s * 11} ${y + h + 2} ${x + s * 16.5} ${y + 12} ${x + s * 15.6} ${y - 8}C${x + s * 6} ${y - 7} ${x - s * 0.4} ${y + 3} ${x} ${y + h + 8}z"/>`;
    }
  }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${columns * w} ${total * h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">` +
    `<path fill="${INK}" d="M0 0h${columns * w}v${total * h}H0z"/>` +
    `<g stroke="${INK}" stroke-opacity=".32" stroke-width="1.6" stroke-linejoin="round">${legs}</g></svg>`
  );
}

/** Breaks a sentence into lines of roughly this many letters. */
function lines(text: string, most: number) {
  const out = [''];
  for (const word of text.split(' ')) {
    const last = out[out.length - 1];
    if (last && (last + ' ' + word).length > most) out.push(word);
    else out[out.length - 1] = (last + ' ' + word).trim();
  }
  return out;
}

const W = 760;
const H = 1040;
const CELL = { x: 25.5, y: 19.5 };

/** One sheet of paper: three repeats of the chart, the path of the hand, a key and how to read it. */
export function chart(take: Take, wool: Wool, words: Words) {
  const rows = take.rows();
  const columns = PATTERN.repeat * 3;
  const left = 64;
  const top = 246;
  const width = columns * CELL.x;
  const height = rows.length * CELL.y;
  const text = (x: number, y: number, size: number, list: string[], extra = '') =>
    `<text x="${x}" y="${y}" font-size="${size}" font-family="'Hanken Grotesk', 'Helvetica Neue', Arial, sans-serif" fill="${INK}" ${extra}>` +
    list
      .map((line, i) => `<tspan x="${x}" dy="${i ? size * 1.42 : 0}">${escape(line)}</tspan>`)
      .join('') +
    '</text>';
  const mark = (x: number, y: number, strong: boolean) =>
    `<path fill="none" stroke="${INK}" stroke-width="${strong ? 2.8 : 1.3}" d="M${x + 7} ${y + 5}l${CELL.x / 2 - 7} ${CELL.y - 10}l${CELL.x / 2 - 7} -${CELL.y - 10}"/>`;

  let cells = '';
  rows.forEach((row, r) => {
    const y = top + height - (r + 1) * CELL.y;
    for (let c = 0; c < columns; c++) {
      const x = left + c * CELL.x;
      cells += `<path fill="${yarn(c, row, wool)}" stroke="${INK}" stroke-opacity=".28" d="M${x} ${y}h${CELL.x}v${CELL.y}h-${CELL.x}z"/>`;
      // The mark keeps the chart readable in black and white.
      if (inPattern(c, row)) cells += mark(x, y, row.speak);
    }
    if (r % 5 === 4 || r === 0)
      cells += text(left + width + 11, y + CELL.y - 4, 16, [String(r + 1)]);
  });
  const repeat = left + width - PATTERN.repeat * CELL.x;
  const frame =
    `<path fill="none" stroke="${INK}" stroke-width="3.5" d="M${repeat} ${top}v${height}H${left + width}V${top}z"/>` +
    text(repeat + 5, top + height + 22, 16, [String(PATTERN.repeat)]) +
    text(left + width - 16, top + height + 22, 16, ['1']);

  // The path the hand took. A ring marks where it began.
  const low = top + height + 62;
  const size = 170;
  const xs = take.points.map(([x]) => x),
    ys = take.points.map(([, y]) => y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2,
    cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 0.5);
  const place = (point: ArrayLike<number>) => [
    +(left + size / 2 + ((point[0] - cx) / span) * (size - 24)).toFixed(1),
    +(low + size / 2 - ((point[1] - cy) / span) * (size - 24)).toFixed(1),
  ];
  const [sx, sy] = place(take.points[0]);
  const trace =
    `<path fill="none" stroke="${wool.body}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="${take.points.map((p, i) => (i ? 'L' : 'M') + place(p).join(' ')).join('')}"/>` +
    take.points
      .filter(([, , open]) => open > 0.45)
      .map(
        (p) =>
          `<circle cx="${place(p)[0]}" cy="${place(p)[1]}" r="5.5" fill="${wool.speak}" stroke="${INK}" stroke-width="1.2"/>`,
      )
      .join('') +
    `<circle cx="${sx}" cy="${sy}" r="8" fill="#fff" stroke="${INK}" stroke-width="3"/>`;

  const keyAt = left + size + 40;
  const key = [
    [wool.body, words.body],
    [wool.move, words.move],
    [wool.speak, words.speak],
  ]
    .map(([colour, label], i) => {
      const y = low + 10 + i * 42;
      return (
        `<path fill="${colour}" stroke="${INK}" stroke-opacity=".4" d="M${keyAt} ${y}h${CELL.x}v${CELL.y}h-${CELL.x}z"/>` +
        (i ? mark(keyAt, y, i === 2) : '') +
        text(keyAt + 38, y + 16, 19, [label])
      );
    })
    .join('');

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="190mm" height="260mm" viewBox="0 0 ${W} ${H}" role="img" aria-label="${escape(words.title)}">` +
    `<path fill="#fff" d="M0 0h${W}v${H}H0z"/>` +
    text(left, 118, 62, [words.title], 'font-weight="650" letter-spacing="-2"') +
    text(left, 164, 20, lines(words.about, 68)) +
    cells +
    frame +
    trace +
    key +
    text(keyAt + 164, low + 26, 17, lines(words.how, 32)) +
    text(left, H - 44, 17, [words.signed]) +
    '</svg>'
  );
}
