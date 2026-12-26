# Cut the Template in Half

I tend to think of an error in fabrication as a difference between the dimension I specified and the one I got. There is a simple case in which I would much rather have two errors than one.

Imagine drilling two plates that must line up. If I clamp them together and drill through both, a misplaced hole on the top plate can have an equally misplaced partner on the bottom. A pin slips through beautifully. If I make a second pair the same way, I may have made four usable plates and no spare parts.

![Matching holes within each stack. Exchanging one plate leaves two offset pairs of holes.](figures/148.svg)

In the drawing, the distance between the holes is the same in all four plates. Within each pair the holes line up exactly. Hold the outside edges together and exchange the top plates. The pins no longer go through. If I corrected the position of just one plate in the second pair I could actually ruin a good machine.

## Letting the plates slide

Take your finger off the outside edge for a moment. Slide the top plate a little to the right. In my drawing the two holes now agree again. Did I just invent a problem by insisting that the edges be flush?

![The holes are off center by the same amount on both plates. Two pins still fit.](scenes/148-a.svg)

I might have. If the plates are two pieces of scrap wood I want to fasten together to make something heavier, there is a good chance that nobody cares about the edge. Suppose instead that the plates are two sides of a little box. I am going to put a door across the front. Now one corner of the box sticks out and the door will no longer close. The person making the door has a good reason to care which surface I used as a reference when I drilled the holes.

One more change. Let the holes in the second stack be a little farther apart. I can still have two functioning stacks. I can still line up the first pin after exchanging the plates. No amount of sliding will get the other one in if I have made the fit close enough. I have moved the difficulty from a relationship with something outside the pair to one I can demonstrate with the pair alone.

There are two experiments I would be tempted to run if I were selling you a tool for making these parts. In one I would put each plate on the table and measure both centers from the edge. In the other I would count how many pins I can put through assembled pairs. If I am allowed to choose which pairs you get to see, I have a considerable amount of control over what you conclude about my tool.

If the object will live and die as one pair, I am reluctant to call the first solution inferior. A shared error can be a wonderfully economical way to get a precise fit with ordinary tools. Requiring every part to match a master pattern buys a future use. It costs something today.

If I have two pairs I can try all four combinations in a few minutes. With a thousand pairs there are a million combinations, and only a thousand of them are the ones that came off the drill together. I would be quite careful about the sentence “we checked every part.” I can do that and examine just one thousandth of the ways two of them could meet. Which of the million will I be asking a customer to try when I mail a replacement tomorrow?

A nice compromise is to make an extra plate and keep it in the workshop. Use that one every time I start a stack. I can be wonderfully wrong about the position of the first hole in the template and have a successful business supplying spare parts. The day I send you half the orders and tell you to make your own template from my original drawing, the error acquires a new importance. It has lived quite harmlessly for years in a piece of wood that I probably did not think of as part of the product.

## What have we reproduced?

I have an easier time seeing this problem when I am looking at two sheets of paper than when I am looking at two working systems. Suppose I send a colleague a tracking system with a particular calibration file. They can reproduce my result. They build their own tracker to the same specification and get an equally good result with their own calibration. Can we exchange the two files?

Perhaps that would be a ridiculous requirement. The whole point of calibration may be to absorb the differences between devices. But then it would be useful for my colleague to know that the ability to calibrate a new device is part of what I am promising to send them. I could publish both files and leave out the most useful thing I know how to do.

## Sending the wrong half of a result

Consider a tracker that tells a robot where to put the tip of a pen. The camera reports the tip a little to the left of where it is. The robot has a correction that moves its hand a little to the right. On my desk the end of the pen lands on the cross. One could spend quite a long time testing this by drawing more crosses.

![Align the first hole on a plate with different spacing. The second pin stops on solid material.](scenes/148-b.svg)

You would like to use the tracker to tell you where the pen is while you are holding it yourself. There is no robot in your application. You have taken what seems to be the relevant half of my experiment. I very much hope that somewhere in the paper I remembered to tell you how I estimated the correction.

I have some sympathy for the person who wrote the paper. Say I trained a single system from images to motor commands and I never had a separate name for either error. I might have no sensible way of deciding how many millimeters belong to the camera. It would be unreasonable to demand a separate calibration for every intermediate quantity I could put a label on. What I do owe you is a description of the smallest thing I have evidence you can pick up and use.

That description could change the kind of contribution I think I have made. An inexpensive procedure for fitting a new pair together on somebody else's desk could be worth more to me than a collection of individually excellent parts. I might be able to send you a sheet of paper with four crosses and a ten-minute exercise and save you the trouble of buying the camera I used.

It is tempting to think this will matter less as we get better at making individual devices. I can see it mattering more as it gets easier to generate a whole working system at once. A program asked to make the pen land on the cross has a very strong incentive to take advantage of whatever compensation is cheapest. It has very little reason to anticipate which half of its answer somebody will want next year.

The question I want to ask of a paper showing ten working machines is small. Which parts can I take out of one and put in another? At the first place the exchange fails, we have learned where two pieces of work have to be done together. Sometimes that is exactly the information a person trying to reproduce the work was looking for.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** R. What a machine stores | **Candidate tags:** computer-science, education

Thought experiment with two-hole patterns, equal edge registration and small clearance. Swapping detects a possible mismatch, without estimating a defect rate or certifying interchangeability.

</details>
