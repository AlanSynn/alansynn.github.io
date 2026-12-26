// Use real, separate documents so the two scenes keep their own state and
// pointer coordinates. Each design still opens as an ordinary page without JS.
const picks = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-pick]'));
const slugs = picks.map((b) => b.dataset.pick!);
const compare = document.querySelector<HTMLButtonElement>('button.compare')!;
const dialog = document.querySelector<HTMLDialogElement>('#compare')!;
const panes = dialog.querySelector<HTMLElement>('.panes')!;
const selectors = Array.from(panes.querySelectorAll('select'));
const jump = dialog.querySelector<HTMLSelectElement>('.jump select')!;
const phone = window.matchMedia('(max-width:850px)');
const key = 'direction-comparison';
let selected: string[] = [];
let section = 'top';
function readSelection(raw: string | null) {
  return Array.from(new Set((raw || '').split(',').filter((slug) => slugs.includes(slug)))).slice(
    0,
    2,
  );
}
function showSelection() {
  for (const pick of picks) {
    const pressed = selected.includes(pick.dataset.pick!);
    pick.setAttribute('aria-pressed', String(pressed));
    pick.querySelector('span')!.textContent = pressed ? 'Selected' : 'Select';
  }
  compare.disabled = selected.length !== 2;
  compare.querySelector('span')!.textContent = selected.length + '/2';
  try {
    sessionStorage.setItem(key, selected.join(','));
  } catch {}
}
for (const pick of picks)
  pick.addEventListener('click', () => {
    const slug = pick.dataset.pick!;
    selected = selected.includes(slug)
      ? selected.filter((s) => s !== slug)
      : [...selected, slug].slice(-2);
    showSelection();
  });

function resize() {
  for (const pane of panes.querySelectorAll<HTMLElement>('.window')) {
    const iframe = pane.querySelector('iframe')!;
    const width = pane.clientWidth,
      height = pane.clientHeight;
    if (!width || !height) continue;
    const compact = panes.dataset.size === 'phone';
    const w = compact ? 390 : Math.max(1200, width);
    const scale = Math.min(width / w, 1);
    iframe.style.width = w + 'px';
    iframe.style.height =
      (compact ? Math.min(844, Math.ceil(height / scale)) : Math.ceil(height / scale)) + 'px';
    iframe.style.transform = 'scale(' + scale + ')';
  }
}
const groupButtons = dialog.querySelectorAll<HTMLButtonElement>('.sizes button,.switch button');
function view() {
  groupButtons.forEach((b) =>
    b.setAttribute(
      'aria-pressed',
      String(b.value === panes.dataset.view || b.value === panes.dataset.size),
    ),
  );
  resize();
}
groupButtons.forEach((b) =>
  b.addEventListener('click', () => {
    if (b.closest('.switch')) panes.dataset.view = b.value;
    else panes.dataset.size = b.value;
    view();
  }),
);
const windows = new ResizeObserver(resize);
panes.querySelectorAll('.window').forEach((pane) => windows.observe(pane));
function moveToSection(frame: HTMLIFrameElement) {
  const target = frame.contentDocument?.getElementById(section);
  if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
}
// Replace whole frames when changing designs. Setting the src of a live
// iframe would add a history entry for each selection inside the dialog.
function loadPreview(frame: HTMLIFrameElement, url: string, title: string) {
  // Retain Astro's scoped style attribute on the replacement.
  const next = frame.cloneNode(false) as HTMLIFrameElement;
  next.title = title;
  next.src = url;
  next.addEventListener('load', () => {
    const doc = next.contentDocument;
    if (!doc) return;
    if (doc.documentElement.dataset.design) moveToSection(next);
    // Back should leave the comparison, even after following in-page links.
    doc.addEventListener('click', (e) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href]');
      if (
        !a ||
        e.defaultPrevented ||
        e.button !== 0 ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey
      )
        return;
      if (
        a.origin !== location.origin ||
        a.target ||
        a.hasAttribute('download') ||
        a.getAttribute('href') === '#'
      )
        return;
      e.preventDefault();
      doc.location.replace(a.href);
    });
    doc.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !doc.querySelector('dialog[open]'))
        dialog.close();
    });
  });
  frame.replaceWith(next);
}
jump.addEventListener('change', () => {
  section = jump.value;
  for (const frame of panes.querySelectorAll('iframe')) {
    if (frame.contentDocument?.documentElement.dataset.design) moveToSection(frame);
    else loadPreview(frame, frame.src, frame.title);
  }
  jump.value = '';
  resize();
});
function updateFrames() {
  selectors.forEach((select, i) => {
    const slug = selected[i];
    const pane = select.closest('section')!;
    select.value = slug;
    const url = '/directions/' + slug + '/';
    const frame = pane.querySelector('iframe')!;
    pane.querySelector('a')!.href = url;
    pane.querySelector('.gesture')!.textContent = select.selectedOptions[0].dataset.gesture!;
    if (frame.getAttribute('src') !== url) loadPreview(frame, url, select.selectedOptions[0].text);
  });
  showSelection();
  view();
}
selectors.forEach((select, i) =>
  select.addEventListener('change', () => {
    const slug = select.value;
    if (slug === selected[1 - i]) selected.reverse();
    else selected[i] = slug;
    updateFrames();
    history.replaceState(history.state, '', '?compare=' + selected.join(','));
  }),
);
function openPair() {
  if (selected.length !== 2 || dialog.open) return;
  panes.dataset.size = phone.matches ? 'phone' : 'full';
  panes.dataset.view = 'a';
  section = 'top';
  dialog.showModal();
  updateFrames();
}
compare.addEventListener('click', () => {
  if (selected.length !== 2) return;
  history.pushState({ fromGallery: true }, '', '?compare=' + selected.join(','));
  openPair();
});
dialog.addEventListener('close', () => {
  for (const frame of panes.querySelectorAll('iframe')) {
    const blank = frame.cloneNode(false) as HTMLIFrameElement;
    blank.removeAttribute('src');
    frame.replaceWith(blank);
  }
  if (new URLSearchParams(location.search).has('compare')) {
    if (history.state?.fromGallery) history.back();
    else history.replaceState(null, '', location.pathname);
  }
});
function route() {
  const pair = readSelection(new URLSearchParams(location.search).get('compare'));
  if (pair.length === 2) {
    selected = pair;
    if (dialog.open) updateFrames();
    else openPair();
  } else if (dialog.open) dialog.close();
}
window.addEventListener('popstate', route);
try {
  selected = readSelection(sessionStorage.getItem(key));
} catch {}
showSelection();
route();
export {};
