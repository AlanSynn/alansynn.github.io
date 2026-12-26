# Contact Is an Observation

Looking at a drawer can tell me where its handle is. A cautious pull can reveal whether it moves freely or offers resistance. The movement changes the information available to me. For a robot, deciding which action to take can be part of the process of finding out what is happening.

![Pull out just the top drawer. Keep an eye on the second handle.](scenes/067-a.svg)

What interests me is what the robot learns when the drawer stays exactly where it was.

I can imagine recording the image before the pull and the image after it, comparing the two and assigning a reward of zero. That seems reasonable to me if I have asked how far the drawer opened. I am less sure what I would want to do with that experience if I were teaching the robot how furniture works.

The evidence obtained through a pull depends on the force applied and the other observations available. An object that does not move might be locked, obstructed, or simply more resistant than expected. A safe exploratory action can help narrow those explanations. Interpreting its result remains a separate part of perception.

![Two identical fronts can belong to separate drawers sliding out or to one hinged panel turning to the side. The top views show the different paths.](figures/067.svg)

Look closely at the neighboring drawer. The two fronts might actually be painted on a single door. Tracing the seam between them with a camera could tell us something that a much more accurate measurement of the force at the handle would have left uncertain.

## The moment at which the wrong model works

There is a particularly unfortunate place to begin investigating the difference between the two pieces of furniture in the drawing. It is the place where the robot has its hand.

Stand in front of a closed door. Draw a line from the hinge through the handle. As the door begins to open, the handle moves almost directly toward you. If a drawer occupied the same spot, its handle would also move toward you. For a little while our two different explanations of how the furniture works give a remarkably similar account of what the fingers should do.

Give the door a handle half a meter from the hinge. When the handle has come one centimeter toward you, how far has it gone sideways?

The handle is tracing a circle of radius fifty centimeters. The distance along the original line from the hinge to the projection of the new position is now the square root of 50 squared minus 1 squared, in centimeters. Subtract that from fifty. The sideways movement is about a tenth of a millimeter.

A little play in the handle would make me reluctant to decide which piece of furniture I was holding on the strength of that observation. And I have been quite generous to myself in assuming that I knew the direction in which a real drawer would slide. A small mistake in where I put the front of the cabinet could easily become an interesting theory of how its door opens.

This changes my reading of a demonstration in which a robot opens an unfamiliar drawer a little way. I want to see it open the drawer farther. The first centimeter can be a genuine success in manipulation at precisely the place where evidence about the mechanism is particularly hard to come by.

## Where else could I look?

At the handle I am looking for a small sideways movement in the presence of a relatively large movement toward me. At the other end of the front, close to the possible hinge, I can ask a different question. Did that corner come toward me at all?

For the ideal drawer, the whole front traveled a centimeter. For a door with a vertical hinge at the very edge, the edge stayed where it was. I have found a difference of a centimeter between the predictions without moving the hand any farther. I could give myself a nice view of the handle with a camera on the wrist and leave the most informative part of the performance out of the picture.

![The gap on the right grows while the left edge stays on its hinges. Both handles move together.](scenes/067-b.svg)

Reality will be a little less generous. The front may flex, the drawer may twist, and an interesting hinge can move the whole door as it opens. The point of the calculation is to tell me which corner I would like in the picture, given a particular disagreement about what the robot is holding.

What if the first pull accomplished absolutely nothing? There is still a difference between watching somebody fail to move a handle in a video and failing to move it myself. I have some idea of what I tried, how far my hand actually went, and where in the movement I began to feel resistance. If I store a training example as a pair of photographs with the instruction to open the drawer, that little piece of privileged information is about to disappear.

I find the first person particularly important here. If my gripper slipped I have learned very little about the strength of the lock. If I reached the end of my own range of motion I may have learned a great deal about where I ought to be standing the next time I try. A robot trying to explain why a drawer stayed still has to entertain the possibility that a consequential part of the explanation is the robot.

I can see a practical difference between two records of this episode. In one I have a movie of the front of the cabinet and an estimate of the force at the fingertips. In the other I also have a picture of the gap between finger and handle as the robot reached for it. If there was always a gap, I would like that picture before I spend any more of the afternoon on locks.

## How much curiosity do I want?

It would be easy to make the opposite mistake and reward a robot for discovering as much as it can about the furniture. Someone who has given me permission to open a drawer may have good reasons for wanting me to leave the others alone. Even the first pull involves a judgment about how much I am entitled to disturb in order to find out what is there.

There is also a fairly prosaic stopping condition. If I asked for the pencil in the front of the drawer and the opening is already large enough to get it out, I may have very little interest in which of several ingenious mechanisms my furniture employs. I might be interested again if I expect the robot to put the pencil back this evening and close the drawer.

I would like to give an agent those two jobs separately. It can decide what to record on the first visit. It can come back after I have moved a chair and changed the side from which it is convenient to approach the cabinet. Did it keep a picture of where the handle was on the screen? A movement of its own hand? A pair of little marks near opposite ends of the front? I can learn a bit about the agent from what survives the walk back across the room.

There is an interesting possibility that the least spectacular robot on the first visit has the most to show me on the second. It may have taken a moment to get its head out of the way of its own hand.

Before paying for a better force reading I would ask the robot to name two pieces of furniture still consistent with the reading it has. Does its next observation separate them? I think this would be an entertaining way to examine a robot's understanding of a room.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, computer-science

Reading leads: active perception (Ruzena Bajcsy), tactile exploration, and interactive object identification. Develop a safe drawer example with an explicit uncertainty and a bounded information-gathering action; no experimental success rate is claimed.

</details>
