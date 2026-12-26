# The Most Expensive Millisecond Is Sometimes Yesterday

A robot has to pick up a stack of cards and put it in a box. The top card hides the one underneath. A camera takes a beautiful picture every millisecond.

An hour earlier someone laid the cards out face up before stacking them. One blurry photograph from that hour might settle a question the new camera will never answer while the stack stays closed.

There is a useful inversion here. We often describe the age of a measurement as if freshness were a property of the measurement itself. In this task the old photograph may be excellent evidence about the printing on the cards and terrible evidence about the location of the stack. It says very little about which card is second unless I also know the order of stacking.

I find it natural to draw the boundary of a perception problem around a robot and the scene in front of it. What could we infer from these images? What other sensor would we need? The moment I draw in the person who put the cards there, a different design becomes obvious. Almost everything I wish the camera could see was plainly visible to somebody very recently.

Suppose I am allowed to add one sensing operation to the process. I could improve the camera. I could ask the robot to fan the cards. I could also ask the person assembling the stack to pass each card under a reader. Each choice prices a different part of the history. The last one only works if a later substitution cannot silently inherit the earlier record.

This makes me want a different diagram in a robotics paper. For each property the controller will need, draw the interval during which it is visible and the events after which it could have changed. Then draw the instant at which the robot must act on it. A long line across a gap tells me exactly where to ask about custody, movement or memory.

![A reader sees faces before stacking, sequence during stacking and position at pickup. The dashed spans require the earlier observation to remain valid.](figures/158.svg)

There are two versions of the dashed line. In one I am willing to assume nobody touched the deck. In the other I put a paper band around it and arrange for the robot to notice a broken band. The band buys me the ability to use an earlier observation. I would have a hard time deciding whether to charge it to packaging or perception.

The person at the start of the process may quite reasonably refuse to do extra bookkeeping. In that case, perhaps we fan the cards. At least we can explain why a faster camera did so little for us.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** S. Experiments with a second actor | **Candidate tags:** robotics, computer-science

Constructed occlusion case. Assumes opaque cards and no revealing side marks. The timing diagram is a proposed design aid, with no claim about a measured sensor.

</details>
