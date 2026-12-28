// The page that comes out of the printer: the visitor's puppet as large as a hand, and the two from the story, so that
// there is somebody to meet. Everything is in millimetres, with y down.
import { PAGE } from '../meeting/paper';
import { RABBIT, giant, path, type Figure } from './cut';

const INK = '#131a38';
const text = (x: number, y: number, words: string, size: number, weight = 500) =>
  `<text x="${x}" y="${y}" font-family="Hanken Grotesk, sans-serif" font-size="${size}" font-weight="${weight}" fill="${INK}">${words.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)}</text>`;
/** Breaks a sentence into lines of about this many letters. */
const lines = (words: string, long: number) =>
  words.split(' ').reduce<string[]>(
    (all, word) => {
      const last = all[all.length - 1];
      if ((last + ' ' + word).length > long) return [...all, word];
      return [...all.slice(0, -1), (last + ' ' + word).trim()];
    },
    [''],
  );

/** The head of the giant and a bit of its neck are enough, with hair that a pair of scissors can follow. */
const HEAD: Figure = (() => {
  const { rim: all, holes } = giant(0.35);
  const [left, wide] = [-0.93, 0.93];
  const rim = all.filter(([x]) => x > left);
  const [low, top] = [Math.min, Math.max].map((most) => most(...rim.map(([, y]) => y)));
  return {
    rim: rim.map(([x, y]) => [x + wide / 2, y - low]),
    holes: holes.map(([x, y, r]) => [x + wide / 2, y - low, r]),
    box: [-wide / 2, wide / 2, 0, top - low],
  };
})();

/** Where a straw at this place comes out at the bottom. */
const foot = ({ rim }: Figure, x: number) =>
  rim.reduce((low, [ax, ay], i) => {
    const [bx, by] = rim[(i + 1) % rim.length];
    return ax > x === bx > x ? low : Math.min(low, ay + ((x - ax) / (bx - ax)) * (by - ay));
  }, Infinity);

export function sheetOf(mine: Figure, words: Record<string, string>): string {
  const [wide, high] = PAGE;
  /** Somebody on the page, with the feet at this height and a mark where the straw goes. */
  const put = (figure: Figure, x: number, y: number, mm: number, dx = 0) => {
    const from = -foot(figure, dx / mm) * mm;
    const to = from - 0.42 * figure.box[3] * mm;
    return (
      `<g transform="translate(${x} ${y})"><path d="${path(figure, mm)}" fill="#e9ecf4" fill-rule="evenodd" stroke="${INK}" stroke-width="0.4" stroke-linejoin="round"/>` +
      `<path d="M${dx - 3.2} ${to}V${from}M${dx + 3.2} ${to}V${from}" fill="none" stroke="${INK}" stroke-width="0.25" stroke-dasharray="1.6 1.4"/></g>`
    );
  };
  const [left, right, , top] = mine.box;
  const mm = Math.min(112 / top, 108 / (right - left));
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${wide} ${high}">` +
    text(0, 8, words.page_title, 7, 650) +
    lines(words.page_how, 104)
      .map((line, i) => text(0, 16 + i * 5.2, line, 3.7))
      .join('') +
    put(HEAD, 78, 134, 156, 6) +
    put(mine, 54, 252, mm) +
    (mine === RABBIT ? '' : put(RABBIT, 150, 252, 84 / RABBIT.box[3])) +
    text(94, 131, words.page_straw, 3.2) +
    '</svg>'
  );
}
