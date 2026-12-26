import { period, firstFrame, wrap, drawFlock } from './flock';
import { skyline } from './sky';

function canvasGroup(root: HTMLElement) {
  const [sky, birds] = Array.from(root.querySelectorAll('canvas'));
  const layer = birds.getContext('2d')!;
  let w = 0,
    h = 0,
    last = firstFrame,
    narrow = false;
  function paint(t: number) {
    last = t;
    if (w && h) drawFlock(layer, w, h, t, narrow);
  }
  function size() {
    const ratio = Math.min(devicePixelRatio, 2, 2160 / sky.clientWidth);
    const x = Math.round(sky.clientWidth * ratio),
      y = Math.round(sky.clientHeight * ratio);
    if (x <= 0 || y <= 0 || (x === w && y === h)) return;
    w = sky.width = birds.width = x;
    h = sky.height = birds.height = y;
    narrow = getComputedStyle(root).getPropertyValue('--portrait').trim() === '1';
    skyline(sky.getContext('2d')!, w, h, narrow);
    paint(last);
    root.classList.add('painted');
  }
  size();
  new ResizeObserver(size).observe(sky);
  return paint;
}

export function moment(root: HTMLElement) {
  const stage = root.querySelector<HTMLElement>('.flight')!;
  const paper = root.querySelector<HTMLElement>('.print')!;
  const sky = stage.querySelector<HTMLButtonElement>('.sky')!;
  const scene = canvasGroup(sky);
  sky.disabled = false;
  const crop = canvasGroup(paper);
  const video = root.querySelector<HTMLButtonElement>('.watch')!;
  const take = root.querySelector<HTMLButtonElement>('.take')!;
  const revert = root.querySelector<HTMLButtonElement>('.revert')!;
  const scrub = root.querySelector<HTMLInputElement>('[name=now]')!;
  const cue = root.querySelector<HTMLElement>('.reply')!;
  const tape = root.querySelector<HTMLInputElement>('.tape')!;
  const ranges = Array.from(root.querySelectorAll<HTMLInputElement>('.trim input'));
  const outputs = root.querySelectorAll('output');
  const save = root.querySelector<HTMLButtonElement>('.save')!;
  const share = root.querySelector<HTMLButtonElement>('.share')!;
  const field = root.querySelector<HTMLInputElement>('.loop-url')!;
  const linkText = share.querySelector('span')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let now = firstFrame,
    cutAt = now,
    elapsed = 0,
    kept = false;
  let rolling = !calm.matches,
    replaying = rolling;
  let stageIn = false,
    printIn = false,
    frame = 0,
    last = 0;
  const pre = () => Number(ranges[0].value);
  const span = () => pre() + Number(ranges[1].value);
  const playIcons = (button: HTMLButtonElement, on: boolean) => {
    button.dataset.playing = String(on);
    const verb = (on ? root.dataset.stop : root.dataset.play)!;
    button.setAttribute(
      'aria-label',
      button.dataset.name ? verb + ' · ' + button.dataset.name : verb,
    );
  };
  function main() {
    scene(now);
    scrub.value = String(now);
    scrub.setAttribute('aria-valuetext', now.toFixed(2) + ' s');
  }
  function trim() {
    crop(cutAt - pre() + elapsed);
    tape.value = String(elapsed);
  }
  function tick(t: number) {
    const dt = last ? (t - last) / 1000 : 0;
    last = t;
    if (stageIn && rolling) {
      now = wrap(now + dt);
      main();
    }
    if (printIn && replaying) {
      elapsed = (elapsed + dt) % span();
      trim();
    }
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    playIcons(video, rolling);
    playIcons(revert, replaying);
    last = 0;
    if (!document.hidden && ((stageIn && rolling) || (printIn && replaying)))
      frame = requestAnimationFrame(tick);
  }
  function adjust() {
    field.hidden = true;
    linkText.textContent = share.dataset.label!;
    ranges.forEach((slider, i) => {
      const label = Number(slider.value).toFixed(2) + ' s';
      outputs[i].textContent = label;
      slider.setAttribute('aria-valuetext', label);
    });
    tape.max = String(span());
    // The thumb moves over the track minus its own diameter.
    const f = pre() / span();
    tape.style.setProperty('--position', 'calc(' + 100 * f + '% + ' + (8.5 - 17 * f) + 'px)');
    trim();
  }
  function update() {
    root.classList.toggle('kept', kept);
    take.querySelector('span')!.textContent = (kept ? take.dataset.other : take.dataset.keep)!;
    scrub.style.setProperty('--where', (100 * cutAt) / period + '%');
    cue.textContent = kept ? cue.dataset.kept + ' ' + cutAt.toFixed(2) + ' s' : cue.dataset.hint!;
    adjust();
    main();
    schedule();
  }
  function mark() {
    kept = true;
    cutAt = Math.round(now * 1000) / 1000;
    elapsed = pre();
    rolling = false;
    replaying = !calm.matches;
    update();
  }
  function release() {
    kept = false;
    rolling = true;
    update();
  }
  take.addEventListener('click', () => (kept ? release() : mark()));
  sky.addEventListener('click', mark);
  video.addEventListener('click', () => {
    rolling = !rolling;
    schedule();
  });
  revert.addEventListener('click', () => {
    replaying = !replaying;
    schedule();
  });
  scrub.addEventListener('input', () => {
    rolling = false;
    now = Number(scrub.value);
    main();
    schedule();
  });
  tape.addEventListener('input', () => {
    replaying = false;
    elapsed = Number(tape.value);
    trim();
    schedule();
  });
  root.querySelector('.find')!.addEventListener('click', () => {
    now = cutAt;
    rolling = false;
    main();
    schedule();
  });
  root.querySelector('.again')!.addEventListener('click', () => {
    release();
    take.focus({ preventScroll: true });
  });
  ranges.forEach((slider, i) => {
    slider.addEventListener('input', () => {
      const end = i === 0 ? 0 : span() - 0.01;
      elapsed = end;
      replaying = false;
      adjust();
      schedule();
    });
    slider.addEventListener('change', () => {
      replaying = !calm.matches;
      schedule();
    });
  });
  // The flight is deterministic. Three times are enough to reconstruct an
  // editable cut on a different device, with no image upload or server state.
  let copyTimer = 0;
  share.addEventListener('click', async () => {
    const url = new URL(location.pathname, location.origin);
    url.hash = 'loop=' + [cutAt, ...ranges.map((s) => s.value)].join(',');
    clearTimeout(copyTimer);
    try {
      await navigator.clipboard.writeText(url.href);
      linkText.textContent = share.dataset.copied!;
      copyTimer = window.setTimeout(() => (linkText.textContent = share.dataset.label!), 2400);
    } catch {
      field.hidden = false;
      field.value = url.href;
      field.focus();
      field.select();
    }
  });
  function readLoop() {
    const values = new URLSearchParams(location.hash.slice(1)).get('loop')?.split(',');
    if (values?.length !== 3 || !values.every((v) => /^\d+(?:\.\d+)?$/.test(v))) return;
    const [time, ...durations] = values.map(Number);
    if (
      time > period ||
      !ranges.every((s, i) => durations[i] >= Number(s.min) && durations[i] <= Number(s.max))
    )
      return;
    ranges.forEach((s, i) => (s.value = String(durations[i])));
    now = time;
    mark();
    document.fonts.ready.then(() =>
      root.querySelector('#cut-moment')!.scrollIntoView({ behavior: 'instant' }),
    );
  }
  save.addEventListener('click', async () => {
    const label = save.querySelector('span')!;
    const start = cutAt - pre(),
      seconds = span();
    save.disabled = true;
    label.textContent = save.dataset.saving!;
    try {
      const { makeLoop } = await import('./loop');
      const blob = await makeLoop(
        start,
        seconds,
        (n) => (label.textContent = save.dataset.saving + ' ' + n + '%'),
      );
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'moment-' + wrap(start).toFixed(2) + 's.gif';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      label.textContent = save.dataset.done!;
    } catch {
      label.textContent = save.dataset.failed!;
    } finally {
      save.disabled = false;
      setTimeout(() => {
        if (!save.disabled) label.textContent = save.dataset.label!;
      }, 2600);
    }
  });
  const observer = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.target === stage) stageIn = e.isIntersecting;
      else printIn = e.isIntersecting;
    }
    schedule();
  });
  observer.observe(stage);
  observer.observe(paper);
  document.addEventListener('visibilitychange', schedule);
  calm.addEventListener('change', () => {
    rolling = replaying = !calm.matches;
    schedule();
  });
  elapsed = pre();
  update();
  readLoop();
  window.addEventListener('hashchange', readLoop);
}
