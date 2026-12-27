import { type Mark } from './bori';
import { frame, lengthOf, move, type Character, type Frame, type Sample } from './gesture';

// Every source path uses absolute coordinate pairs. Baking the pose into those
// pairs also makes the exported SVG independent of the page and of JavaScript.
function posed(mark: Mark, f: Frame) {
  if (mark.joint === 'outline') return f.outline!;
  const m = f.matrices[mark.joint];
  if (!m || mark.joint === 'fixed') return mark.d;
  return mark.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_pair, a, b) => {
    const p = move(m, { x: Number(a), y: Number(b) });
    return p.x.toFixed(2) + ' ' + p.y.toFixed(2);
  });
}
function pigment(m: Mark, sketch: boolean) {
  if (!sketch) return `fill="${m.fill}" stroke="${m.stroke}" stroke-width="${m.width}"`;
  const brush = m.width > 20;
  const dark = m.fill === '#30211b';
  const fill = dark ? '#2857a5' : m.fill === 'none' ? 'none' : '#fff9eb';
  return `fill="${fill}" stroke="#2857a5" stroke-width="${brush ? m.width : Math.max(3, m.width)}"`;
}
export function artwork(model: Character, f: Frame, sketch = false) {
  const paths = model.marks
    .map((m) => {
      if (sketch && !m.study) return '';
      const live = !sketch && m.joint !== 'outline';
      const d = live ? m.d : posed(m, f);
      const transform = live ? `transform="matrix(${f.matrices[m.joint].join(' ')})"` : '';
      const interior =
        sketch && m.width > 20
          ? `<path d="${d}" fill="none" stroke="#fff9eb" stroke-width="${m.width - 7}"/>`
          : '';
      return `<path fill-rule="evenodd" d="${d}" ${transform} ${pigment(m, sketch)} />${interior}`;
    })
    .join('');
  if (!sketch) return paths;
  const graphite = model.marks
    .filter((m) => m.study && m.width <= 3)
    .map((m) => `<path d="${posed(m, f)}"/>`)
    .join('');
  return (
    paths +
    `<g fill="none" stroke="#2656a5" stroke-width="2.1" stroke-dasharray="77 27 39 8" transform="translate(-4 3)" opacity=".62">${graphite}</g>`
  );
}

export function update(paths: SVGPathElement[], model: Character, f: Frame) {
  model.marks.forEach((m, i) => {
    if (m.joint === 'outline') {
      paths[i].setAttribute('d', f.outline!);
    } else {
      paths[i].setAttribute('transform', 'matrix(' + f.matrices[m.joint].join(' ') + ')');
    }
  });
}

export function download(model: Character, take: Sample[], file: string) {
  const duration = lengthOf(take) + 420;
  const count = Math.min(192, Math.ceil(duration / 50));
  const frames = Array.from({ length: count + 1 }, (_, i) =>
    frame(model, take, (duration * i) / count),
  );
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  const layers = model.marks
    .map((m) => {
      const paths = m.joint === 'fixed' ? [m.d] : frames.map((f) => posed(m, f));
      // Include the full swing and stroke width when framing the keepsake.
      for (const path of paths) {
        for (const [, x, y] of path.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)) {
          x0 = Math.min(x0, +x - m.width / 2);
          x1 = Math.max(x1, +x + m.width / 2);
          y0 = Math.min(y0, +y - m.width / 2);
          y1 = Math.max(y1, +y + m.width / 2);
        }
      }
      const animation =
        paths.length === 1
          ? ''
          : `<animate attributeName="d" dur="${duration}ms" repeatCount="indefinite" values="${paths.join(';')}"/>`;
      return `<path fill-rule="evenodd" d="${paths[0]}" ${pigment(m, false)}>${animation}</path>`;
    })
    .join('');
  const content = `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="900"
    viewBox="${x0 - 40} ${y0 - 40} ${x1 - x0 + 80} ${y1 - y0 + 80}" stroke-linejoin="round" stroke-linecap="round">${layers}</svg>`;
  const a = document.createElement('a');
  const url = URL.createObjectURL(new Blob([content], { type: 'image/svg+xml' }));
  a.href = url;
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
