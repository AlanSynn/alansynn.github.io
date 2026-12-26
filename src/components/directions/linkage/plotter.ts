import {
  colors,
  defaults,
  degrees,
  fixed,
  initialAngle,
  limits,
  pivot,
  position,
  segment,
  tau,
  trace,
  translate,
  type Settings,
} from './kinematics';

const desk = document.querySelector<HTMLElement>('#drawing-press')!;
const machine = desk.querySelector<SVGSVGElement>('#drafter')!;
const disk = machine.querySelector('.disk')!;
const wheel = machine.querySelector('.wheel')!;
const pin = machine.querySelector<SVGGElement>('.handle')!;
const elbow = machine.querySelector('.elbow')!;
const clamp = machine.querySelector('.clamp')!;
const pen = machine.querySelector('.pen')!;
const travel = machine.querySelector('.travel')!;
const compass = machine.querySelector('.moving-circle')!;
const controls = Array.from(desk.querySelectorAll('input'));
const inks = desk.querySelectorAll<HTMLButtonElement>('[data-ink]');
const toggle = desk.querySelector<HTMLButtonElement>('.toggle')!;
const guides = desk.querySelector<HTMLButtonElement>('.compass-toggle')!;
const lift = desk.querySelector<HTMLButtonElement>('.lift')!;
const save = desk.querySelector<HTMLButtonElement>('.export')!;
const bin = desk.querySelector<HTMLElement>('.proofs')!;
const prints = desk.querySelector<HTMLOListElement>('.prints')!;
const detail = document.querySelector('#inside-drawing .proof')!;
const drawing = machine.querySelector('.drawing')!;
const arms = ['rocker', 'driver', 'arm', 'mount'].map((name) =>
  machine.querySelectorAll('.' + name + ' path'),
);

let settings = { ...defaults };
let angle = initialAngle;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let playing = !motion.matches;
let frame = 0;
let time = 0;
let visible = false;
let pointer: number | null = null;
let penPath = trace(settings);

function pose() {
  const { pin: p, end, point, foot } = position(angle, settings.radius);
  pin.setAttribute('transform', translate(p));
  pin.setAttribute('aria-valuenow', String(Math.round(((degrees(angle) % 360) + 360) % 360)));
  elbow.setAttribute('transform', translate(end));
  clamp.setAttribute('transform', translate(foot));
  pen.setAttribute('transform', translate(point));
  compass.setAttribute('cx', String(p.x));
  compass.setAttribute('cy', String(p.y));
  const paths = [segment(pivot, end), segment(fixed, p), segment(p, end), segment(foot, point)];
  arms.forEach((layers, i) => layers.forEach((layer) => layer.setAttribute('d', paths[i])));
  wheel.setAttribute('transform', 'rotate(' + degrees(angle) + ')');
  disk.setAttribute(
    'transform',
    'rotate(' + (degrees(angle) * settings.paper) / settings.turns + ')',
  );
}

function refresh() {
  penPath = trace(settings);
  controls.forEach((control) => {
    control.value = String(settings[control.name as keyof Settings]);
    control.parentElement!.querySelector('output')!.value = control.value;
  });
  inks.forEach((button, i) => button.setAttribute('aria-pressed', String(i === settings.ink)));
  travel.setAttribute('r', String(settings.radius));
  machine.querySelector('.tip')!.setAttribute('fill', colors[settings.ink]);
  for (const path of [drawing, detail]) {
    path.setAttribute('d', penPath.path);
    path.setAttribute('stroke', colors[settings.ink]);
  }
  desk.querySelector('.cycles')!.textContent = String(penPath.cycles);
  desk.querySelector('.revolutions')!.textContent = String(penPath.revolutions);
  pose();
}
function tick(ms: number) {
  if (time) angle += (Math.min(0.06, (ms - time) * 0.001) * tau) / 6.5;
  time = ms;
  pose();
  frame = requestAnimationFrame(tick);
}
function schedule() {
  cancelAnimationFrame(frame);
  time = 0;
  if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick);
  toggle.querySelector('span')!.textContent = (
    playing ? toggle.dataset.pause : toggle.dataset.play
  )!;
  toggle.classList.toggle('stopped', !playing);
}
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  schedule();
}).observe(machine);
document.addEventListener('visibilitychange', schedule);
motion.addEventListener('change', () => {
  playing = !motion.matches;
  schedule();
});
schedule();
toggle.addEventListener('click', () => {
  playing = !playing;
  schedule();
});
function setView(hidden: boolean, construction: boolean) {
  machine.classList.toggle('lift', hidden);
  machine.classList.toggle('guides', construction);
  guides.setAttribute('aria-pressed', String(construction));
  guides.textContent = (construction ? guides.dataset.on : guides.dataset.off)!;
  lift.setAttribute('aria-pressed', String(hidden));
  lift.textContent = (hidden ? lift.dataset.show : lift.dataset.hide)!;
  desk.querySelector<HTMLElement>('figcaption span')!.hidden = hidden;
}
lift.addEventListener('click', () => setView(!machine.classList.contains('lift'), false));
guides.addEventListener('click', () => setView(false, !machine.classList.contains('guides')));
desk.querySelector('.reset')!.addEventListener('click', () => {
  angle = initialAngle;
  settings = { ...defaults };
  setView(false, false);
  refresh();
});
for (const control of controls)
  control.addEventListener('input', () => {
    settings[control.name as keyof Settings] = Number(control.value);
    refresh();
  });
