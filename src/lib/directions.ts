import { getPaperByKey, home, webPath } from './data';

// Preserve design numbers when an exhibition brings newer studies to the front.
export const sequence = Object.keys(home.questions);
export const directionURL = (slug: string) => '/directions/' + slug + '/';
export const galleryURL = (slug: string) => '/directions/?view=all#preview-' + slug;
export const designNumber = (slug: string) => String(sequence.indexOf(slug) + 1).padStart(2, '0');
const studies = home.beliefs.flatMap(({ studies }) => studies);
const assigned = home.beliefs.flatMap(({ studies, related }) => [...studies, ...related]);
if (
  new Set(home.beliefs.map(({ id }) => id)).size !== home.beliefs.length ||
  new Set(assigned).size !== assigned.length ||
  assigned.length !== sequence.length ||
  sequence.some((slug) => !assigned.includes(slug))
) {
  throw new Error(
    '[content/home.yaml] Give each belief a unique ID and assign every design exactly once.',
  );
}
export const originals = sequence.filter((slug) => !studies.includes(slug));
export const tourOrder = [...studies, ...originals];

// Keep links to the public work in papers.bib.
const paper = getPaperByKey('synn2026motionsmith');
if (
  !paper?.website ||
  !paper.pdf ||
  !paper.video ||
  paper.fields.demo === 'true' ||
  paper.fields.web_off === 'true'
) {
  throw new Error(
    '[content/papers.bib] The homepages need the public MotionSmith project, PDF and film.',
  );
}
export const motionSmith = {
  project: webPath(paper.website)!,
  pdf: webPath(paper.pdf)!,
  video: webPath(paper.video)!,
};
