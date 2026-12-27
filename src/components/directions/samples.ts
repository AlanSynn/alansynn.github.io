// One decoder serves both individual previews and the desktop contact sheet.
// All previews are opt-in on touch devices and in reduced motion mode.
const clip = document.createElement('video');
clip.muted = true;
clip.playsInline = true;
clip.preload = 'none';
clip.setAttribute('aria-hidden', 'true');
const together = document.querySelector<HTMLButtonElement>('.together')!;
const collection = document.querySelector<HTMLElement>('#compare')!.dataset.collection!;
const images = Array.from(document.querySelectorAll<HTMLElement>('article .image'));
const columns = Number(together.dataset.columns);
const still = matchMedia('(prefers-reduced-motion: reduce)');
const hover = matchMedia('(hover: hover) and (pointer: fine)');
let current: HTMLButtonElement | undefined;
let frame = 0;
let tiles: CanvasRenderingContext2D[] = [];

function stop() {
  if (!current) return;
  current.setAttribute('aria-pressed', 'false');
  current = undefined;
  clip.pause();
  clip.remove();
  clip.removeAttribute('src');
  clip.load();
  if (frame) clip.cancelVideoFrameCallback(frame);
  frame = 0;
  for (const tile of tiles) tile.canvas.remove();
  tiles = [];
}
function paintAll() {
  if (current !== together) return;
  const w = clip.videoWidth / columns;
  const h = clip.videoHeight / Math.ceil(images.length / columns);
  if (!tiles.length) {
    tiles = images.map((image) => {
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.setAttribute('aria-hidden', 'true');
      image.append(canvas);
      return canvas.getContext('2d', { alpha: false })!;
    });
  }
  tiles.forEach((ctx, i) =>
    ctx.drawImage(clip, (i % columns) * w, Math.floor(i / columns) * h, w, h, 0, 0, w, h),
  );
  frame = clip.requestVideoFrameCallback(paintAll);
}
function start(button: HTMLButtonElement) {
  if (current === button) return;
  stop();
  current = button;
  button.setAttribute('aria-pressed', 'true');
  clip.loop = button === together;
  clip.hidden = true;
  if (clip.loop) {
    clip.src = '/' + collection + '/sheet.mp4';
    frame = clip.requestVideoFrameCallback(paintAll);
  } else {
    clip.src = '/' + collection + '/previews/' + button.dataset.sample + '.mp4';
    button.parentElement!.querySelector('a')!.append(clip);
  }
  clip.play().catch(() => {
    if (current === button) stop();
  });
}
clip.addEventListener('playing', () => {
  clip.hidden = false;
});
clip.addEventListener('ended', stop);
clip.addEventListener('error', stop);
const visibility = new IntersectionObserver((entries) => {
  for (const e of entries) if (!e.isIntersecting && current === e.target) stop();
});
if (typeof clip.requestVideoFrameCallback !== 'function') together.hidden = true;
visibility.observe(together);
together.addEventListener('click', () => (current === together ? stop() : start(together)));
for (const button of document.querySelectorAll<HTMLButtonElement>('[data-sample]')) {
  const preview = button.parentElement!;
  visibility.observe(button);
  let timer = 0;
  function clear() {
    clearTimeout(timer);
  }
  preview.addEventListener('pointerenter', (event) => {
    if (still.matches || !hover.matches || event.pointerType !== 'mouse') return;
    timer = window.setTimeout(() => {
      if (current !== together && !document.hidden && !document.querySelector('dialog[open]'))
        start(button);
    }, 240);
  });
  preview.addEventListener('pointerleave', (event) => {
    clear();
    if (current === button && event.pointerType === 'mouse') stop();
  });
  button.addEventListener('click', () => {
    clear();
    if (current === button) stop();
    else start(button);
  });
}
still.addEventListener('change', stop);
document.addEventListener('visibilitychange', stop);
document.querySelector('button.view')?.addEventListener('click', stop);
window.addEventListener('popstate', stop);
document
  .querySelectorAll('dialog')
  .forEach((dialog) => dialog.addEventListener('beforetoggle', stop));
export {};
