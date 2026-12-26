// The sheet at rest, drawn at build time. It is what the page shows first, and
// all it shows without scripts.
import { appetite, glyph } from './letters';
import type { Point } from './letters';

/** Heights of the words before anyone has touched the sentence. */
export const OPENING = [1.55, 0.6, 2.2, 0.95, 0.62, 1.2];

export function stillSheet(words: string[], width: number, height: number, gap: number) {
  const total = words.reduce((a, _, i) => a + OPENING[i % OPENING.length], 0);
  const d = (contours: Point[][], x: number, y: number) =>
    contours
      .map(
        (c) =>
          'M' + c.map(([a, b]) => `${(a + x).toFixed(0)} ${(b + y).toFixed(0)}`).join('L') + 'Z',
      )
      .join('');
  let y = 0;
  let out = '';
  words.forEach((word, i) => {
    const h = (OPENING[i % OPENING.length] / total) * height;
    const letters = [...word.toUpperCase()];
    const hunger = letters.reduce((a, l) => a + appetite(l), 0);
    let x = gap / 2;
    let ink = '';
    let cut = '';
    for (const letter of letters) {
      const w = (appetite(letter) / hunger) * (width - gap);
      const g = glyph(letter, w - gap, h - gap);
      if (g) {
        ink += d(g.ink, x + gap / 2, y + gap / 2);
        cut += d(g.cut, x + gap / 2, y + gap / 2);
      }
      x += w;
    }
    out += `<path class="ink" d="${ink}"/><path class="cut" d="${cut}"/>`;
    y += h;
  });
  return out;
}
