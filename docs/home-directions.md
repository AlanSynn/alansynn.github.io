# Interactive homepage designs

Open [the gallery](https://alansynn.com/directions/) for a 40-second tour and ten working homepages. The tour is a silent recording of browser interactions. Choose a chapter above the video, then use **Open this design** to try it. Each gallery image also opens its homepage. The gallery and previews are public by URL, omitted from the sitemap and Pagefind, and marked `noindex, nofollow`.

## Choosing a homepage

[Compare the geometry and studio views](https://alansynn.com/directions/?compare=volume,studio). Change either selection in place. Choose a section to take both pages to the same point, including **What’s next**. On narrow screens, use A and B to switch between the two running pages. The URL records the pair. Drawings and individual edits stay in the tab.

For a graphics audience, start with **A Gesture in the Round**. It turns [a question from Alan’s essay](https://alansynn.com/blog/on-truth-computer-research/) into an editing operation. The visitor separates two visits to the same point in a drawing, edits one and checks the other. For a conversation about working with artists, **Behind the Elephant** lets the visitor choose a mechanism before seeing how closely it followed a drawing. The artist chose the lowest scoring one. What did his choice capture that the score missed?

| Design | Try this | Research question |
| --- | --- | --- |
| [Living Ink](https://alansynn.com/directions/ink/) | Bend a koi’s path and inspect the paired samples | Which moments survive a local edit? |
| [A Gesture in the Round](https://alansynn.com/directions/volume/) | Rotate a stroke through time and [move one visit to the crossing](https://alansynn.com/directions/volume/#crossing) | What information does an editor need beyond geometry? |
| [The Way Down](https://alansynn.com/directions/reel/) | Turn a filmed crank and recut a fall | Where might a physical return depart from a sketch? |
| [The Drawing Machine](https://alansynn.com/directions/linkage/) | Drag the crank pin, inspect the construction and save a print | Which machine should an artist build to draw a particular line? |
| [A Shy Hello](https://alansynn.com/directions/score/) | Edit the hold and try the same path with no pause | How much of an expression comes from timing? |
| [Behind the Elephant](https://alansynn.com/directions/studio/) | Turn over an automaton and [compare mechanisms](https://alansynn.com/directions/studio/#choose) before seeing the scores | Which alternatives are worth keeping? |
| [Pull a Word](https://alansynn.com/directions/type/) | Stretch a word and protect another | Who decides what gives way? |
| [A Pull on a Thread](https://alansynn.com/directions/lesson/) | Predict the roll, change the angle and find the reversal | Does a preview teach a principle that transfers? |
| [A Reading Lamp](https://alansynn.com/directions/fold/) | Fold one shade, then link the two | Who else is affected by a correction? |
| [Before the Bow](https://alansynn.com/directions/intentions/) | Compare two bows and lengthen the hold on one | Can the wait change independently of the reach? |

The reported artist choices come from [MotionSmith](https://alansynn.com/projects/motionsmith/). The three match scores appear at [2:03 in the demonstration film](https://alansynn.com/videos/motionsmith-demo.mp4#t=123.26). The frame counts in **The Way Down** describe that film. Changing its timing is a video edit. The pause in **A Gesture in the Round** is an illustrative example. An exported STL represents a gesture in space and time. It has no fabrication or structural guarantee.

## Adoption and maintenance

1. In [content/home.yaml](../content/home.yaml), change `active: classic` to a design slug, for example `active: volume`. Restore `classic` to switch back.
2. Run `just dev` to inspect `/`. Astro renders the chosen page at the root with public profile metadata, search indexing, the original section anchors and no design selector. The preview URL stays available.
3. Review the first-person statements and proposed experiments in [content/home.yaml](../content/home.yaml) and the chosen page’s copy in [content/directions/](../content/directions/). The classic and interactive pages share the existing publication, project, news and CV data. Each scene has a strict list of required labels in [the content schema](../src/lib/content-schema.ts).

After changing a scene, run `just web` and `bun run preview`. In another terminal, record the gallery assets with Playwright on localhost.

```sh
node scripts/direction-previews.mjs
node scripts/direction-tour.mjs
node scripts/direction-tour.mjs --phone
```

Use `PREVIEW_URL` for a different local origin. The desktop and touch recordings need FFmpeg with libx264. Pass a space-separated list of slugs to retake individual shots. Regenerate the recordings after reordering the gallery. Only the assembled films and stills go into `public/directions/`.
