import { start, initialBend, initialPace, tip, closestTurn } from './silk';
import { surface } from './render';
export function instrument(root: HTMLElement) {
  const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-side]'));
  buttons.forEach((b) => {
    b.disabled = false;
  });
  const stage = root.querySelector<HTMLElement>('.paths-pair')!;
  stage.setAttribute('role', 'slider');
  stage.setAttribute('aria-describedby', 'pace-keys');
  stage.tabIndex = 0;
  const clocks = Array.from(root.querySelectorAll<SVGSVGElement>('[data-plot]'));
  const marks = clocks.map((plot) => Array.from(plot.querySelectorAll('[data-tick]')));
  const drawings = buttons.map((b, i) => surface(b, i));
  const pins = buttons.map((button, i) => [
    button.querySelector('[data-head]')!,
    clocks[i].querySelector('[data-head]')!,
  ]);
  const toggle = root.querySelector<HTMLButtonElement>('.toggle')!;
  const run = root.querySelector<HTMLButtonElement>('.run')!;
  const guide = root.querySelector<HTMLButtonElement>('.paths')!;
  const swap = root.querySelector<HTMLButtonElement>('.trade')!;
  const scrub = root.querySelector<HTMLInputElement>('[name=progress]')!;
  const slider = root.querySelector<HTMLInputElement>('[name=pace]')!;
  const answer = root.querySelector<HTMLElement>('.answer')!;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let phase = start,
    bend = initialBend,
    chosen = -1,
    traded = false,
    tracing = false,
    playing = !media.matches;
  let handle = 0,
    last = 0,
    visible = false,
    showArt = false;
  const pace = (index: number) => (Number(index !== +traded) * Number(slider.value)) / 100;
  const dot = (el: Element, t: number, c: number) => {
    const p = tip(t, c, bend);
    el.setAttribute('cx', p.x.toFixed(2));
    el.setAttribute('cy', p.y.toFixed(2));
  };
  function render(force = false) {
    for (const i of [0, 1]) {
      const clock = pace(i);
      if (showArt || force) drawings[i](phase, clock, bend);
      for (const pin of pins[i]) dot(pin, phase, clock);
    }
    scrub.value = String(Math.round(phase * 1000));
    scrub.setAttribute('aria-valuetext', (4 * phase).toFixed(2) + ' s');
  }
  function text() {
    const place = tip(bend, 0);
    clocks.forEach((clock, i) => {
      clock.classList.toggle('active', i !== +traded);
      clock.querySelector('.ring')!.setAttribute('transform', `translate(${place.x} ${place.y})`);
    });
    const percent = String(Math.round(100 * bend));
    stage.setAttribute('aria-valuenow', percent);
    stage.setAttribute(
      'aria-valuetext',
      stage.dataset.label!.replace('{percent}', percent).replace('{side}', traded ? 'A' : 'B'),
    );
    marks.forEach((row, i) => row.forEach((m, k) => dot(m, k / row.length, pace(i))));
    const now = chosen === -1 ? -1 : (chosen + +traded) % 2;
    buttons.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(now === i));
      b.querySelector('.choose span')!.textContent = (
        now === i ? b.dataset.after : b.dataset.before
      )!;
    });
    if (chosen === -1) answer.textContent = answer.dataset.placeholder!;
    else {
      const speed = pace(now);
      const label =
        speed === 0
          ? root.dataset.keepSteady
          : speed === initialPace && bend === initialBend
            ? root.dataset.keepSurge
            : root.dataset.keepEdited;
      answer.textContent = label + ' ' + root.dataset.retained + ' ' + (now === 0 ? 'A.' : 'B.');
    }
    swap.setAttribute('aria-pressed', String(traded));
    swap.querySelector('span')!.textContent = (traded ? swap.dataset.back : swap.dataset.swap)!;
    render(true);
  }
  function frame(t: number) {
    if (last) phase = (phase + (t - last) / 4000) % 1;
    last = t;
    render();
    handle = requestAnimationFrame(frame);
  }
  function schedule() {
    cancelAnimationFrame(handle);
    last = 0;
    if (visible && playing && !document.hidden) handle = requestAnimationFrame(frame);
    toggle.dataset.running = String(playing);
    const action = (playing ? toggle.dataset.stop : toggle.dataset.play)!;
    toggle.setAttribute('aria-label', action);
    run.textContent = action;
  }
  for (const control of [toggle, run])
    control.addEventListener('click', () => {
      playing = !playing;
      schedule();
    });
  scrub.addEventListener('input', () => {
    phase = Number(scrub.value) / 1000;
    playing = false;
    schedule();
    render(true);
  });
  slider.addEventListener('input', text);
  clocks.forEach((clock, i) => {
    const track = clock.querySelector<SVGPathElement>('.track')!;
    const locate = (event: PointerEvent, drag: boolean) => {
      const matrix = clock.getScreenCTM();
      if (!matrix) return;
      const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
      traded = i === 0;
      bend = closestTurn(p.x, p.y, drag ? bend : undefined);
      text();
    };
    track.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !e.isPrimary) return;
      track.setPointerCapture(e.pointerId);
      locate(e, false);
    });
    track.addEventListener('pointermove', (e) => {
      if (track.hasPointerCapture(e.pointerId)) locate(e, true);
    });
  });
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') bend = Math.min(1, bend + 0.01);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') bend = Math.max(0, bend - 0.01);
    else if (e.key === 'Home') bend = 0;
    else if (e.key === 'End') bend = 1;
    else if (e.key === ' ') traded = !traded;
    else return;
    e.preventDefault();
    text();
  });
  guide.addEventListener('click', () => {
    tracing = !tracing;
    guide.setAttribute('aria-pressed', String(tracing));
    guide.textContent = (tracing ? guide.dataset.hide : guide.dataset.show)!;
    root.classList.toggle('traced', tracing);
  });
  swap.addEventListener('click', () => {
    traded = !traded;
    text();
  });
  root.querySelector('.restore')!.addEventListener('click', () => {
    traded = false;
    chosen = -1;
    phase = start;
    bend = initialBend;
    slider.value = slider.defaultValue;
    text();
  });
  buttons.forEach((b, i) =>
    b.addEventListener('click', () => {
      const choice = (i + +traded) % 2;
      chosen = chosen === choice ? -1 : choice;
      text();
    }),
  );
  media.addEventListener('change', () => {
    playing = !media.matches;
    schedule();
  });
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(root);
  new IntersectionObserver(([entry]) => {
    showArt = entry.isIntersecting;
    if (showArt) render(true);
  }).observe(root.querySelector('.pair')!);
  text();
  schedule();
}
