// Run after just web. The self-contained reader stays outside Astro's output.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { marked } from 'marked';
const root = 'content/blog-drafts/';
const read = (path) => readFileSync(path, 'utf8');
const data = (path, mime) =>
  'data:' + mime + ';base64,' + readFileSync(root + path).toString('base64');
const entries = [];
function entry(id, title, group, html, tags = '') {
  const prose = html
    .replace(/<details\b[\s\S]*?<\/details>/g, '')
    .split(/<h[1-6][^>]*>References/)[0]
    .replace(/<(figure|h[1-6]|table|sup|style|pre)\b[^>]*>[\s\S]*?<\/\1>/g, '')
    .replace(/<[^>]+>|\[\d+\]/g, '')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&\w+;/g, ' ');
  const words = prose.match(/[\p{L}\p{N}]+(?:[.’'‑-][\p{L}\p{N}]+)*/gu)?.length;
  if ((html.match(/<figure data-scene=/g) || []).length < 2)
    throw Error('Missing scenes in ' + title);
  entries.push({
    id,
    title,
    group,
    html,
    words,
    key: [title, group, tags, prose].join(' ').toLowerCase(),
  });
}

for (const name of readdirSync(root).filter((n) => /^\d+-.*\.md$/.test(n))) {
  const s = read(root + name),
    id = parseInt(name);
  const html = marked
    .parse(s.slice(s.indexOf('\n')))
    .replace(
      /<p><img src="(scenes\/[^"]+)" alt="([^"]*)"><\/p>/g,
      (_, file, alt) =>
        '<figure data-scene="' +
        file +
        '">' +
        read(root + file) +
        '<figcaption>' +
        alt +
        '</figcaption></figure>',
    )
    .replace(
      /<p><a href="(clips\/[^"]+)"><img src="([^"]+)" alt="([^"]*)"><\/a><\/p>\s*<p><em>(.*?)<\/em><\/p>/g,
      (_, clip, poster, alt, caption) =>
        '<figure data-film><video controls playsinline muted preload="none" aria-label="' +
        alt +
        '" poster="' +
        data(poster, 'image/webp') +
        '" src="' +
        data(clip, 'video/mp4') +
        '"></video><figcaption>' +
        caption +
        '</figcaption></figure>',
    )
    .replace(
      /<p>(<img src="[^"]+\.webp" alt="[^"]*">)<\/p>\s*<p><em>(.*?)<\/em><\/p>/g,
      (_, image, caption) =>
        '<figure data-photo>' + image + '<figcaption>' + caption + '</figcaption></figure>',
    )
    .replace(
      /<img src="([^"]+)"/g,
      (_, file) =>
        '<img src="' + data(file, file.endsWith('.svg') ? 'image/svg+xml' : 'image/webp') + '"',
    )
    .replace(/href="(?!https?:|#|mailto:)([^"]+)"/g, (_, file) =>
      /^\d+-[^/]+\.md$/.test(file) ? 'href="#' + parseInt(file) + '"' : 'href="../' + file + '"',
    )
    .replaceAll('<table>', '<div class="table"><table>')
    .replaceAll('</table>', '</table></div>');
  entry(
    id,
    s.split('\n')[0].slice(2),
    s
      .match(/\*\*Theme:\*\* ([^|]+)/)[1]
      .trim()
      .replace(/^[A-Z]\. /, ''),
    html,
    s.match(/\*\*Candidate tags:\*\* (.+)/)[1],
  );
}
entries.sort((a, b) => a.id - b.id);

for (const name of readdirSync('content/blog').filter((n) => n.endsWith('.typ'))) {
  const slug = name.slice(0, -4);
  const page = read('dist/blog/' + slug + '/index.html');
  const html = page
    .split('<div class="prose">')[1]
    .split('</div><div class="psub">')[0]
    .replaceAll('href="/', 'href="https://alansynn.com/');
  const id = slug === 'when-the-score-stops-mattering' ? 'score' : slug;
  const group =
    id === 'score'
      ? 'Unlisted essay'
      : slug === 'usage-guide'
        ? 'Writing guide'
        : 'Published essay';
  entry(id, page.match(/<h1>(.*?)<\/h1>/)[1], group, html);
}
const doc = read('scripts/essay-reader.html')
  .replace('/*TOKENS*/', () => read('src/styles/tokens.css'))
  .replace('/*PLAYER_CSS*/', () => read('src/styles/scene-player.css'))
  .replace('/*PLAYER_JS*/', () =>
    read('src/lib/scene-player.js').replace('export function', 'function'),
  )
  .replace('/*DATA*/', () => JSON.stringify(entries).replaceAll('<', '\\u003c'));
mkdirSync(root + 'dist', { recursive: true });
writeFileSync(root + 'dist/index.html', doc);
console.log('Wrote ' + entries.length + ' essays to ' + root + 'dist/index.html');
