// What the visitor found, on paper: the weights stand where they were left, and can be moved here just as well.
import { clamp } from '../stage/math';
import { print } from '../meeting/paper';
import { save } from '../meeting/perform';
import type { Figure, Point } from './drawing';
import type { Name } from './insides';
import { NAMES, fill, moving, numbers, page, stand, type Say } from './plate';
import { shelf } from './shelf';
import { temper } from './temper';

export function sheet(root: HTMLElement) {
  const get = <T extends Element>(name: string, from: Element = root) =>
    from.querySelector<T>(`[data-${name}]`)!;
  const say = JSON.parse(get('sheet-say').textContent!) as Say;
  const figures = JSON.parse(get('figures').textContent!) as Record<Name, Figure>;
  const parts = Object.fromEntries(
    NAMES.map((name) => {
      const el = root.querySelector<HTMLElement>(`[data-figure="${name}"]`)!;
      const svg = el.querySelector('svg')!;
      const paths = svg.querySelectorAll('path');
      Object.assign(figures[name], {
        skin: paths[0].getAttribute('d'),
        ink: paths[1].getAttribute('d'),
        fine: paths[2].getAttribute('d'),
      });
      return [
        name,
        {
          el,
          svg,
          lines: get<SVGPathElement>('dimension', el),
          weight: get<SVGGElement>('weight', el),
          grip: get<HTMLElement>('grip', el),
          far: get<HTMLElement>('far', el),
          cells: [...root.querySelectorAll<HTMLElement>(`[data-of="${name}"]`)],
        },
      ];
    }),
  );
  const draw = (name: Name) => {
    const figure = figures[name],
      { lines, weight, grip, far, cells } = parts[name];
    const share = shelf.weights[name];
    const now = moving(name, figure, share);
    lines.setAttribute('d', now.lines);
    weight.innerHTML = now.weight;
    const put = (el: HTMLElement, [x, y]: Point) => {
      const [u, v, w, h] = figure.box;
      el.style.left = `${(((x - u) / w) * 100).toFixed(2)}%`;
      el.style.top = `${(((y - v) / h) * 100).toFixed(2)}%`;
    };
    put(grip, now.at);
    put(far, now.middle);
    far.textContent = fill(say.mm, now.far.toFixed(0));
    const values = numbers(say, share);
    cells.forEach((cell, i) => (cell.textContent = values[i]));
    grip.ariaValueNow = String(Math.round(share * 100));
    grip.ariaValueText = say.waits.replace('{seconds}', temper(share).patience.toFixed(1));
  };
  const move = (name: Name, share: number) =>
    shelf.put({ ...shelf.weights, [name]: clamp(share, 0, 1) });
  for (const name of NAMES) {
    const { svg, grip } = parts[name];
    const { box, track } = figures[name];
    let off: Point | null = null;
    const here = (e: PointerEvent): Point => {
      const b = svg.getBoundingClientRect();
      return [
        box[0] + ((e.clientX - b.left) / b.width) * box[2],
        box[1] + ((e.clientY - b.top) / b.height) * box[3],
      ];
    };
    grip.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      grip.setPointerCapture(e.pointerId);
      const [x, y] = here(e),
        { at } = stand(track, shelf.weights[name]);
      off = [at[0] - x, at[1] - y];
    });
    grip.addEventListener('pointermove', (e) => {
      if (!off) return;
      const [x, y] = here(e);
      const [a, b] = [track[0], track[track.length - 1]];
      const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
      move(name, ((x + off[0] - a[0]) * dx + (y + off[1] - a[1]) * dy) / (dx * dx + dy * dy));
    });
    for (const type of ['pointerup', 'pointercancel'])
      grip.addEventListener(type, () => (off = null));
    grip.addEventListener('keydown', (e) => {
      const by = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[e.key];
      const to = e.key === 'Home' ? 0 : e.key === 'End' ? 1 : by && shelf.weights[name] + by;
      if (to === undefined) return;
      e.preventDefault();
      move(name, to);
    });
  }
  shelf.on(() => NAMES.forEach(draw));
  NAMES.forEach(draw);
  get<HTMLButtonElement>('print').addEventListener('click', () =>
    print([page(figures, say, shelf.weights)]),
  );
  get<HTMLButtonElement>('save').addEventListener('click', () =>
    save(
      `${say.file}.svg`,
      page(figures, say, shelf.weights).replace('<svg ', '<svg width="190mm" height="259mm" '),
    ),
  );
  root.dataset.ready = '';
}
