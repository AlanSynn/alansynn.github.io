// Use real, separate documents so the two scenes keep their own state and
// pointer coordinates. Each design still opens as an ordinary page without JS.
const picks = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-pick]'));
const slugs = picks.map((b) => b.dataset.pick!);
const compare = document.querySelector<HTMLButtonElement>('button.compare')!;
const dialog = document.querySelector<HTMLDialogElement>('#compare')!;
const collection = dialog.dataset.collection!;
const panes = dialog.querySelector<HTMLElement>('.panes')!;
const selectors = Array.from(panes.querySelectorAll('select'));
const jump = dialog.querySelector<HTMLSelectElement>('.jump select')!;
const phone = window.matchMedia('(max-width:850px)');
const viewButton = document.querySelector<HTMLButtonElement>('button.view');
function showMode() {
  if (!viewButton) return;
  const overview = new URLSearchParams(location.search).get('view') === 'all';
  document.documentElement.classList.toggle('overview', overview);
  const label = overview ? 'Browse by belief' : 'Show all designs in a compact grid';
  viewButton.title = label;
  viewButton.setAttribute('aria-label', label);
}
function pairURL() {
  return (
    (document.documentElement.classList.contains('overview') ? '?view=all&' : '?') +
    'compare=' +
    selected.join(',')
  );
}
viewButton?.addEventListener('click', () => {
  const overview = document.documentElement.classList.contains('overview');
  history.pushState(null, '', overview ? location.pathname : '?view=all');
  showMode();
  window.scrollTo({ top: 0, behavior: 'instant' });
});
const key = collection === 'directions' ? 'direction-comparison' : 'character-comparison';
let selected: string[] = [];
/** The section both frames have jumped to. As long as there is none, each design stands where it opens. */
let section = '';
const place = (frame: HTMLIFrameElement) => section || new URL(frame.src).hash.slice(1) || 'top';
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
    const h = Math.min(compact ? 844 : Math.ceil((w * 2) / 3), Math.ceil(height / scale));
    iframe.style.transform = 'scale(' + scale + ')';
    if (iframe.style.width === w + 'px' && iframe.style.height === h + 'px') continue;
    // When both pages are aligned, keep that alignment as the text reflows.
    // Leave a visitor's manual scroll alone if they have since moved on.
    const doc = iframe.contentDocument;
    const target = doc?.getElementById(place(iframe));
    const rect = target?.getBoundingClientRect();
    if (
      doc &&
      rect &&
      (Math.abs(rect.top) < 1 ||
        (section === 'contact' && rect.bottom <= doc.documentElement.clientHeight + 1))
    ) {
      // The two browsing contexts have independent rendering cycles. Wait
      // for the child to update its viewport units before restoring the jump.
      doc.defaultView?.addEventListener('resize', () => moveToSection(iframe), { once: true });
    }
    iframe.style.width = w + 'px';
    iframe.style.height = h + 'px';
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
  const target = frame.contentDocument?.getElementById(place(frame));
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
    const { href, gesture } = select.selectedOptions[0].dataset;
    const frame = pane.querySelector('iframe')!;
    pane.querySelector('a')!.href = href!;
    pane.querySelector('.gesture')!.textContent = gesture!;
    if (frame.getAttribute('src') !== href)
      loadPreview(frame, href!, select.selectedOptions[0].text);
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
    history.replaceState(history.state, '', pairURL());
  }),
);
function openPair() {
  if (selected.length !== 2 || dialog.open) return;
  panes.dataset.size = phone.matches ? 'phone' : 'full';
  panes.dataset.view = 'a';
  section = '';
  dialog.showModal();
  updateFrames();
}
compare.addEventListener('click', () => {
  if (selected.length !== 2) return;
  history.pushState({ fromGallery: true }, '', pairURL());
  openPair();
});
for (const shortcut of document.querySelectorAll<HTMLAnchorElement>('a[data-pair]')) {
  shortcut.addEventListener('click', (e) => {
    if (e.button !== 0 || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    selected = readSelection(new URL(shortcut.href).searchParams.get('compare'));
    history.pushState({ fromGallery: true }, '', shortcut.href);
    openPair();
  });
}
dialog.addEventListener('close', () => {
  // close fires asynchronously. A quick Forward can reopen the pair first.
  if (dialog.open) return;
  for (const frame of panes.querySelectorAll('iframe')) {
    const blank = frame.cloneNode(false) as HTMLIFrameElement;
    blank.removeAttribute('src');
    frame.replaceWith(blank);
  }
  if (new URLSearchParams(location.search).has('compare')) {
    if (history.state?.fromGallery) history.back();
    else {
      const url = new URL(location.href);
      url.searchParams.delete('compare');
      history.replaceState(null, '', url);
    }
  }
});
function route() {
  showMode();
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
