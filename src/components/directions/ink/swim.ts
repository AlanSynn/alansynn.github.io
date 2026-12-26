import { school } from './fish';
import { at, bend, initial, pathOf, resample, type Point } from './pond';

const svg = document.querySelector<SVGSVGElement>('#swim')!;
const route = svg.querySelector<SVGPathElement>('.route')!;
const free = svg.querySelector<SVGPathElement>('.free')!;
const handles = Array.from(svg.querySelectorAll<SVGGElement>('.node'));
const bodies = Array.from(svg.querySelectorAll('.koi'), (group) =>
  Array.from(group.querySelectorAll('path')),
);
const draw = document.querySelector<HTMLButtonElement>('#pond .draw')!;
const reset = document.querySelector<HTMLButtonElement>('#pond .reset')!;
const undo = document.querySelector<HTMLButtonElement>('#pond .undo')!;
const play = document.querySelector<HTMLButtonElement>('#pond .play')!;
const tip = document.querySelector<HTMLElement>('#pond-hint')!;
const example = document.querySelector<HTMLButtonElement>('#preserve .try')!;
const save = document.querySelector<HTMLButtonElement>('#preserve .save')!;
const previousPath = document.querySelector('#preserve .was')!;
const editedPath = document.querySelector('#preserve .now')!;
const samples = document.querySelectorAll('#preserve .sample');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const history: Point[][] = [];
let curve = initial;
let phase = 0;
let running = !motion.matches;
let visible = false;
let animation = 0;
let previous = 0;
let armed = false;
let active: { id: number; handle: number; origin: Point; base: Point[]; stroke: Point[] } | null =
  null;

function paintFish() {
  school(curve, phase).forEach((layers, j) =>
    layers.forEach(({ d }, i) => bodies[j][i].setAttribute('d', d)),
  );
}
function tick(ms: number) {
  if (!previous || ms - previous >= 1000 / 32) {
    if (previous) phase += Math.min(0.08, (ms - previous) / 1000);
    paintFish();
    previous = ms;
  }
  animation = requestAnimationFrame(tick);
}
function schedule() {
  cancelAnimationFrame(animation);
  previous = 0;
  if (visible && running && !document.hidden) animation = requestAnimationFrame(tick);
  play.classList.toggle('still', !running);
  play.setAttribute('aria-label', (running ? play.dataset.pause : play.dataset.play)!);
  play.title = play.getAttribute('aria-label')!;
}
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  schedule();
}).observe(svg);
document.addEventListener('visibilitychange', schedule);
motion.addEventListener('change', () => {
  running = !motion.matches;
  schedule();
});
play.addEventListener('click', () => {
  running = !running;
  schedule();
});
schedule();

function plot() {
  const before = history.at(-1) ?? initial;
  previousPath.setAttribute('d', pathOf(before));
  editedPath.setAttribute('d', pathOf(curve));
  samples.forEach(({ children }, i) => {
    const [line, was, now] = children;
    [before, curve].forEach((set, j) => {
      const dot = j === 0 ? was : now;
      const [x, y] = at(set, i / samples.length);
      dot.setAttribute('cx', String(x));
      dot.setAttribute('cy', String(y));
      line.setAttribute('x' + (j + 1), String(x));
      line.setAttribute('y' + (j + 1), String(y));
    });
  });
}

