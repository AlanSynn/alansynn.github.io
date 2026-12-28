# Interactive homepage designs

## They have met. Now what?

The newest series in [the character gallery](https://alansynn.com/characters/) goes on where the story of *05 · Meet Me Halfway* ends. Bori and Mo have met, and the two of them stay. Each homepage begins with both scenes of 05, unchanged. Then the camera travels on through the same clearing without a cut, and Bori and Mo make something together. In the last scene the little ones of the forest join in, and the next one is the visitor’s to make. A [115-second film](https://alansynn.com/characters/after.mp4) shows all five.

| Homepage | What Bori and Mo make | Try it | What is left to the visitor |
| --- | --- | --- | --- |
| [11 · Someone to Send](https://alansynn.com/characters/send/#next) | A wooden walker that goes ahead, because the little ones hide from a giant | Pull its short leg and see in the grass where it would walk. Let it go, and hold it still until they dare to come out. | A walker for every little one, each with a walk of its own |
| [12 · A Lift for a Giant](https://alansynn.com/characters/seesaw/#next) | A plank on a log, so that Bori sees what a giant sees | Lean Mo on the plank. Then roll the log closer to Mo and try again. | How few friends it takes to lift a giant |
| [13 · One Line, Two Sizes](https://alansynn.com/characters/meadow/#next) | An arm of four branches that ties a small paw to a giant pen | Take Bori’s paw and draw. Mo draws the same line in the grass, three times as big. Move the pin to change that. | A drawing for the others to run along, and a picture of it to keep |
| [14 · Something to Dance To](https://alansynn.com/characters/acorns/#next) | A music box from a hollow log and some acorns | Turn the crank and put in the acorn that is missing. | A dance for the little ones, and a link that plays it for somebody else |
| [15 · Tell the Others](https://alansynn.com/characters/shadows/#next) | A shadow theatre with a sheet and an oil lamp | Carry a small wooden rabbit to the lamp until its shadow is a giant. Then wait. | A puppet drawn in one line, its first meeting with Mo, and a page to print it |

Every last scene also says how to try the same thing at a table, with a ruler and a few coins or two rubber bands. The walker, the plank, the arm, the log and the lamp follow their own lengths, weights and angles, so a visitor can find out something that nobody has scripted. None of them has been built in wood yet. The scenes share [after/](../src/components/characters/after/) and the listeners of 05.

## One meeting, five machines

The second series starts from *05 · Meet Me Halfway* too and adds the idea of *04 · A Hello You Can Hold*. Bori still has to wait for Mo. Now each homepage also opens up a machine behind that hello, and the visitor finds it by using it. On a board that moves 15 cm a second, a wait is a length of wood. The slot between its two edges is the distance between the two characters. A [76-second film](https://alansynn.com/characters/halfway.mp4) shows all five.

| Homepage | Try it | Where the machine is |
| --- | --- | --- |
| [06 · Under the Clearing](https://alansynn.com/characters/under/) | Wait with Bori and watch a board being cut. Pull the wait shorter and see Mo’s answer at once. Let Mo go first. | Under the grass |
| [07 · The Wooden Twin](https://alansynn.com/characters/twin/) | Teach a wooden rabbit a hello, let it go alone, then give it a whisker so that it waits for Mo and not for a number of seconds. | On a cart, in Bori’s place |
| [08 · The Forest in a Box](https://alansynn.com/characters/box/) | Turn a crank through the meeting, turn it back into a goodbye, and turn the box around to find two cams. Say your own hello and the box cuts two new ones. | Behind the scenery |
| [09 · By Lantern Light](https://alansynn.com/characters/lantern/) | Carry a light. Inside its circle the fur is gone. Move the weight you find there and a shy character becomes a bold one. | Inside the fur |
| [10 · Somebody You Imagined](https://alansynn.com/characters/yours/) | Draw somebody in one line. They stand up and greet Mo in their own time. Print them as a paper toy. | In a toy made of paper |

All five play the same simulation of two listeners. `rehearse()` in [meeting/tape.ts](../src/components/characters/meeting/tape.ts) runs a whole meeting in about a millisecond, so every edit gets its answer while the hand is still moving. The drawings can be saved or printed. None of the machines has been built yet, and the pages say so.

## One character, five hellos

In [the character gallery](https://alansynn.com/characters/), each homepage starts with the same question. How can someone make a character move like itself? Each gives the visitor a different way to direct Bori, an orange rabbit with a mailbag. Try a greeting, then follow Lu Lyu’s shy elephant from the first sketch to a working automaton in [Research](https://alansynn.com/characters/pencil/#research). The photos, film and choice of linkage come from [MotionSmith](https://alansynn.com/projects/motionsmith/#cases). The AI requests and proposed studies describe work to pursue.

| Homepage | Try it |
| --- | --- |
| [01 · A Hello of Your Own](https://alansynn.com/characters/hello/) | Draw a wave, switch bodies and [scrub all three](https://alansynn.com/characters/hello/#cast). Save a PNG or copy a link. The URL fragment carries the character and a resampled, timed gesture. |
| [02 · A Hello in Pencil](https://alansynn.com/characters/pencil/) | Tug the paw, ear or bag. Draw a new outline to take up the same greeting, then download an animated SVG. |
| [03 · Bori’s Audition](https://alansynn.com/characters/audition/) | Keep a take, then [examine the model](https://alansynn.com/characters/audition/#audition-notes). It ranks 27 greetings locally using pause, height and spring. Hold, undo or reverse one inference. |
| [04 · A Hello You Can Hold](https://alansynn.com/characters/table/) | Pull the board to drive the paw, head and ear. Change the shape of a wave and take the pattern to the workbench. The mechanism is a prototype awaiting a physical build. |
| [05 · Meet Me Halfway](https://alansynn.com/characters/stage/) | Bring Bori’s paw to the light and wait. Scroll to the other side and try leading with Mo. |

[Compare two live pages](https://alansynn.com/characters/?compare=pencil,audition) in desktop or phone view, or watch the [desktop](https://alansynn.com/characters/tour.mp4) or [phone](https://alansynn.com/characters/tour-phone.mp4) recording. Each film runs 44 seconds and uses the actual controls. The last chapter gives both characters time to lead.

The order, research questions, captions and shared profile text live in [content/character.yaml](../content/character.yaml) and [content/characters/](../content/characters/). Set `active: pencil` or another filename stem in [content/home.yaml](../content/home.yaml) to use one of these designs at the root. The gallery and demo URLs stay unlisted. Setting `active: classic` restores the original homepage.

Each series in [content/character.yaml](../content/character.yaml) has its own film. The gallery shows the last series first and keeps the numbers.

With the built site running locally, regenerate the previews with Playwright and FFmpeg. The 3D pages need WebGL 2 for recording. The same local origin and cache options as the earlier galleries apply. The first command also makes the pictures that stand in for designs 06 to 15 when there is no graphics card.

```sh
node scripts/character-previews.mjs
node scripts/direction-tour.mjs --characters
node scripts/direction-tour.mjs --characters --phone
```

Name one or more designs to retake only those. With `--record` a command only takes its shots, so several can run at the same time. Use `--assemble` afterwards, or whenever only the video encoding changes. The player shows the opening frame while the movie loads. Each chapter starts on a keyframe for direct seeking. Commit the resulting files under `public/characters/`.

## Earlier designs

Open [the gallery](https://alansynn.com/directions/) to explore five beliefs through ten new interactive homepages. The [first ten designs](https://alansynn.com/directions/#originals) follow them. [All 20](https://alansynn.com/directions/?view=all) puts the designs in a compact grid. Hover over a picture or use its play button for a four-second example. Open the picture to try the interaction yourself.

On a wide desktop, **Play all** animates the full grid. Each design is still selectable. All 20 clips share one video stream, downloaded only on request. There is also a [single image of all twenty](https://alansynn.com/directions/overview.jpg).

**Watch the tour** plays an 80-second silent recording of the actual pages. The [desktop film](https://alansynn.com/directions/tour.mp4) follows the pointer and the [phone film](https://alansynn.com/directions/tour-phone.mp4) shows touch input. Choose a chapter above the film to jump to a design. **Open this design** opens the current chapter as a working homepage.

## Choosing a homepage

Start with [A Measure of Grace and One Spark](https://alansynn.com/directions/?compare=equal,spark). In the first, two ribbons follow the same path in the same time. Which movement would you keep? In the second, make a flower in a single gesture and see how much of your hand you can still recognize. Both lead into a question Alan would like to study.

Use **Beliefs** to read all five statements and follow each one to a paper, project or essay. **What’s next** opens the question for the current design. Expand **How I’d test it** to read the proposed experiment.

Select any two designs and choose **Compare**, or use a pair link below. Each side runs independently. Change either design with its menu or jump both to the same section. On narrow screens, A and B switch between the two pages. The comparison URL records the pair. A reader can share an individual performance where the design offers a link.

## Five beliefs

| Compare | First design | Second design |
| --- | --- | --- |
| [Beyond a score](https://alansynn.com/directions/?compare=equal,after) | [11 · A Measure of Grace](https://alansynn.com/directions/equal/) · Choose a ribbon, trade the timing and [move the slow point](https://alansynn.com/directions/equal/#pace) around either curve. | [12 · The Moment I’d Keep](https://alansynn.com/directions/after/) · Catch an instant in a flock at dusk. Trim the [seconds around it](https://alansynn.com/directions/after/#loop=4.1,1.5,1), then save a GIF or copy the editable loop link. |
| [Gesture](https://alansynn.com/directions/?compare=duet,signal) | [13 · May I?](https://alansynn.com/directions/duet/) · Offer a hand, withdraw it and let the other dancer lead. | [14 · Across the Water](https://alansynn.com/directions/signal/) · Send a gesture across a lake in light. Let someone else play it before explaining what it means. |
| [Creativity](https://alansynn.com/directions/?compare=spark,puppet) | [15 · One Spark](https://alansynn.com/directions/spark/) · Turn one stroke into 300 petals, press the flower onto paper and brush away the copies until only the original remains. | [16 · The Sock Drawer](https://alansynn.com/directions/puppet/) · Improvise with a knitted puppet, compare the moment with a cued take and keep the rhythm as a knitting chart. |
| [In the world](https://alansynn.com/directions/?compare=proof,return) | [17 · A Wave in Passing](https://alansynn.com/directions/proof/) · Walk past a folded picture, draw on it from either side and print the sheet. Bring the observed viewing angle back to the model. | [18 · Your Key, My Shadow](https://alansynn.com/directions/return/) · Tap the swing of a key, then change the length of the string and check the predicted rhythm. Use the example or your own keys. |
| [Human senses](https://alansynn.com/directions/?compare=glance,beside) | [19 · At First Glance](https://alansynn.com/directions/glance/) · Mark what caught your eye, hide your mark for another viewer and compare both readings of one print. | [20 · Room for Two](https://alansynn.com/directions/beside/) · Keep two views of the same installation and check the geometry from the side. |

In the creativity statement, a *blink* is the instant an idea lights up. These are interactive illustrations of research interests. The experiments describe future work. The folded sheet and knitting chart are patterns to try. Their physical results still need to be checked by making them.

## The first ten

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

## Printing the wave

[A4](https://alansynn.com/directions/proof/wave-a4.pdf) and [US Letter](https://alansynn.com/directions/proof/wave-letter.pdf) contain the original hand. Print the first page at 100% and follow the fold marks and instructions on the second page. For a custom drawing, use **Print the sheet** in [A Wave in Passing](https://alansynn.com/directions/proof/). The preview script generates the two PDFs from the same print view.

## Adoption and maintenance

1. In [content/home.yaml](../content/home.yaml), change `active: classic` to a design slug, for example `active: equal`. Restore `classic` to switch back.
2. Run `just dev` to inspect `/`. Astro renders the chosen page at the root with public profile metadata, search indexing, the original section anchors and no design selector. The preview URL stays available.
3. Review the statements and proposed experiments in [content/home.yaml](../content/home.yaml) and the chosen page’s copy in [content/directions/](../content/directions/). The classic and interactive pages share the existing publication, project, news and CV data. Each scene has a strict list of required labels in [the content schema](../src/lib/content-schema.ts).

The gallery and previews are public by URL, omitted from the sitemap and Pagefind, and marked `noindex, nofollow`. The order of `questions` gives the designs their numbers. Each belief’s `studies` pair controls the gallery and film order. Its `related` list picks the original designs that open with that belief. The build checks that each design belongs to exactly one belief.

After changing a scene, run `just web` and `bun run preview`. In another terminal, record the gallery assets with Playwright on localhost.

```sh
node scripts/direction-previews.mjs
node scripts/direction-tour.mjs
node scripts/direction-tour.mjs --phone
```

Use `PREVIEW_URL` for a different local origin. The desktop and touch recordings need FFmpeg with libx264. The desktop run also produces individual preview clips and the shared stream for **Play all**. Pass a space-separated list of slugs to retake individual shots. The script caches the full-size shots in `node_modules/.cache/` and assembles each film once all chapters are present. Regenerate the recordings after reordering the gallery. Commit the assets in `public/directions/`.
