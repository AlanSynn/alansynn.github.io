# The Frame Between Two Frames

**Status:** English working draft | **Theme:** H. Graphics, vision, and perception | **Candidate tags:** computer-science, philosophy-of-science

A video can preserve the positions of an object at several moments while leaving its movement between those moments uncertain. A wheel that appears to rotate backward in a recording illustrates the problem: the observed sequence is compatible with more than one actual motion.

The ambiguity extends to generated and reconstructed motion. A sequence of accurate frames does not always tell us how the world moved between the frames. A method may match all the observations while assuming a different trajectory, contact event, or velocity profile from the one that produced them.

The ambiguity becomes relevant when an animation is used as more than a video. Suppose someone wants to slow it down, render it at a different frame rate, or design a mechanism that realizes the depicted movement. The intermediate states now matter. A representation that only supports a sequence of attractive observations may not provide enough structure for these operations.

The ability to render additional frames is not by itself evidence of a recovered trajectory. Several continuous motions can agree with the observed samples. More observations, known constraints, or a prior about plausible movement can reduce that ambiguity. Each provides a different reason for accepting the resulting interpolation.

There are several ways to address this problem. We can sample more frequently, introduce knowledge about possible motion, observe additional signals, or allow several explanations of the observed sequence. Each changes what we can reasonably claim about the result. A plausible interpolation should remain distinguishable from a recovered physical trajectory.

A wheel with one mark at the top is photographed once a second. The mark is at the top in every picture. It could be standing still. It could be making one full turn per second, forward or backward. An interpolator that draws the least movement can get every observed frame right and eliminate the machine's entire performance.

One photograph a quarter of a second after the first would separate those three particular stories, assuming steady rotation. It would leave plenty of others. I like the economy of that extra exposure. It is a request for evidence about a particular disagreement, made before we spend time inventing the rest of the film.

## Editorial source notes

Reading leads: temporal sampling and aliasing, motion blur, optical flow, and continuous-time scene representations. Demonstrate the ambiguity with a synthetic rotating pattern rather than a fabricated experimental result.
