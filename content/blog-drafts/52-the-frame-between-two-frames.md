# The Frame Between Two Frames

A wheel with one mark at the top is photographed once a second. The mark is at the top in every picture. It could be standing still. It could be making one full turn per second, forward or backward. An interpolator that draws the least movement can get every observed frame right and eliminate the machine's entire performance.

When I say the wheel could be doing several things, I mean that even a perfectly sharp photograph, with the location of the mark measured exactly, leaves all three possibilities open. A better estimate of that location is a solution to a different problem.

![Each row shows a wheel at zero, one quarter and one second. Only the middle column distinguishes rest from one steady turn in either direction.](figures/052.svg)

The center column is the photograph I would ask for. A little care with the timing matters here. Imagine that the camera is improved so that it now takes two pictures per second. Halfway through a revolution the mark is at the bottom in both directions. I can tell that something has happened and still be unable to tell which way the wheel turned. At a quarter second I can.

Of course, I have given myself an unusually convenient set of alternatives. A wheel making five steady turns per second in the same direction also makes a quarter turn, plus a whole turn, by the time of the new photograph. I would need a reason to rule out that speed. A motor specification, a longer exposure that records a streak, or another measurement could give me one. Each would be doing some of the work I might otherwise attribute to the interpolation algorithm.

## What would I count as a good frame?

If I were making a film I could choose a direction for its effect on the scene. A beautiful invented frame is a perfectly respectable thing to want from computer graphics. If I were using the same film to teach somebody how to assemble a mechanism, a very convincing frame of the wheel turning the wrong way could be worse than an empty space.

In both cases I can ask a model to slow down the recording. I think that short request contains an extraordinarily important decision. At what point in making the film did I give the model permission to direct the machine?

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** H. Graphics, vision, and perception | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: temporal sampling and aliasing, motion blur, optical flow, and continuous-time scene representations. Demonstrate the ambiguity with a synthetic rotating pattern rather than a fabricated experimental result.

</details>
