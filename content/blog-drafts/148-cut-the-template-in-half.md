# Cut the Template in Half

I tend to think of an error in fabrication as a difference between the dimension I specified and the one I got. There is a very simple case in which I would much rather have two errors than one.

Imagine drilling two plates that must line up. If I clamp them together and drill through both, a misplaced hole on the top plate can have an equally misplaced partner on the bottom. A pin slips through beautifully. If I make a second pair the same way, I may have made four perfectly usable plates and no spare parts.

![Matching holes within each stack. Exchanging one plate leaves two offset pairs of holes.](figures/148.svg)

In the drawing, the distance between the holes is the same in all four plates. Within each pair the holes line up exactly. Hold the outside edges together and exchange the top plates. The pins no longer go through. If I corrected the position of just one plate in the second pair I could actually ruin a perfectly good machine.

If the object will live and die as one pair, I am reluctant to call the first solution inferior. A shared error can be a wonderfully economical way to get a precise fit with ordinary tools. Requiring every part to match a master pattern buys a future use. It costs something today.

## What have we reproduced?

I have an easier time seeing this problem when I am looking at two sheets of paper than when I am looking at two working systems. Suppose I send a colleague a tracking system with a particular calibration file. They can reproduce my result. They build their own tracker to the same specification and get an equally good result with their own calibration. Can we exchange the two files?

Perhaps that would be a ridiculous requirement. The whole point of calibration may be to absorb the differences between devices. But then it would be useful for my colleague to know that the ability to calibrate a new device is part of what I am promising to send them. I could publish both files and leave out the most useful thing I know how to do.

The question I want to ask of a paper showing ten working machines is very small. Which parts can I take out of one and put in another? At the first place the exchange fails, we have learned where two pieces of work have to be done together. Sometimes that is exactly the information a person trying to reproduce the work was looking for.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** R. What a machine stores | **Candidate tags:** computer-science, education

Thought experiment with two-hole patterns, equal edge registration and small clearance. Swapping detects a possible mismatch, without estimating a defect rate or certifying interchangeability.

</details>
