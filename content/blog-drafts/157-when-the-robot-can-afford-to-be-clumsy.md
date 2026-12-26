# When the Robot Can Afford to Be Clumsy

I expect some of the most spectacular reductions in the price of manipulation to arrive as changes in packaging.

Imagine a warehouse ordering a thousand identical bottles. A robot can pick them reliably if every neck arrives upright at a known spacing. One supplier offers loose bottles. Another offers trays that unfold into a rack, with a small lip under every neck. Buy the second kind and a much simpler gripper can do the job.

From the warehouse door inward, manipulation has become cheaper. Go one door farther back. Someone may be paying to orient the bottles, fabricate the racks, ship more air and take the empties home.

![A bottling line and a picker both want the bottles upright. The top route loses that arrangement in transit.](figures/157.svg)

## The most useful frame of the movie

Suppose a student sends me a movie of a robot lifting a bottle out of a bin. I would like to be able to drag the little handle at the bottom of the movie to the left, past the first frame, far enough to see the bottle go in.

![Loose bottles leave a fixed pair of fingers searching for a neck.](scenes/157-a.svg)

There is one version of the film that would make me very glad to be working on a robot with a good hand. The bottles have arrived one at a time from a hundred kitchens. They are being collected for reuse. The person emptying the bin has no relationship with the person in the kitchen and very little prospect of reaching an agreement with them about the orientation of a bottle.

In another version the person who tipped the bottles into the bin is standing a few meters to the left, working for the same company. I might be able to walk over and talk to them before the end of the movie.

The arithmetic depends on where the bottles come from. Suppose a line already presents every bottle upright before dropping it into a bin. In that factory the rack may preserve an arrangement that someone was about to spend energy destroying. There need be no upstream worker patiently sorting bottles to subsidize the robot. A surprisingly intelligent place to put a manipulation system is just before an object loses an order it already has.

Consider the last ten centimeters before a bottle falls into the bin. The part is upright and I can predict quite accurately where it will be a moment later. A simple guide could keep it upright. A second later I may be willing to buy a camera, some very good software and a remarkably elaborate hand to get it back into that condition. If the rest of the factory is already in place, I might make that purchase quite happily. There is a lot to be said for being able to put a robot at the end of somebody else's process and leave them alone.

## How much would I pay for the rack?

Let me give myself an unusually easy purchasing decision. Suppose a loose bottle takes two seconds of machine time to pick and a bottle in a rack takes half a second. On an order of a thousand, I save twenty-five minutes. If I could use every one of those minutes on another order, and an hour of that capacity was worth sixty dollars to me, I have twenty-five dollars available to pay for all the changes I am proposing. Two and a half cents a bottle.

I find it useful to do this calculation in both directions. A small increase in the price of a bottle can pay for a quite substantial engineering project at the supplier. A fourfold improvement in one of my favorite measures of robot performance can also disappear in the cost of an extra truck. If the robot is already spending half the afternoon waiting for the next order, I may have saved twenty-five minutes of time that nobody was going to buy.

Imagine that I can get a rack for considerably less than my two and a half cents. Who is going to put it in the contract?

I keep thinking about the purchase order. If it says a thousand bottles of the specified dimensions, the supplier who keeps them upright for me has provided something I never agreed to pay for. The supplier who gets more of them onto a truck may win the next contract. Both engineers could know exactly how to make the robot's job easier and be quite unable to do it.

The most interesting case for me is the next order. The first supplier has worked out the spacing my machine needs, we have a way of getting the racks back, and the robot is now wonderfully economical. A second supplier can make me a bottle I like a little better. They can deliver it tomorrow, loose. How much did I pay for the ability to change my mind?

I have a new reason to be interested in the robot with the good hand. It may spend almost all of its working life picking from racks. Every time we sit down to negotiate next year's price, I would like to know how quickly it could go back to picking from a bin. I would have considerable trouble estimating the value of that ability from the fraction of working hours in which it was exercised.

![The rack carries the spacing of the bottling line all the way to the picker.](scenes/157-b.svg)

It is possible to ask about that cost without waiting for a negotiation. Send the buyer three quotations for the same bottle. On the first include the rack, on the second offer a discount for a different spacing, and on the third guarantee an earlier delivery with no rack at all. Which two are close enough in price for the buyer to ask an engineer how long the change would take? That is where I would look for the value of a more capable hand.

## What I expect a better hand to change

This suggests a way to examine my prediction. Follow one product across a supplier change. Find the last point where its pose is known, the first point where it is needed again, and everything paid to bridge the interval. Include the cost of return trips and the cases where the rack comes back damaged. Look for suppliers selling an arrangement of objects as part of what the customer buys.

It changes who I would like to talk to when a picking demonstration goes well. I would like to meet the person who decides how the parts will be packed. That person may be able to make the most difficult part of the demonstration disappear. As a researcher it takes a little getting used to the idea that the disappearance would be an excellent outcome.

I can see a version of the future in which the two changes happen together. A sufficiently flexible machine makes it possible to start automating work at volumes that would never have justified a special arrangement with a supplier. Some of those products become popular. At that point it pays to work on the last ten centimeters before the bin. The new generation of machines has made a lot of simple tooling worth building.

If I want to know how important dexterity was to any of this, a visit to the largest and most successful factory could give me a remarkably misleading answer. I need to find out what the first hundred bottles arrived in.

If flexible picking gets cheap enough that buyers happily mix loose stock from any supplier, I will have overestimated the value of those arrangements. I am particularly interested in buyers who pay a premium for the rack even after they can afford a good picking robot. They may be buying the right to spend less time finding out what happened inside a box.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** S. Experiments with a second actor | **Candidate tags:** robotics, sociology-of-science

Conditional forecast from a fictional supply chain. No prices, adoption rates, industry practices or net resource savings are asserted. The proposed comparison requires costs on both sides of the delivery.

</details>
