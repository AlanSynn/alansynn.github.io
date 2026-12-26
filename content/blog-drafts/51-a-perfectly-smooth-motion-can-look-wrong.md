# A Perfectly Smooth Motion Can Look Wrong

When I think about the features in [MotionSmith](https://doi.org/10.1145/3772318.3791545) that I would have had the easiest time justifying as an engineer, one of them is smoothing. We ask somebody to draw the movement of a figure by hand. A few small irregularities enter the drawing. We can remove some of them before we try to find a mechanism that follows it.

How would I know whether we had done a good job?

One answer is to begin with a curve, introduce some noise, and measure how closely our procedure recovers the original. I still think this is a good experiment. What interests me about it now is how much work the word *original* has done for us. Someone had to know the movement the artist wanted before the artist drew it.

## What three artists did with the same control

MotionSmith lets a maker sketch a motion path for part of a character and see the movement on the canvas. The system offers a smoothing control. A maker can inspect the effect of reducing irregularities in the path and adjust the amount of smoothing.

In our final design sessions, Lu Lyu and Marc Horovitz used smoothing to reduce jitter in hand-drawn paths. Tom Haney tried the control and preferred to keep some of the playful roughness in his movement. All three worked on the pacing of their figures. Haney, for example, adjusted the timing as he developed the humor of the gesture. We describe these decisions in Section 5.2.1 of the paper.

[![Watch the hands and feet of Marc Horovitz’s finished tin robot. MotionSmith, 2:22–2:31.](clips/tin.webp)](clips/tin.mp4)

*Watch the hands and feet of Marc Horovitz’s finished tin robot. MotionSmith, 2:22–2:31. [MotionSmith film](../../public/videos/motionsmith-demo.mp4).*

It would have been easy to report how many of the three used smoothing and move on. We would have lost the observation I find most useful for designing the next version. A person can try an operation, inspect its consequences, and have a good reason to put the drawing back the way it was.

Suppose we are deciding whether to apply smoothing automatically. If the variation was accidental when it entered the drawing, is it still accidental after the artist has watched the figure move both ways and chosen to keep it?

## Smoothness has several meanings

The word smooth is particularly interesting in this setting. A curve can be smooth according to its mathematical properties. A movement can have a velocity that changes gradually. A joint can move smoothly because there is little friction. A person watching the result can describe it as smooth because the movement looks continuous and feels easy to follow.

Consider a much simpler movement. A hand goes straight from one position to another in one second. Put a mark on the path every quarter of a second.

![Two hands trace the same straight path. The marks in one row are evenly spaced. In the other the hand covers half the distance in the last quarter second.](figures/051.svg)

There is no corner to remove in either drawing. In the second movement much of the action happens near the end. I can make a considerable difference to how urgently the hand reaches its destination without changing the line at all. Even these five positions leave me considerable freedom in how to accelerate between them.

There is a small experiment I would like to try with the bottom row. Put a second hand just beyond the end of the line. Let it begin to close three quarters of a second into the movement. In one version our first hand is already close when the fingers start to close. In the other it has half the distance left to travel. Now give the first hand a flower.

![Watch the empty hand start to close while the flower still has half the distance to travel.](scenes/051-a.svg)

In deciding whether the second hand is accepting the flower or trying to take it away, I might find myself looking carefully at a distance I had barely noticed in the first drawing. I find it difficult to specify the ideal speed of a hand by itself. I can be quite particular about how close I want it to have come by the time somebody else makes a decision.

This is also a reason to be cautious about examining a movement at a slower speed in order to judge the quality of an edit. Slowing the whole scene down makes it easier to see the distance between the hands. Slowing down just the movement I am working on can give me a remarkably good look at the wrong gesture.

For a physical automaton, the problem is more complicated. A maker needs a mechanism that can realize the chosen behavior. A change that is difficult to distinguish visually may make the mechanism easier to build. A path that looks good in the animation may require parts that the maker cannot easily fabricate.

I find it helpful to keep those different reasons for changing a movement separate long enough to be able to explain a choice. If the joint binds, the artist may have to give up a motion they like. If a numerical measure of irregularity goes up, they may be delighted with what they have just made.

## Looking at what a change does

Suppose I am building a system that automatically produces a smoother path. I could report how much the system reduces a measure of irregularity, and how closely the output follows the original path. That would be an understandable evaluation of the computational operation.

If I also want to claim that the system helps people create more expressive movements, I need to examine another relationship. I want to know what kinds of changes the people were trying to make, what the tool made visible to them, and how they responded to the results.

The experiment gets more interesting if the artist can indicate the parts they would hate to lose. Imagine a bird that turns away quickly and then spends a long time deciding whether to look back. There is an abrupt reversal at the beginning of that second look.

Suppose I can spend a fixed amount of time on a movement. Smoothing a sharp reversal by beginning the turn earlier can take time from a perfectly good approach. Finishing later takes time from the next gesture. I would like to feel those two prices separately.

Give the maker a way to pin the instant of arrival, then a way to pin the instant of departure. Show the two results side by side at their intended speed. If the maker will tolerate a surprisingly abrupt turn to keep the departure on time, that is a clue to what the sharp corner was doing for the piece. A still image of the curve made it look unattractive.

![Two imagined cheers end in the same pose. One pair of arms catches twice on the way up.](scenes/051-b.svg)

There is a risk in my interpretation. An artist could keep the original simply because the alternative is difficult to adjust. I would want to see what happens if the part they dislike can be changed independently. Can they reproduce the effect in another gesture? Can they point to an edit that takes it away? The difference between keeping a movement for a reason and settling for it can be hard to see in the final file.

## What I would keep

I expect models to become good at predicting which irregularities a maker will want removed. I would enjoy using one. When a drawing has hundreds of little variations, examining each one would take much of the pleasure out of making anything.

The part I would keep within reach is the ability to bring back a small piece of the original movement and play it in context. A person may have a perfectly good reason for wanting it back and no vocabulary for describing it. In fact, until the computer removed it, they may have had no idea how much they liked it.

I started with a question about recovering an original from a noisy drawing. In this last case, the artist learned something about the original by watching it disappear.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** Graphics, vision, and perception | **Candidate tags:** computer-science, participatory-design

Checked MotionSmith Sections 4.1 and 5.2.1: smoothing and raw-path inspection, different use by LL/MH and TH, and expressive pacing. [Public paper](https://alansynn.com/motionsmith/static/pdfs/motionsmith-chi-2026.pdf). Three experienced artists, qualitative situated observation. No claim of measured population preference or superior smoothness algorithm. The distinction between geometric and temporal smoothness is a conceptual explanation, not a report of an additional experiment. Distinct from 57: this essay analyzes the meaning of a particular operation, not the evolving role of the target sketch.

Editorial status: source-checked at the level stated above; author approval, independent human reading, and publication conversion remain pending.

</details>
