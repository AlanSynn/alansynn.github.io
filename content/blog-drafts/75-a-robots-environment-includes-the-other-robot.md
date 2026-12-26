# A Robot's Environment Includes the Other Robot

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, computer-science

Two robots can navigate successfully when evaluated separately and have difficulty moving through the same doorway. Each knows where it wants to go. The difficulty arises because each robot's next action changes the situation to which the other robot must respond.

The problem is not necessarily a failure to perceive the scene. Each robot's next action depends on what it expects the other robot to do. If both try to avoid the same side, or both wait for the other to go first, their decisions can continually recreate the difficulty.

A shared convention can make the problem easier. One robot might yield according to a rule, or the two might exchange enough information to arrange the passage. The convention does not need to describe the complete reasoning process of either machine. It only needs to establish a relationship that makes their actions compatible.

A rule that prevents the robots from colliding may still leave both of them waiting indefinitely. We would need to examine whether the combination of policies allows useful progress as well as safe behavior. The difference becomes clear only when their actions are evaluated together over time.

Let two robots share a loading point for an afternoon. The combined number of deliveries looks excellent. Now label the deliveries by robot and draw the longest interval each spent waiting while the other was served.

One machine could be doing nearly all the work. That may be a perfectly good use of two machines with interchangeable loads. Give the waiting one an order the busy one cannot carry and leave the navigation code alone. A scheduling decision hidden inside a successful traffic demonstration has just acquired a customer.

## Editorial source notes

Reading leads: multi-robot coordination, reciprocal collision avoidance, deadlock, and distributed systems. Develop the doorway example with two specified policies; distinguish safety from progress guarantees.
