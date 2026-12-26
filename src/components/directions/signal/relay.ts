import { paintLake } from './lake';
import { type Point, answer, illuminate, playTo, wave } from './light';

export function launch(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('.sky')!;
  const lake = root.querySelector<HTMLCanvasElement>('[data-lake]')!;
  const trail = root.querySelector<HTMLCanvasElement>('[data-light]')!;
  const lantern = root.querySelector<HTMLButtonElement>('[data-glass]')!;
  const actions = root.querySelector<HTMLElement>('.signal-actions')!;
  const action = actions.querySelector<HTMLButtonElement>('.send-wave')!;
  const note = actions.querySelector<HTMLElement>('[data-note]')!;
  const reset = actions.querySelector<HTMLButtonElement>('.clear')!;
  const handoff = actions.querySelector<HTMLButtonElement>('.pass')!;
  const instructions = root.querySelector<HTMLElement>('.pass-copy')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0,
    height = 0;
  let pointer: number | undefined;
  let start = 0;
  let visible = false;
  let paused = false;
  let passing = false;
  let message: Point[] = [];
  let draft: Point[] = [];
  let echo: Point[] = [];
  let example: Point[] = [];
  let elapsed = 0;
  let prior = 0;
  let frame = 0;
  type State =
    | 'idle'
    | 'recording'
    | 'typing'
    | 'sending'
    | 'answering'
    | 'received'
    | 'passing'
    | 'playing'
    | 'end';
  let state: State = 'idle';
  const active = () => state === 'sending' || state === 'answering' || state === 'playing';
  const drawing = () => state === 'recording' || state === 'typing';
  const current = () => (message.length ? message : example);
  const last = (a: Point[]) => a[a.length - 1];

  function transition(next: State) {
    state = next;
    const line = note.dataset[next]!;
    if (note.textContent !== line) note.textContent = line;
    const button = active()
      ? paused
        ? 'resume'
        : 'pause'
      : passing
        ? 'play'
        : message.length
          ? 'replay'
          : 'sample';
    action.querySelector('span')!.textContent = action.dataset[button]!;
    action.disabled = drawing();
    handoff.hidden = !message.length || drawing();
    handoff.textContent = (passing ? handoff.dataset.stop : handoff.dataset.start)!;
    reset.hidden = passing;
    if ((passing || active()) && document.activeElement === lantern)
      action.focus({ preventScroll: true });
    lantern.disabled = passing || active();
    lantern.hidden = next === 'passing';
    stage.classList.toggle('receiving', passing);
    instructions.hidden = !passing || next === 'playing';
    if (next === 'end') instructions.hidden = true;
  }
  function render() {
    if (!width || !height) return;
    let call = drawing() ? draft : current();
    let reply: Point[] = [];
    if (state === 'sending' || state === 'playing') call = playTo(call, elapsed);
    if (state === 'answering' && elapsed >= 0) reply = playTo(echo, elapsed);
    if (state === 'received') reply = echo;
    if (state === 'passing') call = [];
    if (call.length) {
      lantern.style.left = last(call).x * 100 + '%';
      lantern.style.top = last(call).y * 100 + '%';
    }
    illuminate(trail, width, height, call, reply);
  }
  function view() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    for (const canvas of [lake, trail]) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.getContext('2d')!.scale(ratio, ratio);
    }
    paintLake(lake.getContext('2d')!, width, height);
    example = wave(width <= 680);
    if (message.length) echo = answer(message, width <= 680);
    render();
  }
  function animate(timestamp: number) {
    frame = 0;
    if (!active() || !visible || paused || document.hidden) return;
    if (prior) elapsed += timestamp - prior;
    prior = timestamp;
    if (elapsed >= last(message).t) {
      if (state === 'sending' && !reduced.matches) {
        elapsed = -200;
        transition('answering');
      } else transition(passing ? 'end' : 'received');
    }
    render();
    if (active()) frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    prior = 0;
    if (visible && active() && !paused && !document.hidden) frame = requestAnimationFrame(animate);
  }
  function present(phase: 'sending' | 'answering' | 'playing') {
    paused = false;
    elapsed = phase === 'answering' ? -200 : 0;
    transition(phase === 'answering' && reduced.matches ? 'received' : phase);
    render();
    sync();
  }
  function commit() {
    message = draft;
    draft = [];
    echo = answer(message, width <= 680);
    present('answering');
  }
  function play() {
    if (drawing()) return;
    if (active()) {
      paused = !paused;
      transition(state);
      sync();
      return;
    }
    if (!message.length) {
      message = example;
      echo = answer(message, width <= 680);
    }
    present(passing ? 'playing' : 'sending');
  }
  function clear() {
    const id = pointer;
    pointer = undefined;
    if (id !== undefined && lantern.hasPointerCapture(id)) lantern.releasePointerCapture(id);
    message = [];
    echo = [];
    draft = [];
    passing = paused = false;
    transition('idle');
    sync();
    render();
  }
  function record(x: number, y: number, when: number) {
    const narrow = width <= 680;
    const p = {
      x: Math.max(narrow ? 0.1 : 0.42, Math.min(narrow ? 0.9 : 0.947, x)),
      y: Math.max(narrow ? 0.384 : 0.097, Math.min(narrow ? 0.644 : 0.593, y)),
      t: Math.max(0, when - start),
    };
    draft.push(p);
    render();
  }
  function begin(t: number, mode: 'recording' | 'typing') {
    start = t;
    draft = [{ ...last(current()), t: 0 }];
    transition(mode);
    render();
  }
  function finish(t: number) {
    // A release can follow a long, completely still hold. Give that interval
    // its own endpoint rather than using the timestamp of the last move.
    draft.push({ ...last(draft), t: Math.max(t - start, last(draft).t) });
    commit();
  }
  lantern.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0 || active() || passing) return;
    pointer = e.pointerId;
    lantern.setPointerCapture(pointer);
    begin(e.timeStamp, 'recording');
  });
  lantern.addEventListener('pointermove', (e) => {
    if (pointer !== e.pointerId) return;
    const b = stage.getBoundingClientRect();
    record((e.clientX - b.left) / width, (e.clientY - b.top) / height, e.timeStamp);
  });
  lantern.addEventListener('pointerup', (e) => {
    if (pointer !== e.pointerId) return;
    pointer = undefined;
    if (draft.length > 1) finish(e.timeStamp);
    else {
      draft = [];
      transition('idle');
      play();
    }
  });
  lantern.addEventListener('lostpointercapture', (e) => {
    if (e.pointerId === pointer) clear();
  });
  lantern.addEventListener('keydown', (e) => {
    if (active() || passing || pointer !== undefined) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (e.repeat) return;
      if (state === 'typing') finish(e.timeStamp);
      else play();
    }
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    if (state !== 'typing') begin(e.timeStamp, 'typing');
    const size = e.shiftKey ? 34 : 15,
      p = last(draft);
    const dx = e.key === 'ArrowRight' ? size : e.key === 'ArrowLeft' ? -size : 0;
    const dy = e.key === 'ArrowDown' ? size : e.key === 'ArrowUp' ? -size : 0;
    record(p.x + dx / width, p.y + dy / height, e.timeStamp);
  });
  lantern.addEventListener('click', (e) => {
    if (!e.detail && !drawing() && !active()) play();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (pointer !== undefined || stage.contains(document.activeElement)))
      clear();
  });
  action.addEventListener('click', play);
  reset.addEventListener('click', clear);
  reset.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary && drawing()) clear();
  });
  handoff.addEventListener('click', () => {
    passing = !passing;
    paused = false;
    transition(passing ? 'passing' : 'received');
    sync();
    render();
    action.focus({ preventScroll: true });
    if (passing) stage.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', () => {
    if (active()) {
      paused = true;
      transition(state);
      sync();
    }
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(stage);
  new ResizeObserver(() => {
    if (width !== stage.clientWidth || height !== stage.clientHeight) view();
  }).observe(stage);
  view();
  transition('idle');
  actions.hidden = false;
}
