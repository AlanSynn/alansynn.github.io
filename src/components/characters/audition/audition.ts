import {
  start,
  choose,
  contrast,
  hold,
  forget,
  features,
  type Take,
  type Slot,
  type Audition,
} from './preference';
import { pose, duration } from './acting';

const root = document.querySelector<HTMLElement>('[data-audition]')!;
const c = JSON.parse(root.dataset.words!) as Record<string, string>;
const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-choose]')];
const play = root.querySelector<HTMLButtonElement>('[data-play]')!;
const undo = root.querySelector<HTMLButtonElement>('[data-undo]')!;
const reset = root.querySelector<HTMLButtonElement>('[data-reset]')!;
const idea = root.querySelector<HTMLElement>('[data-idea]')!;
const base = root.querySelector<HTMLElement>('[data-base]')!;
const moment = root.querySelector<HTMLElement>('[data-moment]')!;
const slots: Slot[] = [0, 1];
const codes = [c.a, c.b];
const names = [c.pause, c.wave, c.finish];
const values = [
  [c.short, c.mid, c.long],
  [c.low, c.shoulder, c.high],
  [c.quiet, c.little, c.spring],
];
const predictions = [
  [c.guessShort, c.guessLong],
  [c.guessLow, c.guessHigh],
  [c.guessQuiet, c.guessSpring],
];
const phrases = [
  [c.shorter, c.longer],
  [c.lower, c.higher],
  [c.smaller, c.bigger],
];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pairs = buttons.map((button) => {
  const elements = [...button.querySelectorAll<SVGElement>('[data-part]')].map((node) => ({
    node,
    part: node.dataset.part as Exclude<keyof ReturnType<typeof pose>, 'opacity'>,
  }));
  const role = button.querySelector('[data-role]')!;
  const description = button.querySelector('[data-description]')!;
  return {
    role,
    description,
    quality: button.querySelector('[data-quality]')!,
    draw(take: Take, t: number) {
      const p = pose(take, t);
      for (const { node, part } of elements) {
        node.setAttribute(part === 'arm' ? 'd' : 'transform', p[part]);
        if (part === 'flick') node.setAttribute('opacity', p.opacity);
      }
    },
  };
});

const rows = [...root.querySelectorAll<HTMLElement>('.entry')].map((row) => ({
  value: row.querySelector('[data-value]')!,
  forget: row.querySelector<HTMLButtonElement>('[data-forget]')!,
  lean: row.querySelector('[data-lean]')!,
  weight: row.querySelector('[data-weight]')!,
  lock: row.querySelector<HTMLButtonElement>('[data-hold]')!,
  compare: row.querySelector<HTMLButtonElement>('[data-change]')!,
}));
let current = start();
const history: Audition[] = [];
let frame = 0;
let elapsed = duration;
let visible = true;
let step = 0;
const moments = [0.1, 0.35, 0.67, 1.01, 1.29, 1.55, 1.75, 1.94, 2.15, 2.32, 2.55, 2.73, duration];
const describe = (take: Take, i: number) => values[i][take[i] * 2];

function draw(t: number) {
  for (const i of slots) pairs[i].draw(current.takes[i], t);
}

function run() {
  cancelAnimationFrame(frame);
  frame = 0;
  if (reduced.matches || !visible || document.hidden || elapsed >= duration) return;
  let previous = performance.now();
  function animate(now: number) {
    elapsed = Math.min(duration, elapsed + Math.max(0, now - previous) / 1000);
    previous = now;
    draw(elapsed);
    frame = elapsed < duration ? requestAnimationFrame(animate) : 0;
  }
  frame = requestAnimationFrame(animate);
}

function replay() {
  step = 0;
  elapsed = reduced.matches ? duration : 0;
  moment.hidden = true;
  play.querySelector('span')!.textContent = reduced.matches ? c.step : c.replay;
  draw(elapsed);
  run();
}

