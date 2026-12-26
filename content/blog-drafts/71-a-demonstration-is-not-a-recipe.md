# A Demonstration Is Not a Recipe

If I could ask someone to show a robot how to pour water twice, I think I would spend considerably more time preparing for the second demonstration.

In the first I watch a hand raise a cup, carry it across the table and slowly tip it over a glass. The person may have raised the cup to clear an obstacle. They may have tilted it slowly because it was full. Their fingers may have been positioned according to the shape of the handle. A demonstration shows us what someone did under those conditions. Several different accounts of the task can explain the same movement.

Here is the first recording I have in mind. I have drawn the path of the bottom of the cup, up to the point where the person begins to pour.

![A cup travels up and over a box. Without the box the same arc and a much lower arc both lead to the pouring position.](figures/071.svg)

Take away the box. If the hand now travels almost directly to the glass, I have some evidence that the height of the movement had to do with the box. What would I conclude if it traced the original arc again?

I might be tempted to keep that arc in the behavior I teach the robot. After all, here is a property of the movement that has survived a fairly substantial change to the scene. It could also be the most comfortable way for that particular person to move their arm. Quite a few things have remained constant across my two demonstrations, including the arm.

![The bottom of the cup has to clear the box before its rim can approach the glass.](scenes/071-a.svg)

## Which cup did I give them?

There is an important detail missing from the drawing. I have given you the outline of a cup and absolutely no way of telling how much water there is in it.

Suppose I set out to be careful about this. I put a mark on the inside of the cup, fill it to the mark for the first demonstration and ask the person to pour. We move the box and put the cup back where we found it. If I forget to refill it, there are now at least two good reasons to move the cup differently. I have changed both the room and the thing the person has in their hand.

This is a rather embarrassing way to lose a second demonstration. I would probably catch it if I were standing at the table. If somebody gives me a collection of movies in which every second performance is a little different from the first, I have considerably more sympathy for the person who fails to notice. In the picture of the hand the most conspicuous change is the disappearance of the box.

Before I take the box away, it is worth letting the first recording run a little longer. I want to see how the person gets back to the starting position after the pour. The box is still there. The cup is considerably lighter. If they take the long way around it on the way back, I have two different solutions to a problem of getting past a box in a single recording. I might have spent my second opportunity asking them to solve the same problem again.

Perhaps the change of direction matters. Perhaps they want to be able to see what the cup is passing over. Perhaps they are concerned about a last drop of water on the rim, a small part of the contents of a full cup and a rather large part of what matters on the way back. Each of these accounts suggests something different I could change about the next demonstration.

## A constraint on the wrong body

Look at how much freedom the drawing leaves for a second body. I could put a much longer cup in the robot's hand. If I insist on following the path of the center of the old cup, the bottom of the new one could strike the box. If I keep the path of the bottom of the cup, the rim may end up considerably higher above the glass when I start to pour.

I could agree to describe the first part of the movement by the bottom of the cup and the last part by a point on the rim. This has a great deal to recommend it. I can explain to another engineer exactly why I am interested in those two points, and the program can check how close one of them comes to the box. It also creates a new problem. At what moment is the robot free to forget about the bottom of the cup?

It seems like a small question until we put the glass right beside the box. There may be a part of the movement during which I am holding the rim over the glass while the bottom still has a fairly good chance of coming into contact with the box. If the person tilted the cup in the air on the way to the glass, they may have taken care of both relationships with a single movement I was about to divide into two.

![Keep the pouring lip over the glass and watch the base swing left. A box close to the glass still matters.](scenes/071-b.svg)

I would be interested in an algorithm that used the first demonstration to find a second arrangement of the table in which this distinction becomes conspicuous. We can already write two fairly good controllers for the first arrangement. Give me a setting in which they would put the cup in different places and yet both look reasonable enough to try. I would have a good reason to ask the person to show me that particular pour.

## An answer I cannot get by watching a hand

A person may have a clear idea of what they want a robot to do and be physically unable to demonstrate that particular movement. If the robot has a joint that turns all the way around, it can make a fairly economical trip to the other side of the glass that would leave a person holding the cup by the wrong end.

Suppose I use my second opportunity a little differently. I show the person a simulation of the robot carrying the cup low across the empty space and ask them to stop me at the first thing they would change. They might be happy with a movement they would never produce themselves. I have learned something about what they will accept from this body that would have been difficult to see by watching theirs.

There is a small risk in this way of asking for help. It is easy for me to point out the height of the cup in a simulation. If I had the handle in my hand, the first thing I noticed might be that I had to turn my wrist through an uncomfortable angle. And a person watching a film of water reaching a glass might have reasonable doubts about how the pour would go with a real cup in a real gripper.

For this reason I would still spend some of my time at the table. Have the person choose one of the arrangements that looks ordinary in the simulation and then try to show me the movement. At what point do they say they would rather move the glass? I would find that an especially useful lesson to take away from a visit to somebody's kitchen. A robot that rearranges the table a little before it picks up a full cup may have learned a great deal from somebody whose hand it has very little chance of imitating.

I would want to show them a careful imitation of their own movement as well. The most informative moment might be when they laugh and say that the flourish was for the camera. The whole experiment had treated the audience as a piece of equipment.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, ai

Reading leads: Argall et al., A Survey of Robot Learning from Demonstration (2009); imitation learning, task representations, and counterfactual demonstrations. Locate an empirical case where similar demonstrations support different adaptations.

</details>
