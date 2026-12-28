// content-schema.ts: strict Zod schemas for every structured YAML in content/.
// .strict(): an unknown key (typo / dead field) fails the build loudly, not
// silently: the failure mode that once left tagline/skills.yaml/bibtex_show
// edited-but-ignored. Three cross-ref rules at the bottom (all THROW):
// abbr∈venues, featured→selected, and only/except target ids ∈ targets.yaml.

import { z } from 'astro/zod';
import { words as acorns } from '../components/characters/acorns/words';
import { words as meadow } from '../components/characters/meadow/words';
import { words as seesaw } from '../components/characters/seesaw/words';
import { words as send } from '../components/characters/send/words';
import { words as shadows } from '../components/characters/shadows/words';

const text = z.string().trim().min(1);
export const characterProgramSchema = z
  .object({
    series: z
      .array(
        z
          .object({
            id: z.string().regex(/^[a-z]+$/),
            film: z.string().regex(/^[a-z]+$/),
            /** The scene where the gallery opens these designs, if it is not the first one. */
            opens: z.enum(['next']).optional(),
            first: text,
            last: text,
            text,
            chapters: z.record(
              z.string().regex(/^[a-z]+$/),
              z.object({ focus: text, seconds: z.number().int().positive() }).strict(),
            ),
          })
          .strict(),
      )
      .min(1),
    aim: text,
    bio: text,
    conviction: text,
    invitation: text,
    research: z
      .object({
        title: text,
        case: text,
        project: text,
        assistant: text,
        prompt: text,
        reveal: text,
        sketch: text,
        built: text,
        foundation: text,
        fabrication: z.array(z.object({ name: text, detail: text }).strict()).length(5),
        steps: z
          .array(
            z
              .object({
                id: z.enum(['character', 'motion', 'body', 'perception']),
                field: text,
                title: text,
                text,
                help: text,
                caption: text,
              })
              .strict(),
          )
          .length(4)
          .refine((rows) => new Set(rows.map((r) => r.id)).size === rows.length),
        play: text,
        pause: text,
        time: text,
        keep: text,
        again: text,
        second: text,
        reset: text,
        first: text,
        last: text,
        next: text,
        links: z.array(
          z.object({ name: text, text, href: z.string().regex(/^(?:\/(?!\/)|#).+/) }).strict(),
        ),
      })
      .strict(),
  })
  .strict();

// Zod 4 treats an enum-keyed record as exhaustive. A missing button label or
// an unused spelling in a scene should fail at build time, even in client code.
const toyFields = `toyTitle toyText toyNote toySize toyPull toyPlay toyPrint toySave toyFile toySheet
  toyPullHere toyStrap toySteps toyCheck`;
/** What every story after 05 says: how to get there, its two questions, and what its two pictures show. */
const after = 'on then waits next last picture_next picture_last';
const characterFields: Record<string, string> = {
  hello: `first middle last word intro cast bori pip kit rabbit bird robot draw drawMore wave
    audition recording send copied manual replay pause reset live yours received firstTake
    compare explain scrub save printTitle printNote`,
  pencil: `headline subject yours say hello first intro image newImage hint transfer customHint
    drawHint blank play replay stop resume draw redraw cancel reshape shorten start save
    fileHint fileName pad tug keys keyHint drawKeys made recorded tooSmall pencilDown
    pencilUp paw ear bag top left right`,
  audition: `title middle end intro purpose invitation a b choose chosen fresh directed replay step
    stepCount undo reset notes performer still left right titleNotes lead pinned basis
    empty pause wave finish short mid long low shoulder high quiet little spring noGuess
    guessShort guessLong guessLow guessHigh guessQuiet guessSpring hold held compare kept
    edited prefers longer shorter higher lower bigger smaller and custom back method detail
    rule offer research remove weight forgotten`,
  table: `defaultName title1 title2 intro stance still board hand pull take cutting small cut
    stamp paw ear head pullEar longer shorter wheelPaw wheelEar wheelHead after earlier
    together play over ask room all allNote allLate allFits part partNote partFits shorten
    both keep home homeText herName herColor persimmon marigold rose moss bare print
    cutfile holdsAll holdsKept cutNote wireGuide boardProfile cutLead cutEnd cutBridge cutLeg cutWheel
    inner stem tip rest mitten glueBack glueFront window back behind skewerPaw
    skewerHead feet flags lead tail boardHow needs step1 step2 step3 step4 step5 step6
    step7 check onCard onPaper unbuilt`,
  send: `${after} ${send}`,
  seesaw: `${after} ${seesaw}`,
  meadow: `${after} ${meadow}`,
  acorns: `${after} ${acorns}`,
  shadows: `${after} ${shadows}`,
  stage: `headline intro headline_back picture_one picture_two hint_bori still_bori rushed_bori
    startled_bori met_bori let_bori far_bori apart_bori lead_bori more_bori next_bori
    grown_bori size_bori hint_mo still_mo rushed_mo startled_mo met_mo let_mo far_mo
    apart_mo lead_mo next_mo paw_bori paw_mo ear pull lamp_bori lamp_mo hold again`,
  under: `headline intro picture bori mo first second between hint cutting wood small pull size
    came fled rushed fast unsure next same turn again paw_bori paw_mo end wheels board ${toyFields}`,
  twin: `headline intro picture bori paw wire nights hint rushed cutting stay taught now hasty pushed
    far early alone another evening awake usual tired sleepy met_board startled_board left_board
    met_wire startled_wire left_wire fast_wire hurry away luck find mounted ready length shorter calmer
    dares herself yours hers together poked repeat put_on take_off off lying long twelve
    twelve_text end size size_wire count with_wire more touched never short waited too_early simulated
    plan plan_text plan_size unbuilt print save file rabbit`,
  box: `headline intro picture bori mo hint goodbye around own hello still calmed machine pull wait size came
    fled rushed fast unsure again writing small cut soon yours see_back see_front paw crank moment end
    drawTitle drawText drawSize drawNote drawPrint drawSave drawSpin drawFile drawSheet drawUnbuilt
    drawStart drawCheck drawHow drawRods partMo partBori partWheel partLantern partRoller partCrank
    partLever partFront partRight partLeft partLid partFloor partWall partStage partClock`,
  lantern: `headline intro picture hint fast_mo fast_bori loom_bori loom_mo far_mo far_bori
    first_bori first_mo to_bori to_mo same why_mo why_bori more look_mo look_bori
    slid_mo slid_bori swapped tag waits lamp weight_mo weight_bori hold swap drawTitle drawText
    drawNote mo bori pace patience slow cm s mm scale print save file sheet`,
  yours: `headline intro picture hint drawing nobody coat bigger same smaller take late wait
    rushed startled met let far apart lead other face paper paw eye mouth friend crayons raspberry sun
    sky mint cocoa borrow bird tall many new again ${toyFields}`,
};
export function characterSchema(slug: string) {
  if (!Object.hasOwn(characterFields, slug))
    throw new Error(`[content/characters/${slug}.yaml] Unknown design`);
  const fields = characterFields[slug].trim().split(/\s+/);
  return z
    .object({
      name: text,
      summary: text,
      gesture: text,
      accent: z.string().regex(/^#[0-9a-f]{6}$/i),
      bridge: text,
      question: text,
      test: text,
      copy: z.record(z.enum(fields), text),
    })
    .strict();
}

export const homeSchema = z
  .object({
    active: z.string().regex(/^[a-z][a-z-]*$/),
    field: z.string().min(1),
    shortField: z.string().min(1),
    gallery: z
      .object({
        title: z.string().min(1),
        intro: z.string().min(1),
        archive: z.string().min(1),
        archiveIntro: z.string().min(1),
      })
      .strict(),
    beliefs: z
      .array(
        z
          .object({
            id: z.enum(['qualities', 'gestures', 'creativity', 'reality', 'people']),
            label: z.string().min(1),
            title: z.string().min(1),
            text: z.string().min(1),
            reading: z
              .object({
                label: z.string().min(1),
                href: z.string().regex(/^(?:\/(?!\/)|#).+/),
              })
              .strict(),
            studies: z.tuple([z.string(), z.string()]),
            related: z.array(z.string()),
          })
          .strict(),
      )
      .length(5),
    bio: z.string().min(1),
    invitation: z.string().min(1),
    essays: z.array(z.string()).min(1),
    questions: z.record(
      z.string(),
      z
        .object({
          belief: z.string().min(1),
          essay: z.string().min(1),
          question: z.string().min(1),
          test: z.string().min(1),
        })
        .strict(),
    ),
  })
  .strict();

// Each scene uses a different set of captions and control labels. A record
// with an enum key requires every label and rejects stale or misspelled ones.
const directionFields: Record<string, string> = {
  equal: `title grace intro who invite description chooseA chooseB chosenA chosenB swap undo
    pause play show hide scrub still noPick keptSteady keptSurge keptEdited retained inspect
    ask explain detail edit steady linger control graph place keys again
    reset demo closing real project`,
  after: `title word end intro who sky catch other loop play pause here scrub caption
    instant look skyHint lead walk made preview seek before after save share copied linkField
    saving ready failed
    sample original private article story bridge link`,
  duet: `lead ask first purpose description stage cue offer leave follow room accept reset
    hand keys resting noticed held parted invited heldCue inviteCue next proof idea link
    again`,
  signal: `lead finish first purpose instruction keyboard handle picture scene sample replay
    pause resume reset recording keyboardSend waiting answering received handoff passTitle
    passBody playMessage return passing playing after proof idea link local`,
  spark: `headline intro still_mouse still_touch still_hint live live_hint open open_hint
    fallen fall_hint alone alone_hint sent sent_hint try_1 try_2 try_3 try_4 sky keys petals
    petals_value one all press reset page_title page_yours page_example page_theirs
    page_fall page_make brush_mouse brush_touch taped brushing bare bare_yours bare_theirs
    bare_example bare_fall bare_rule blow back save copy_link copied copy_failed link_note why work
    work_link picture_title picture_move picture_example picture_fall picture_signed fallback pressed`,
  puppet: `headline intro still still_mouse still_touch live live_hint echo echo_hint given
    given_hint grip keys pause play keep reset again_title again free free_empty cued
    count_in count_again choose why work work_link keep_title keep_text copy_link copied
    copy_failed save close chart_title chart_about chart_body chart_move chart_speak
    chart_how chart_signed fallback`,
  proof: `title1 title2 title3 title4 intro stance spec stage fromLeft ahead fromRight move
    swipe print unfold fold flat draw drawLeft drawRight drewLeft drewRight toRight toLeft
    undo blank hand done printTitle print1 print2 print3 print4 print5 printLong printShort
    printCheck printFrom checkTitle1 checkTitle2 make1 or make2 count grip shoes back steps
    left right middle both one folded square wide narrow pulled fixed here squeeze letOut
    believe mechanism project paper`,
  return: `title1 title2 intro stance still tap cue begin more better steady settled drift
    again next yours1 yours2 hang tapYours ready readyMine hearing uneven heard heardMine
    shorter shorterMine longer flip trips expect expectMine agree differ drawn over borrow
    giveBack close1 close2 project essay`,
  glance: `title turn instruction another together intro stance image faces mark keys coast
    profiles reveal second reset firstPin secondPin marked hidden both unchanged share
    prompt caption work essay`,
  beside: `heading end intro stance description rail lower higher reset drag unit high level
    low question open close proof model equal handoff project essay keep next second pair
    one two saved`,
  ink: `question verb intro work hint help arm cancel guide short undo reset play pause bend fish
    why paragraph chart explain try return original changed download example project essay`,
  volume: `title1 title2 title3 identityLead identity label stage turn turnPaper turnSide apart
    whole draw drawAgain drawHere cancel reset drag swipe crossingTitle crossing crossingDo
    crossingLink firstVisit secondVisit visitStill visitMoved visitHelp pauseTitle pause
    pauseDo pauseName pauseHelp seconds secondsLong drawingSame photoAlt photoCredit
    pauseLink yoursTitle yours yoursTook yoursNoCrossing yoursOneCrossing yoursCrossings
    yoursPause yoursNoPause yoursTooShort save nextTitle next nextQuestion nextPaper
    nextEssay`,
  reel: `title1 title2 intro stance project paper crank play pause shots robot robotMaker robotCue
    cheer cheerMaker cheerCue elephant elephantMaker elephantCue fell held frame of still
    downTitle down lu luUp luDown tom tomUp tomDown luAlt tomAlt closeAlt cutTitle marc cut
    marcAlt marcUp downIn legs fall filmed recut same legsAre frame1 frames early late
    together repeats playBoth again edit counted wantTitle want1 want2 drawing essay
    essayText film filmLabel`,
  linkage: `headline end intro purpose credit figure handle help length ratio paper ink violet red
    blue go stop reset hide show save try take shelf load delete clear open title direction
    work project thinking diagram notes limits construction both cycle revolution sheet`,
  score: `intro work headline down example lift hold settle unit liftEnd settleStart pause play
    reset skip recover change compare study question evidence conviction paper essay sample
    withHold withoutHold remove restore figure figureShort`,
  studio: `ask1 ask2 intro stance project paper boards turn turnBack shy shyMade shyAnswer shyHow
    shyFront funny funnyMade funnyAnswer funnyHow funnyFront angel angelMade angelAnswer
    angelHow angelFront chooseTitle choose bars barsAlt barsMatch gears gearsAlt gearsMatch
    cam camAlt camMatch match you tom covered choseBars choseGears choseCam why rebuilt
    cutTitle cut edge pull pause play shapes circle tomCam armCam legCam steep flat lift
    print save need mine sheetTitle sheetCheck sheetCam sheetArm sheetStrap sheetTurn sheet1
    sheet2 sheet3 sheet4 wantTitle want1 want2 essay essayText bench benchText stopFilm
    playFilm`,
  type: `word1 word2 word3 word4 word5 word6 identityLead identity identityMore pull tap keys
    stress took tookTwin gave chosen protect release protected reset q1 a1 l1 q2 a2 l2 q3 a3
    l3 q4 a4 l4 q5 a5 l5 q6 a6 l6 altLu altTom altMarc altSketch altCam altBack yoursTitle
    yours yoursLabel yoursDefault yoursHint save color`,
  lesson: `heading second roll intro brand graphic angle change keys lower raise left stay right
    description resultLeft resultStay resultRight explainLeft explainStay explainRight
    balance retry fallback hello idea work geometry diagram pivot principle assumption
    research title body takeaway image compare sketch cams build project essay`,
  fold: `line1 line2 intro work more lamp illustration drag linked left right link undo degree
    question essayLead essay essayLink projectLead project bridge projectLink`,
  intentions: `first second third intro stance direction shy eager formal shyDetail eagerDetail
    formalDetail compare solo replay step left right scene still caption body paired marker
    title case purpose alt project essay prompt question sketch finished sketchAlt held
    heldPair two stepLabel linger`,
};

export function directionSchema(slug: string) {
  if (!Object.hasOwn(directionFields, slug)) {
    throw new Error(`[content/directions/${slug}.yaml] Unknown design`);
  }
  const fields = directionFields[slug].split(/\s+/);
  return z
    .object({
      name: z.string().min(1),
      summary: z.string().min(1),
      gesture: z.string().min(1),
      accent: z.string().regex(/^#[0-9a-f]{6}$/i),
      copy: z.record(z.enum(fields), z.string().min(1)),
    })
    .strict();
}

// only:/except: on any CV entry: string or list (mirrors lib.typ entry-visible).
const targetList = z.union([z.string(), z.array(z.string())]);

// Shared timeline entry for all 4 cv.yaml sections. body/location optional.
export const timelineEntry = z
  .object({
    period: z.string(),
    title: z.string(),
    location: z.string().optional(),
    body: z.string().optional(),
    // CV/web-only detail the resume omits (a 2nd experience bullet, an advisor
    // line, military service). lib.typ cv-entry renders `more` only when
    // doc != "resume"; the web Timeline concatenates body+more (web mirrors the
    // full CV, never the compact resume).
    more: z.string().optional(),
    // CV-only formal two-line form (academiccv.cls cventry): org renders as the
    // bold grid row and role as the italic line beneath. Optional: when
    // absent the CV falls back to `title` on the grid row. The web and the
    // resume always render `title` and never see org/role.
    org: z.string().optional(),
    role: z.string().optional(),
    only: targetList.optional(),
    except: targetList.optional(),
  })
  .strict();

export const cvSchema = z
  .object({
    education: z.array(timelineEntry),
    experience: z.array(timelineEntry),
    teaching: z.array(timelineEntry),
    activities: z.array(timelineEntry),
    // Invited Talks & Outreach: CV-only section (plan §5.8). Same entry model.
    // Not rendered on the web homepage (only the Typst CV consumes it), but
    // validated here so a typo fails the web build before a bad PDF.
    outreach: z.array(timelineEntry),
    // Further CV-only academic-CV sections (academiccv.cls port), same entry
    // model and same validate-here rationale as outreach:
    //   projects → "Selected Research Projects" (feature-project digest; the
    //     web surfaces research projects as /projects/<slug> pages instead)
    //   service  → "Scholarly Activities" (reviewer/committee service)
    projects: z.array(timelineEntry),
    service: z.array(timelineEntry),
    // Patent Applications: rendered publication-style (hanging label IP1…),
    // so the full citation line lives in `body` (authors, quoted title,
    // application number, dates, applicant) instead of the title/period grid.
    patents: z.array(z.object({ body: z.string() }).strict()),
  })
  .strict();

export const siteSchema = z
  .object({
    name: z.string(),
    short_name: z.string(),
    first_name: z.string(),
    nick_name: z.string(),
    last_name: z.string(),
    title: z.string(),
    browser_title: z.string().optional(),
    affiliation: z.string(),
    affiliation_url: z.url(),
    department: z.string().optional(),
    department_url: z.url().optional(),
    email: z.string(),
    email_obfuscated: z.string(),
    url: z.url(),
    domain: z.string().optional(),
    description: z.string(),
    keywords: z.array(z.string()).default([]),
    advisors: z.array(z.object({ name: z.string(), url: z.url() }).strict()).default([]),
    socials: z
      .array(z.object({ label: z.string(), url: z.string(), icon: z.string() }).strict())
      .default([]),
  })
  .strict();

export const honorsSchema = z.array(
  z
    .object({
      group: z.string(),
      items: z.array(z.string()),
      only: targetList.optional(),
      except: targetList.optional(),
    })
    .strict(),
);

export const referencesSchema = z.array(
  z
    .object({
      name: z.string(),
      role: z.string().optional(),
      affiliation: z.string().optional(),
      department: z.string().optional(),
      email: z.string().optional(),
      url: z.url().optional(),
    })
    .strict(),
);

export const researchInterestsSchema = z
  .object({
    statements: z.array(z.string()),
    focus_areas: z.array(z.string()),
  })
  .strict();

// news: coerce date + validate link so a bad entry fails the build, not NewsList.
export const newsItemSchema = z
  .object({
    date: z.coerce.date(),
    link: z.url().optional(),
    highlight: z.boolean().default(false),
    body: z.string(),
  })
  .strict();

// `type` drives CV pub grouping (journal/conference/preprint); lib.typ heuristics
// only when absent. `color` retired when labels unified to accent: not re-added.
export const venueSchema = z
  .object({
    name: z.string(),
    // url is optional: an entry can exist purely to label the badge: e.g. an
    // under-review paper's "In review" has no venue page to link (linking one
    // would disclose the venue). CompactPub renders name as bare text then.
    url: z.url().optional(),
    type: z.enum(['journal', 'conference', 'preprint']).optional(),
  })
  .strict();
export const venuesSchema = z.record(z.string(), venueSchema);

export const coauthorSchema = z
  .object({
    firstname: z.array(z.string()),
    url: z.url(),
  })
  .strict();
export const coauthorsSchema = z.record(z.string(), z.array(coauthorSchema));

// target id → { blurb, keywords } for targeted PDF variants. Web ignores it.
export const targetSchema = z
  .object({
    blurb: z.string(),
    keywords: z.array(z.string()),
  })
  .strict();
export const targetsSchema = z.record(z.string(), targetSchema);

// Cross-reference integrity (build-time). Mirrors src/lib/papers.ts Paper subset.
interface PaperLike {
  key: string;
  title: string;
  abbr: string | null;
  selected: boolean;
  featured: boolean;
}

interface VenueLike {
  name?: string;
  url?: string;
  color?: string;
  type?: 'journal' | 'conference' | 'preprint';
}

// Both THROW. Each is always an oversight with a 1-line fix, and symmetry beats
// a cosmetic-vs-structural split: when missing-venue was only a warn it lingered
// unfixed, buried in build noise (a bare-text badge shipped). Now both fail the
// build, naming the exact key to add.
//   abbr ∉ venues.yaml → venue badge would render as bare text; add the key.
//   featured without selected → homepage surfaces a paper the CV omits.
export function enforcePaperIntegrity(
  papers: PaperLike[],
  venues: Record<string, VenueLike>,
): void {
  const missingVenues = papers.filter((p) => p.abbr && !(p.abbr in venues));
  if (missingVenues.length > 0) {
    throw new Error(
      `[content] ${missingVenues.length} paper(s) have an abbr with no matching key in content/venues.yaml (the venue badge would render as bare, unlinked text). Add a key for each abbr:\n  ` +
        missingVenues.map((p) => `- ${p.abbr} (${p.key}: ${p.title.slice(0, 60)})`).join('\n  '),
    );
  }

  const asymmetric = papers.filter((p) => p.featured && !p.selected);
  if (asymmetric.length > 0) {
    throw new Error(
      `[content] ${asymmetric.length} paper(s) are featured (web-top) but not selected (PDF): ` +
        `a featured paper must also appear in the CV/resume. Set selected={true} (or featured={false}) in content/papers.bib for:\n  ` +
        asymmetric.map((p) => `- ${p.title.slice(0, 80)}`).join('\n  '),
    );
  }
}

// only:/except: on cv.yaml timeline entries + honors.yaml groups must reference
// real target ids (keys in targets.yaml). A typo like `only: [graphcs]` HIDES
// the entry everywhere: web (only is defined → entry hidden as target-specific)
// AND every PDF target (no target matches the typo): a silent vanish with no
// build signal. Throws naming each offender + the known target ids.
export function enforceTargetFlags(
  entries: { only?: string | string[]; except?: string | string[] }[],
  targetIds: string[],
  source: string,
): void {
  const known = new Set(targetIds);
  const bad: string[] = [];
  for (const e of entries) {
    for (const fld of ['only', 'except'] as const) {
      const v = e[fld];
      if (v === undefined) continue;
      const ids = Array.isArray(v) ? v : [v];
      // An empty list (only: [] / except: []) is defined-but-empty → the entry
      // is hidden on web (entry-visible returns false) AND every PDF target,
      // with no build signal: the same silent-vanish class as a typo'd id.
      if (ids.length === 0) {
        bad.push(`${source} → ${fld}: [] (empty list hides the entry everywhere)`);
        continue;
      }
      for (const id of ids) if (!known.has(id)) bad.push(`${source} → ${fld}: ${id}`);
    }
  }
  if (bad.length > 0) {
    throw new Error(
      `[content] ${bad.length} only:/except: value(s) are not target ids in content/targets.yaml ` +
        `(a typo here hides the entry on web AND every PDF target: silent vanish). ` +
        `Known target ids: [${targetIds.join(', ') || '(none defined)'}]. Offenders:\n  ` +
        bad.join('\n  '),
    );
  }
}