function note() {
  const { kept, takes, edit } = current;
  if (kept === null) return c.invitation;
  if (edit !== null) return `${c.edited} ${names[edit].toLowerCase()}. ${c.custom}`;
  const next = takes[kept === 0 ? 1 : 0];
  const original = takes[kept];
  const differences = features
    .filter((i) => original[i] !== next[i])
    .map((i) => phrases[i][next[i] > original[i] ? 1 : 0]);
  const ending = differences.pop();
  const summary = differences.length ? `${differences.join(', ')} ${c.and} ${ending}` : ending;
  return `${c.kept} ${codes[kept]}. ${c.prefers} ${summary}.`;
}

function update() {
  const { kept, takes, edit, held, weights } = current;
  const reference = kept ?? 0;
  const changed = features.filter((key) => takes[0][key] !== takes[1][key]);
  for (const i of slots) {
    buttons[i].toggleAttribute('data-kept', kept === i);
    pairs[i].role.textContent =
      kept === null ? '' : kept === i ? c.chosen : edit !== null ? c.directed : c.fresh;
    pairs[i].quality.textContent = changed.length === 1 ? describe(takes[i], changed[0]) : '';
    pairs[i].description.textContent = features.map((key) => describe(takes[i], key)).join('. ');
  }
  idea.textContent = note();
  base.textContent = kept === null ? c.empty : `${c.basis} ${codes[kept]}`;
  undo.hidden = reset.hidden = !history.length;
  for (const i of features) {
    const row = rows[i];
    const locked = held.includes(i);
    row.value.textContent = describe(takes[reference], i);
    const w = Number(weights[i].toFixed(3));
    row.lean.textContent = w === 0 ? c.noGuess : predictions[i][w > 0 ? 1 : 0];
    row.weight.textContent = c.weight + ' ' + (w > 0 ? '+' : '') + w.toFixed(3);
    row.forget.disabled = weights[i] === 0;
    row.lock.setAttribute('aria-pressed', String(locked));
    row.lock.querySelector('span')!.textContent = locked ? c.held : c.hold;
    row.lock.disabled = !locked && held.length === 2;
    row.compare.disabled = locked;
  }
}

function apply(next: Audition) {
  if (next === current) return;
  history.push(current);
  current = next;
  update();
  replay();
}

function returnToStage() {
  root.scrollIntoView({ block: 'start', behavior: 'instant' });
  buttons[current.kept === 0 ? 1 : 0].focus({ preventScroll: true });
}

for (const i of slots) {
  buttons[i].disabled = false;
  buttons[i].addEventListener('click', () => apply(choose(current, i)));
}
for (const i of features) {
  rows[i].forget.addEventListener('click', () => {
    apply(forget(current, i));
    root.querySelector('[data-message]')!.textContent = c.forgotten;
    if (!rows[i].lock.disabled) rows[i].lock.focus({ preventScroll: true });
    else rows[i].compare.focus({ preventScroll: true });
  });
  rows[i].lock.addEventListener('click', () => apply(hold(current, i)));
  rows[i].compare.addEventListener('click', () => {
    apply(contrast(current, i));
    returnToStage();
  });
}
root.querySelector('.back')!.addEventListener('click', (e) => {
  e.preventDefault();
  returnToStage();
  replay();
});
play.addEventListener('click', () => {
  if (!reduced.matches) {
    replay();
    return;
  }
  moment.hidden = false;
  draw(moments[step]);
  moment.textContent = `${c.stepCount} ${step + 1}/${moments.length}`;
  step = (step + 1) % moments.length;
});
undo.addEventListener('click', () => {
  const previous = history.pop();
  if (!previous) return;
  current = previous;
  update();
  replay();
  if (!history.length) play.focus({ preventScroll: true });
});
reset.addEventListener('click', () => {
  history.length = 0;
  current = start();
  update();
  replay();
  play.focus({ preventScroll: true });
});
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  }).observe(root.querySelector('.duet')!);
}
reduced.addEventListener('change', replay);
document.addEventListener('visibilitychange', run);
root.setAttribute('data-on', '');
update();
replay();
