# The Experiment That Only Had to Fail Once

A thousand successful trials and one failure can have very different meanings depending on the claim we made before running them. A paper that promises safety under every allowed condition has taken on a different obligation from a paper that reports how often a robot succeeds on a specified set of tasks.

Consider a hypothetical robot controller with a guarantee that it will keep a specified distance from a wall whenever its sensors and initial state satisfy stated assumptions. A reproducible trial in which those assumptions hold and the robot crosses the boundary would be a serious counterexample. We would need to examine the measurement and the implementation before deciding exactly what failed. But another thousand successful trials would not repair the universal claim.

![A box on wheels runs parallel to the wall. The gap is easy to judge on a straight run.](scenes/005-a.svg)

One way I can imagine having a somewhat unpleasant conversation at a conference is to show the authors the following record. The dots describe an imaginary test in which all the assumptions hold.

![Five readings. The fourth falls inside the minimum distance to the wall.](figures/005.svg)

A reviewer can point to trial four. An author can point to the other four. I find it useful to try to finish each of their sentences before deciding who is right.

The robot *can* keep the distance. Any of the four successful trials establishes an instance of that. It *always* keeps the distance under the stated conditions. Trial four settles that question too. It *usually* keeps the distance in somebody's home. I may need an entirely different experiment for that question. Who chose these five rooms? Were they rooms at all, or five attempts in the same room?

## A failure I would pay to find

There is something rather odd about the cost of the fourth trial. If my goal is to produce a paper reporting a high success rate, I might be quite relieved to discover that it would take years of searching to come across that particular situation a second time. If my contribution is a guarantee, I have an incentive to spend those years myself before writing the paper.

This last question becomes more interesting if I give an agent the job of finding a failure. It may spend an enormous amount of time on a family of rooms that almost nobody lives in. That effort could be invaluable to the person who promised me the robot would work in every one of them. It could also give me a very strange idea of how often the robot will get into trouble in my apartment.

Consider how the search might proceed. Let the robot travel parallel to a wall and then ask it to turn toward a moving target. After each run, save the smallest distance it kept from the wall. Try variations of the runs with the smallest distances. If starting the turn a little later made things worse, try a slightly later turn again. A search of this kind could spend the last week of a very long experiment on variations of a few milliseconds in the timing of one turn.

Now give me the entire record of that week. I could have thousands of failures, an extraordinary body of evidence about how to make this controller misbehave, and almost no information about how often somebody will ask it to make this particular turn. I could also have thousands of successes because the search got stuck examining the wrong turn. The person who writes the search procedure has a fairly consequential role in determining what the experimental section of my paper will look like.

I expect a great deal of automated evaluation to acquire this character. It would be a pity if we made it difficult to publish the search that found one bad trial because its author couldn't show us an impressive failure rate on a benchmark somebody else assembled.

## What exactly crossed the line?

There is a second unpleasant conversation I might have with the authors. They look at my recording of the fourth trial and ask me to show them where the robot is. I point to the corner of the box that came too close to the wall. They point to the center of the axle.

Suppose their argument concerns a point moving in the plane. They have proved the point will keep its distance. To use that argument for a box, they left extra space equal to half the width of the box. This seems sensible when the robot is driving parallel to the wall. As it turns, the front corner can extend farther toward the wall. I could have made a perfectly good observation, and they could have written a perfectly good proof about the point.

![Keep your eye on the axle. The corner comes closer to the wall without the axle moving at all.](scenes/005-b.svg)

It matters a great deal where they stopped writing. If the paper ends with a result about the motion of a point, I have a useful warning for somebody interested in using it on a robot. If the rest of the paper tells me how the extra space extends the result to the box, I have found the step in the reasoning I would like them to revisit. If the paper already accounts for the full extent of the box, I have a considerably harder problem. Perhaps I have measured the wrong corner or misread the conditions on the turn. Perhaps we have actually found a mistake in the proof.

I am sympathetic to the impulse to call these distinctions pedantic. It is the box in the room that matters to me. But I would like to keep using the argument about the point if it is sound. In fact I may be able to apply it immediately by allowing enough space for the most distant corner at any orientation. Whether I can still get through the doorway is another matter.

## Making a counterexample useful

The distinction also explains why one counterexample should sometimes change the language of a paper rather than discredit its entire contribution. A claim that holds under a narrower condition may remain scientifically useful. I would like to know why that condition matters. I have yet to see a controller that fails on the set of trials left after I exclude every failure.

The most generous response to a counterexample may be to make it smaller. Take objects out of the scene one at a time. If the controller still violates its promise in an empty room with a single moving target, the authors have lost an excuse and gained a much cheaper experiment. If the failure disappears when we remove a second object, we have the beginnings of a better theorem. We know where to look for a missing assumption.

There is a temptation to make the experiment expensive again as soon as the problem appears to be fixed. Put the robot back into a complicated room and demonstrate an hour of successful behavior. I would want to see the little experiment first. Show me what forces the corner back across the line in the old version and what keeps it on the right side in the new one. If we allowed extra space, show me a door the old version could get through that the new one has to decline.

I might end up preferring the old controller for some purpose. We have learned something about the price of a guarantee. That seems to me a good outcome for a discussion that began with an argument about whether four trials out of five was a good result.

I think it takes some generosity on the author's side too. One of the best uses of a thousand successful trials may be to make it possible for somebody else to understand why the one that failed was so surprising.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Evidence after the scoreboard | **Candidate tags:** philosophy-of-science, robotics

Reading leads: falsification and counterexamples, software property-based testing, reachability and formal verification, and long-tail robot evaluation. Use a documented case of a falsified guarantee only after checking the guarantee and its scope; do not invent a real incident.

</details>
