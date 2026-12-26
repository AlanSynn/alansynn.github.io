import { site } from '@/lib/data';

const sameAs = (site.socials ?? [])
  .map((s: { url: string }) => s.url)
  .filter((u: string) => !u.startsWith('mailto:'))
  // sameAs must be absolute: the CV social entry is a root-relative path.
  .map((u: string) => (/^https?:\/\//.test(u) ? u : `${site.url}${u}`));

// The site owner as a schema.org entity. `@id` gives it a stable identity that
// other pages' JSON-LD can point at (BlogPosting author does, via the
// conditional below). Real profile photo, not the og composite: entity
// identity wants a face. alternateName carries BOTH public name variants so
// queries on the legal name ("DoangJoo Synn") resolve to the same entity.
const legalName = `${site.first_name} ${site.last_name}`;
export const personNode = {
  '@type': 'Person',
  '@id': `${site.url}/#person`,
  name: site.name,
  alternateName: [site.short_name, legalName],
  description: site.description,
  jobTitle: site.title,
  url: site.url,
  image: `${site.url}/profile-photo.webp`,
  worksFor: { '@type': 'Organization', name: site.affiliation },
  subjectOf: { '@type': 'WebSite', url: site.url },
  ...(site.keywords?.length ? { knowsAbout: site.keywords } : {}),
  sameAs,
};
// Top-level WebSite node: Google's site-name SERP feature reads `name`/
// `alternateName` from exactly this shape (the nested Person.subjectOf node
// has no name and is ignored for it). Emitted alongside the ProfilePage.
export const websiteNode = {
  '@type': 'WebSite',
  '@id': `${site.url}/#website`,
  url: site.url,
  name: site.short_name,
  alternateName: [legalName],
  publisher: { '@id': `${site.url}/#person` },
};
