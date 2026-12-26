# The Frame Between Two Frames

A wheel with one mark at the top is photographed once a second. The mark is at the top in every picture. It could be standing still. It could be making one full turn per second, forward or backward. An interpolator that draws the least movement can get every observed frame right and eliminate the machine's entire performance.

When I say the wheel could be doing several things, I mean that even a perfectly sharp photograph, with the location of the mark measured exactly, leaves all three possibilities open. A better estimate of that location is a solution to a different problem.

![Each row shows a wheel at zero, one quarter and one second. Only the middle column distinguishes rest from one steady turn in either direction.](figures/052.svg)

The center column is the photograph I would ask for. A little care with the timing matters here. Imagine that the camera is improved so that it now takes two pictures per second. Halfway through a revolution the mark is at the bottom in both directions. I can tell that something has happened and still be unable to tell which way the wheel turned. At a quarter second I can.

![At each flash the blue notch is back at twelve. Follow it between the photographs.](scenes/052-a.svg)

Of course, I have given myself an unusually convenient set of alternatives. A wheel making five steady turns per second in the same direction also makes a quarter turn, plus a whole turn, by the time of the new photograph. I would need a reason to rule out that speed. A motor specification, a longer exposure that records a streak, or another measurement could give me one. Each would be doing some of the work I might otherwise attribute to the interpolation algorithm.

## The photograph I am missing

It might seem almost embarrassingly easy to make an evaluation in which the system that draws a stationary wheel does badly. Start with a movie taken by a fast camera. Keep every twentieth frame, ask the system to fill in the missing nineteen, and compare its work with the recording. I can even draw the score as a function of how far we are from an observation. By the time we are halfway between observations, I expect to have a fairly dramatic picture of what went wrong.

There is a question about this evaluation I find harder to answer. Suppose I secretly record three movies, one of each of the rows in the drawing, and give you the same two endpoint pictures in each case. What score would I consider evidence that you had solved the problem?

If I ask you which of the three center pictures is correct, the best you can do across those three identical questions, with no other information, is get one out of three right on average. If I ask for an image that minimizes the sum of squared differences in brightness across the three possibilities, you have an interesting alternative. Draw a faint mark in each of the three places.

I could give a fairly rigorous account of why this picture is a good answer. At each pixel the average of three brightness values is what minimizes the sum of their squared differences from the value you choose. The rest of the wheel stays just as it was. The only thing I know for certain about the mark, that there is exactly one of it, has disappeared from the answer.

There is no difficulty in writing down a different question. Give me the probability of each direction and the probability that nothing happened. The interesting part is finding a collection of cases on which to judge those numbers. If I draw my wheels from a shelf of clocks, I might reasonably attach a different probability to the top row than if I draw them from a box of spare parts. I have to tell you where I went looking for wheels.

I like this example because the mistake is so easy to locate. It happened when I decided what I would pay you to do. If I expect to use the result to track the mark through the motion, I have given you an incentive to make my next job fairly difficult.

## What if I know something about the machine?

Move the camera back a little. The wheel is on one end of an axle. At the other end there is a spool, and I can see the free end of a string gradually being wound onto it. Two successive pictures show the end of the string in different places.

![A wider view includes the spool and the rising knot. Cropping to the wheel would hide that evidence.](scenes/052-b.svg)

If I know how the string runs and which parts are fixed to the axle, the direction is now a fairly interesting question about geometry. If I know the circumference at which the string is being wound and how much was taken up in a second, I may be able to say something about the number of turns as well. I could get a much better account of the rotation by accepting *fewer* pixels on the wheel in order to fit the string in the picture.

I am assuming, of course, that somebody can tell whether the spool is fixed to the axle. A loose spool, a hand pulling on the other end of the string, or a change in the thickness of the winding would give us more work to do. Even if I know the number of turns, I still have to say something about how uniformly the wheel turned to locate the mark at the quarter second.

## What would I count as a good frame?

If I were making a film I could choose a direction for its effect on the scene. A beautiful invented frame is a respectable thing to want from computer graphics. If I were using the same film to teach somebody how to assemble a mechanism, a convincing frame of the wheel turning the wrong way could be worse than an empty space.

There is a way of presenting this to a person that I find more helpful than making the middle frame blurry. Let me play two whole movies, one running in each direction, with a little indication of the instants at which we actually had a picture. Stop both movies at the next observation. I want to experience the rather strange fact that after seeing an entire second of disagreement I have arrived at exactly the same place.

That comparison would also help me use the real evidence. If I see the end of the string in only one corner of the recording, I can ask for both movies to include it. I might notice that the person who made one of the movies had to let the string slide through the surface of the spool. An assumption that would take considerable effort to express as a constraint in a program can be easy for a person familiar with the mechanism to reject.

I would be especially interested in whether an artist wants the second movie. There are circumstances in which the film is better if we have a moment of uncertainty about which way a wheel is turning. There are others in which the direction was settled long ago by the next shot. The artist has access to something the camera never had, a few minutes of the future in which the movement has to make sense.

In both cases I can ask a model to slow down the recording. I think that short request contains an extraordinarily important decision. At what point in making the film did I give the model permission to direct the machine?

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** H. Graphics, vision, and perception | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: temporal sampling and aliasing, motion blur, optical flow, and continuous-time scene representations. Demonstrate the ambiguity with a synthetic rotating pattern rather than a fabricated experimental result.

</details>
