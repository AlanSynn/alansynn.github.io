# Negative Results in an Age of Infinite Attempts

If I tell you that I have tried a million ways of making a machine and none of them worked, how much work have I saved you?

I am afraid one reasonable answer is almost none. I can imagine reading a very complete report of the million attempts and still wondering whether the next one is worth trying. This seems like a rather urgent problem for a community that expects machines to conduct a growing fraction of its experiments.

Suppose an agent evaluates a large family of mechanism designs. Most cannot realize the desired motion. Some fail because two parts intersect. Others fail because the search did not find a suitable configuration within the time budget. A third group may belong to a mechanism family that cannot produce a required property under the specified geometric constraints. A log containing the score of every attempt would make all three look like unsuccessful candidates.

Take the simplest version of the last case. I have a rigid arm rotating in a plane about a fixed pivot. I want the tip to visit three different marks along a straight line. I can put the pivot anywhere I like before the movement begins.

![A rigid arm can hit both outer targets on a line. Its circular path misses the middle one.](figures/006.svg)

Once I choose a length and a pivot, I have drawn a circle. A straight line can cross it in at most two places. In the drawing I have been quite generous with my choice of arm. I got both ends of the line exactly right. I can move the pivot and miss by less in the middle, but I can never get all three marks exactly right.

That word *exactly* bothers me. It is doing much of the work of the argument. If I am making a small moving figure, I might be quite willing to let the tip miss by a millimeter. In fact, if I keep the two outside marks on the circle and move the pivot far enough away along the perpendicular bisector, the arc between the marks becomes as flat as I like. Now the size of the box in which I have to fit the machine matters a great deal.

I have gone from a reason to stop searching to a reason to ask the maker for two dimensions. How big can the mechanism be? How far can it miss? The proof has lost none of its value in the process.

This also matters when reading a positive result. If an agent has searched a large number of variants, the winning one may have benefited from the specific conditions of the evaluator. Recording which alternatives were investigated, and under what conditions, helps another researcher decide what the result gives them reason to believe. A subsequent experiment may need to examine the discovered relation independently.

A million failed searches might be what led someone to draw the circle. The drawing is the part I would put on the first page. It tells me exactly which expense I can avoid and which change would make spending the money sensible again.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Evidence after the scoreboard | **Candidate tags:** academia, sociology-of-science, ai

Reading leads: publication bias, registered reports, experiment tracking, and research on adaptive data analysis. Use [AlphaEvolve](https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/) as a checked example of repeated automated candidate evaluation, not proof of publication bias. Contrast with essay 03: the question there is discovery history; here it is the informational value of discarded attempts.

</details>
