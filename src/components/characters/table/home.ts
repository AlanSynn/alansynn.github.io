// Take her home: her name, her color, and everything needed to build her on paper or in wood.

import { cutfile } from './cut';
import type { Maker } from './maker';
import { boardLengths, pages } from './sheet';

export function home(root: HTMLElement, maker: Maker) {
  const get = <T extends HTMLElement>(q: string) => root.querySelector<T>(q)!,
    say = JSON.parse(document.querySelector('[data-say]')!.textContent!) as Record<string, string>;
  const name = get<HTMLInputElement>('[data-name]'),
    paints = [...root.querySelectorAll<HTMLButtonElement>('[data-paint]')],
    stack = get('[data-stack]');
  const print = () =>
    pages({ name: maker.name, body: maker.body, wheels: maker.wheels, cut: maker.cut(), say });
  let near = false,
    stale = true,
    request = 0;

  /** The pages on the table are the pages that come out of the printer. */
  function show() {
    request = 0;
    if (!near || !stale) return;
    stale = false;
    const list = print();
    stack.replaceChildren(
      ...list.map((page) => {
        const el = document.createElement('div');
        el.innerHTML = page;
        return el;
      }),
    );
    stack.style.setProperty('--count', String(list.length));
    get('[data-holds]').textContent = boardLengths(
      maker.kept ? say.holdsKept : say.holdsAll,
      maker.cut().long,
    );
  }
  const refresh = () => {
    stale = true;
    request ||= requestAnimationFrame(show);
  };

  name.addEventListener('input', () => {
    maker.name = name.value.trim() || name.defaultValue;
    maker.say('name');
  });
  name.addEventListener('blur', () => {
    name.value = maker.name;
  });
  for (const p of paints)
    p.addEventListener('click', () => {
      maker.body = { ...maker.body, tint: p.dataset.paint! };
      maker.say('body');
    });
  get('[data-print]').addEventListener('click', () => {
    const box = document.createElement('div');
    box.className = 'sheets';
    box.innerHTML = print().join('');
    const style = document.createElement('style');
    style.textContent =
      '.sheets{display:none}@page{margin:10mm}@media print{html,body{background:#fff!important;margin:0!important}body>:not(.sheets){display:none!important}.sheets{display:block}.sheets svg{display:block;width:190mm;height:259mm;break-after:page;print-color-adjust:exact;-webkit-print-color-adjust:exact}.sheets svg:last-child{break-after:auto}}';
    document.body.append(style, box);
    addEventListener(
      'afterprint',
      () => {
        box.remove();
        style.remove();
      },
      { once: true },
    );
    window.print();
  });
  get('[data-cutfile]').addEventListener('click', () => {
    const url = URL.createObjectURL(
      new Blob([cutfile(maker.name, say, maker.body, maker.wheels, maker.cut())], {
        type: 'image/svg+xml',
      }),
    );
    const a = document.createElement('a');
    a.href = url;
    a.download = `${
      maker.name
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-|-$/g, '') || 'bori'
    }-says-hello.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  });
  const tell = () => {
    for (const p of paints)
      p.setAttribute('aria-pressed', String(p.dataset.paint === maker.body.tint));
    if (document.activeElement !== name) name.value = maker.name;
  };
  maker.on(() => {
    tell();
    refresh();
  });
  new IntersectionObserver(
    ([e]) => {
      near = e.isIntersecting;
      refresh();
    },
    { rootMargin: '400px' },
  ).observe(root);
  document.fonts.ready.then(refresh);
  tell();
  root.dataset.ready = '';
}