function refresh() {
  route.setAttribute('d', pathOf(curve));
  for (const node of handles) {
    const [x, y] = curve[Number(node.dataset.index)];
    node.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
  }
  undo.disabled = history.length === 0;
  if (!visible || !running) paintFish();
  plot();
}
function remember() {
  if (history.length === 24) history.shift();
  history.push(curve);
}
function arm(value: boolean) {
  armed = value;
  svg.classList.toggle('armed', value);
  draw.setAttribute('aria-pressed', String(value));
  draw.querySelector('span')!.textContent = (value ? draw.dataset.cancel : draw.dataset.arm)!;
  tip.textContent = (value ? tip.dataset.guide : tip.dataset.label)!;
}
function pointer(e: PointerEvent): Point {
  const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(
    svg.getScreenCTM()!.inverse(),
  );
  return [Math.min(912, Math.max(48, x)), Math.min(751, Math.max(49, y))];
}
draw.addEventListener('click', () => arm(!armed));
undo.addEventListener('click', () => {
  arm(false);
  curve = history.pop() ?? initial;
  refresh();
});
reset.addEventListener('click', () => {
  arm(false);
  history.length = 0;
  curve = initial;
  phase = 0;
  refresh();
});
svg.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || active || !e.isPrimary) return;
  const node = (e.target as Element).closest<SVGGElement>('.node');
  if (!node && !armed) return;
  e.preventDefault();
  const origin = pointer(e);
  const handle = armed ? -1 : Number(node!.dataset.index);
  active = { id: e.pointerId, handle, origin, base: curve, stroke: [origin] };
  svg.setPointerCapture(e.pointerId);
});
svg.addEventListener('pointermove', (e) => {
  if (!active || e.pointerId !== active.id) return;
  const [x, y] = pointer(e);
  const { handle, origin, base, stroke } = active;
  if (handle === -1) {
    const last = stroke[stroke.length - 1];
    if (Math.hypot(last[0] - x, last[1] - y) > 3) {
      stroke.push([x, y]);
      free.setAttribute('d', pathOf(stroke).slice(0, -1));
    }
  } else {
    if (curve === base) remember();
    curve = bend(base, handle, x - origin[0], y - origin[1]);
    refresh();
  }
});
function finish(cancel: boolean) {
  if (!active) return;
  const { handle, stroke, base } = active;
  active = null;
  free.setAttribute('d', '');
  if (handle === -1) {
    arm(false);
    if (cancel) return;
    const result = resample(stroke);
    if (stroke.length < 3 || result.length < 180) {
      tip.textContent = tip.dataset.short!;
      return;
    }
    remember();
    curve = result.curve;
  } else if (cancel && curve !== base) {
    curve = base;
    history.pop();
  }
  refresh();
}
svg.addEventListener('pointerup', (e) => {
  if (e.pointerId === active?.id) finish(false);
});
svg.addEventListener('lostpointercapture', (e) => {
  if (e.pointerId === active?.id) finish(true);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && (armed || active)) {
    e.preventDefault();
    finish(true);
    arm(false);
  }
});
for (const node of handles) {
  // Some browsers only honor touch-action on the outer SVG. Keep the rest
  // of the pond scrollable while a vertical drag on a handle edits the path.
  node.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
  node.addEventListener('keydown', (e) => {
    const deltas: Record<string, Point> = {
      ArrowLeft: [-1, 0],
      ArrowUp: [0, -1],
      ArrowRight: [1, 0],
      ArrowDown: [0, 1],
    };
    const delta = deltas[e.key];
    if (!delta && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const handle = Number(node.dataset.index);
    const [dx, dy] = delta ?? [0, curve[handle][1] < 400 ? 1 : -1];
    const step = delta ? (e.shiftKey ? 36 : 9) : 90;
    remember();
    arm(false);
    curve = bend(curve, handle, dx * step, dy * step);
    refresh();
  });
}
example.addEventListener('click', () => {
  const i = Number(handles[1].dataset.index);
  const [x, y] = curve[i];
  remember();
  curve = bend(curve, i, x < 480 ? 65 : -65, y < 400 ? 138 : -138);
  refresh();
});
save.addEventListener('click', () => {
  paintFish();
  const graphic = svg.cloneNode(true) as SVGSVGElement;
  graphic.querySelector('.edit')?.remove();
  graphic.setAttribute('color', '#235cdc');
  const art = svg.getBBox();
  const left = Math.min(0, art.x - 10),
    top = Math.min(0, art.y - 10);
  const w = Math.ceil(Math.max(960, art.x + art.width + 10) - left),
    h = Math.ceil(Math.max(800, art.y + art.height + 10) - top);
  graphic.setAttribute('viewBox', [left, top, w, h].join(' '));
  graphic.setAttribute('width', String(w));
  graphic.setAttribute('height', String(h));
  graphic.setAttribute('style', 'background:#f5fafd');
  graphic.querySelector('title')!.textContent += ' · ' + save.dataset.author;
  const blob = new Blob([new XMLSerializer().serializeToString(graphic)], {
    type: 'image/svg+xml',
  });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'living-ink.svg';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