inks.forEach((button, index) =>
  button.addEventListener('click', () => {
    settings.ink = index;
    refresh();
  }),
);

function move(e: PointerEvent) {
  if (pointer !== e.pointerId) return;
  const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(
    machine.getScreenCTM()!.inverse(),
  );
  const dx = point.x - fixed.x,
    dy = point.y - fixed.y;
  const raw = Math.atan2(dy, dx) - angle;
  angle += Math.atan2(Math.sin(raw), Math.cos(raw));
  const r = Math.round(Math.max(limits.min, Math.min(limits.max, Math.hypot(dx, dy))));
  if (settings.radius !== r) {
    settings.radius = r;
    refresh();
  } else pose();
}
// A touch starting on the pin belongs to the crank, even for a vertical drag.
pin.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
pin.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  e.preventDefault();
  pointer = e.pointerId;
  playing = false;
  schedule();
  pin.setPointerCapture(pointer);
});
pin.addEventListener('pointermove', move);
pin.addEventListener('lostpointercapture', () => {
  pointer = null;
});
pin.addEventListener('keydown', (e) => {
  const step = e.shiftKey ? 10 : 2;
  switch (e.key) {
    case 'ArrowLeft':
      angle -= (step * tau) / 360;
      break;
    case 'ArrowRight':
      angle += (step * tau) / 360;
      break;
    case 'ArrowUp':
      settings.radius = Math.min(limits.max, settings.radius + step);
      break;
    case 'ArrowDown':
      settings.radius = Math.max(limits.min, settings.radius - step);
      break;
    case 'Home':
      angle = 0;
      break;
    case 'End':
      angle = (359 * tau) / 360;
      break;
    default:
      return;
  }
  e.preventDefault();
  playing = false;
  schedule();
  refresh();
});

function graphic() {
  const svg = document.createElementNS(machine.namespaceURI!, 'svg');
  svg.setAttribute('viewBox', '-280 -280 560 560');
  svg.append(drawing.cloneNode());
  return svg;
}
save.addEventListener('click', () => {
  const svg = graphic();
  svg.setAttribute('width', '900');
  svg.setAttribute('height', '900');
  const title = document.createElementNS(machine.namespaceURI!, 'title');
  title.textContent = save.dataset.author + ' · ' + settings.turns + ' / ' + settings.paper;
  svg.prepend(title);
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = 'curve-' + settings.turns + '-' + settings.paper + '-' + settings.radius + '.svg';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

desk.querySelector('.keep')!.addEventListener('click', () => {
  const snapshot = { ...settings };
  const label = snapshot.turns + ' / ' + snapshot.paper + ' · ' + snapshot.radius;
  const item = document.createElement('li');
  const open = document.createElement('button');
  const remove = document.createElement('button');
  open.setAttribute('aria-label', prints.dataset.name + ' ' + label);
  open.append(graphic(), label);
  open.addEventListener('click', () => {
    settings = { ...snapshot };
    refresh();
    machine.scrollIntoView({ block: 'center' });
  });
  remove.setAttribute('aria-label', prints.dataset.remove + ' ' + label);
  remove.textContent = '×';
  remove.addEventListener('click', () => {
    item.remove();
    bin.hidden = prints.children.length === 0;
  });
  item.append(open, remove);
  prints.prepend(item);
  bin.hidden = false;
  bin.scrollIntoView({ block: 'nearest' });
});
desk.querySelector('.clear')!.addEventListener('click', () => {
  prints.replaceChildren();
  bin.hidden = true;
});
