import { getPaperByKey, home, webPath } from './data';

// Keep neighbours visually distinct when stepping through the gallery.
export const sequence = Object.keys(home.questions);
export const directionURL = (slug: string) => '/directions/' + slug + '/';

// All ten scenes refer to the same public work. Keep its links in papers.bib.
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
