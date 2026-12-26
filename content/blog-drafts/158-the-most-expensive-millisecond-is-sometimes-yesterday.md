# The Most Expensive Millisecond Is Sometimes Yesterday

**Status:** English essay draft | **Theme:** S. Experiments with a second actor | **Candidate tags:** robotics, computer-science

A robot has to pick up a stack of cards and put it in a box. The top card hides the one underneath. A camera takes a beautiful picture every millisecond.

An hour earlier someone laid the cards out face up before stacking them. One blurry photograph from that hour might settle a question the new camera will never answer while the stack stays closed.

There is a useful inversion here. We often describe the age of a measurement as if freshness were a property of the measurement itself. In this task the old photograph may be excellent evidence about the printing on the cards and terrible evidence about the location of the stack. It says very little about which card is second unless I also know the order of stacking.

Suppose I am allowed to add one sensing operation to the process. I could improve the camera. I could ask the robot to fan the cards. I could also ask the person assembling the stack to pass each card under a reader. Each choice prices a different part of the history. The last one only works if a later substitution cannot silently inherit the earlier record.

This makes me want a different diagram in a robotics paper. For each property the controller will need, draw the interval during which it is visible and the events after which it could have changed. Then draw the instant at which the robot must act on it. A long line across a gap tells me exactly where to ask about custody, movement or memory.

The person at the start of the process may quite reasonably refuse to do extra bookkeeping. In that case, perhaps we fan the cards. At least we can explain why a faster camera did so little for us.

## Editorial source and claim notes

Constructed occlusion case. Assumes opaque cards and no revealing side marks. The timing diagram is a proposed design aid, with no claim about a measured sensor.
