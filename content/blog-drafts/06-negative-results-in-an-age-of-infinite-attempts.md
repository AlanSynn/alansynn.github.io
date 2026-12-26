# Negative Results in an Age of Infinite Attempts

If I tell you that I have tried a million ways of making a machine and none of them worked, how much work have I saved you?

I am afraid one reasonable answer is almost none. I can imagine reading a very complete report of the million attempts and still wondering whether the next one is worth trying. This seems like a pressing problem for a community that expects machines to conduct a growing fraction of its experiments.

Suppose an agent evaluates a large family of mechanism designs. Most cannot realize the desired motion. Some fail because two parts intersect. Others fail because the search did not find a suitable configuration within the time budget. A third group may belong to a mechanism family that cannot produce a required property under the specified geometric constraints. A log containing the score of every attempt would make all three look like unsuccessful candidates.

![Two promising parts can run into each other before completing their strokes.](scenes/006-a.svg)

## How much does a failed design rule out?

Take the simplest version of the last case. I have a rigid arm rotating in a plane about a fixed pivot. I want the tip to visit three different marks along a straight line. I can put the pivot anywhere I like before the movement begins.

![A rigid arm can hit both outer targets on a line. Its circular path misses the middle one.](figures/006.svg)

Once I choose a length and a pivot, I have drawn a circle. A straight line can cross it in at most two places. In the drawing I have been generous with my choice of arm. I got both ends of the line exactly right. I can move the pivot and miss by less in the middle, but I can never get all three marks exactly right.

That word *exactly* bothers me. It is doing much of the work of the argument. If I am making a small moving figure, I might be willing to let the tip miss by a millimeter. In fact, if I keep the two outside marks on the circle and move the pivot far enough away along the perpendicular bisector, the arc between the marks becomes as flat as I like. Now the size of the box in which I have to fit the machine matters a great deal.

I have gone from a reason to stop searching to a reason to ask the maker for two dimensions. How big can the mechanism be? How far can it miss? The proof has lost none of its value in the process.

## A box large enough for a bad solution

We can do the arithmetic for the figure. Put the two outside marks 100 millimeters apart and the third exactly halfway between them. Draw a line from the pivot to the middle mark and call its length *d*. The arm has to reach 50 millimeters farther sideways to hit either outside mark. From the right triangle in the figure, its length is the square root of *d* squared plus 2,500, with all lengths in millimeters.

How much longer is the arm than the distance to the middle mark? That difference is exactly how far the tip misses the mark on its way past. Put the pivot 100 millimeters away and I need an arm a little under 112 millimeters long. The error is almost 12 millimeters. Put it a meter away and I am down to about a millimeter and a quarter. That is still too much.

I find it more informative to work backward. For a one millimeter error the arm must be *d* plus one millimeter long. Square both expressions for its length. The squared distances cancel and I am left with 2 × *d* + 1 = 2,500 when I measure everything in millimeters. I need to put the pivot 1,249.5 millimeters from the middle mark. I am contemplating a large machine to wave a hand across ten centimeters of a small figure.

There is an objection I very much hope a reader will raise at this point. I said I could tolerate a millimeter of error. Why did I insist on getting the two outside marks exactly right?

Shorten the arm a little. I can now miss on one side at the outside marks and on the other side in the middle. Put the pivot 624 millimeters away. Its distance to either outside mark is 626 millimeters, since 624 squared plus 50 squared is 626 squared. Give me a 625 millimeter arm. The tip comes within a millimeter of each of the three marks. I have just cut the size of the arm approximately in half by reading my own specification more carefully.

I have taken the error here to mean the shortest distance from a mark to a point the tip visits. If the hand has to reach a certain horizontal position when the crank is at a particular angle, I owe you another calculation. This is quite a lot to have to say about a drawing with a single moving part.

## What I want from a failed search

An agent asked to fit every arm in a box half a meter across may come back with several quite different accounts of its failure. Perhaps it spent all afternoon insisting on the first and last marks because its author made the same choice I did. Perhaps it got the right answer for all three marks and ran out of room for the pivot. Perhaps it did allow some error at the ends, but tried arm lengths only at intervals of ten millimeters. I have very different ideas about what to try next in each case.

![Flattening the arc asks for a longer arm. The pivot now sits outside the case.](scenes/006-b.svg)

There is no reason to expect an elementary geometric argument to be available for every problem. I would settle for a much more modest result. Tell me which designs the program could express, which parts of that space it actually investigated, and how close it came under the conditions I have a reason to care about. A plot of the best error it achieved at different arm lengths could have suggested most of the questions that led me through the calculation. For each dot on that plot I can ask to see a machine. I should be considerably more reluctant to tell you that nothing better exists in the empty space below the dots.

The distinction is especially consequential when the person deciding whether to continue the project has no intention of running the search themselves. A maker may be perfectly happy to add another moving part. Or they may be willing to let the hand miss by two millimeters, provided it arrives at the right moment. The cost of that second millimeter to the maker could be very small compared with the cost of finding a place to put a large rotating arm.

This also matters when reading a positive result. If an agent has searched a large number of variants, the winning one may have benefited from the specific conditions of the evaluator. Recording which alternatives were investigated, and under what conditions, helps another researcher decide what the result gives them reason to believe. A subsequent experiment may need to examine the discovered relation independently.

For that conversation I could happily dispense with the majority of the log. Keep me a few actual designs on either side of the point at which the machine begins to fit in the box. I would much prefer to sit with somebody who can show me what I would lose in the movement and let me decide whether to care.

A million failed searches might be what led someone to draw the circle. The drawing is the part I would put on the first page. It tells me exactly which expense I can avoid and which change would make spending the money sensible again.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Evidence after the scoreboard | **Candidate tags:** academia, sociology-of-science, ai

Reading leads: publication bias, registered reports, experiment tracking, and research on adaptive data analysis. Use [AlphaEvolve](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/) as a checked example of repeated automated candidate evaluation, not proof of publication bias. Contrast with essay 03: the question there is discovery history; here it is the informational value of discarded attempts.

</details>
