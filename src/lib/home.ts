import { getPapers, newsItems } from '@/lib/data';
import type { NewsItem } from '@/lib/data';
import { getCollection } from 'astro:content';
import { getWorkProjects } from '@/lib/projects';

export async function getHomeContent() {
  // `demo` papers (the unpublished example page's fictional entry) never appear
  // in the live publications list: they're resolvable by citekey only. Same for
  // `web_off` papers (a submission held from the web during double-anonymous
  // review): title/authors must not render anywhere, NOT even behind the
  // `hidden` toggle, whose rows stay in the served HTML + the Pagefind index.
  // `hidden` papers collapse behind the homepage "All publications" toggle (still
  // on the PDF resume/CV: the complete formal record). `demo`/`web_off` are
  // fully excluded. See the per-entry flag docs atop content/papers.bib.
  const allPubs = getPapers().filter(
    (p) => p.fields.demo !== 'true' && p.fields.web_off !== 'true',
  );
  const papers = allPubs.filter((p) => p.fields.hidden !== 'true'); // default-visible (international)
  const morePubs = allPubs.filter((p) => p.fields.hidden === 'true'); // behind the toggle

  // Projects = work/engineering only, sorted by year (newest first) via
  // getWorkProjects(): mirrors #publications. The year derives from each
  // project's `period` (end of range) or an explicit `date`; `order` is now just
  // an in-year tiebreaker. Adding a project needs no renumbering. See
  // src/lib/projects.ts.
  const projects = await getWorkProjects();

  // News: newest first, top 8 shown flat (no "more" toggle). content/news.yaml
  // items PLUS blog-post pointers, merged by date. Posts are title-only pointer
  // rows: the description is /blog's job (a digest entry routes, it doesn't
  // reproduce), and are share-of-voice-capped: only the 2 most recent published
  // posts participate, so an active blog can never crowd career news out of the
  // 8 slots. A manual news.yaml item whose `link` contains the post slug
  // suppresses the auto row: an editorial rewrite (or a genuinely newsworthy
  // post announced as an event) wins, a plain duplicate can't double-show.
  const posts = (await getCollection('blog'))
    .filter((p) => !p.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  const postNews: NewsItem[] = posts
    .slice(0, 2)
    .filter((p) => !newsItems.some((n) => n.link?.includes(p.id)))
    .map((p) => ({
      date: p.data.date,
      link: `/blog/${p.id}`,
      body: `On the blog: **${p.data.title}**`,
    }));
  const allNews = [...newsItems, ...postNews].sort((a, b) => b.date.valueOf() - a.date.valueOf());
  const news = allNews.slice(0, 8);

  return { papers, morePubs, projects, news, posts };
}
