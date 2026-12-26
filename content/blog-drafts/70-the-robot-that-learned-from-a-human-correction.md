# The Robot That Learned from a Human Correction

On Monday I move a vase away from the edge of the table because I want to spread out a newspaper. My robot sees me do it. On Tuesday there is no newspaper. On Wednesday I get the paper out again. On Thursday I put the vase back at the edge myself.

Suppose the robot sets the table each morning. Even if it remembers the exact position of the vase on Monday, I can think of three different arrangements I might see at breakfast on Tuesday.

| What it learned on Monday | Where it puts the vase on Tuesday | On Wednesday |
| --- | --- | --- |
| I like the new spot | New spot | New spot |
| Keep it away from the edge | Farther in | Farther in |
| Leave room for the paper | No change needed | Out of the way |

The agreement on Monday is much more impressive than it deserves to be. Even on Wednesday I might happily read the paper beside a vase placed for either of the first two reasons. The robot has very little reason to revise its understanding. Each of us may come away from that interaction pleased with the other.

## A very good prediction on Tuesday

There is an even more interesting way for an assistant to appear to have understood me. Suppose it leaves a generous space at the near end of the table every morning. On Tuesday I am on my way out, see the empty space and sit down for a moment to go through my mail. On Wednesday I have a paper and on Thursday I open my laptop there.

![Move the vase away from the edge and there is room to unfold the newspaper.](scenes/070-a.svg)

The program could have a fairly impressive record of my using the place it cleared for me. I would be hard pressed to say whether I would have done any of those things there had the space been full of flowers.

As somebody who works on interactive systems, I find this a particularly nice difficulty to have. The reason I am interested in making the table available in the first place is that somebody might find a use for it. It would be a shame to regard the fact that I changed my morning a little in response to something the robot did as a problem to be eliminated from the study. It is, however, a problem if I was hoping to establish that the robot discovered something about my mornings that was already true before it got here.

I could try switching the arrangement every other day. On some days I get the vase and on others the space. See which one I correct. Now consider how much trouble I might be willing to go to for a slightly better view of a flower over breakfast. I could consistently prefer the flowers nearer the window and never once get up to move them. On a day when there are several things I want to do with the table, on the other hand, I may be willing to move them three times.

If I give the robot a point for every day I leave its work alone, it has a fairly strong incentive to learn which things I will tolerate. I can think of some circumstances in which this is almost exactly what I want it to learn. If I am indifferent between twenty places it might put the salt, I would be delighted if the robot could stop thinking about salt and get on with the dishes. I would be much less pleased to read a description of my very particular taste in the placement of salt.

Thursday is a little harder. When I put the vase back at the edge, have I given a second demonstration? Have I changed my mind? Or am I simply trying to reach something behind the flowers?

## How expensive is it to change my mind?

We should also allow for the possibility that a person does not want to teach the robot anything. They may simply want the object moved this once. A learning system that turns every correction into a lasting rule can make an ordinary interaction unexpectedly consequential.

One answer is to ask. “Would you like me to put the vase here from now on?” There is something attractive about this arrangement. I can settle the question in a few words. It is also possible that I have just been asked to make a more consequential decision about the flowers than I have made in several years of living in this apartment.

Imagine that I say yes. How long is *from now on*? I might very much like the arrangement while there are flowers in the vase. In a week there may be a handful of pencils in it. A month later somebody else might use the table most mornings. The program could ask me to state all the exceptions. I suspect I would discover most of them in the ordinary course of moving the vase around, which is what I was hoping to do when we began.

There is a version of this interaction I would much prefer. The first time the program does something today on the strength of what I did yesterday, let me see the connection. I can tell it that this was useful, that it was an accident, or leave it alone. If I begin to wonder why the table has to be empty every morning, I know where to look.

Suppose I could point to the newspaper before moving the vase. “I need this much room.” For the engineer that sentence is frustratingly incomplete. It says nothing about where the vase should go or whether this is likely to happen again. As the person who wants to read, I find it precise. For now, I am willing to let the robot decide where to put the flowers.

## What was I correcting?

I have been speaking as though we agreed that the thing to pay attention to was the vase. The person who sees me carrying the newspaper might give a different account. Perhaps I am trying to make a place to read near the window. If they put a chair at the other end of the table and moved a little pile of books, I might have no reason ever to disturb the flowers.

![The vase stays at the edge. Moving two books frees a place to read by the window.](scenes/070-b.svg)

It would be easy to miss this possibility in a study in which the robot places an object and the participant is invited to correct its placement. We could measure the distance from the chosen position to the position after the correction down to a fraction of a centimeter. We could ask the person to do this often enough to get a fairly good picture of the places a vase is welcome under different conditions. We have already decided which of the things in the room is going to change.

I would like to let people bring something of their own to the table. Sit down, do whatever they came to do, get up again. At the end I would like to ask what, if anything, the robot could have done to make the next morning a little easier. Somebody might suggest a place for the newspaper. Somebody might mention the light. I think I would learn a great deal from the person who was surprised to find us interested in a vase.

And if I love the place the robot found for the vase, I may still want it to stop leaving the table empty. It should be possible to keep the result of the robot's reasoning even after we have agreed that it misunderstood me.

By Friday I should be able to ask what arrangement the robot is preparing for and undo an inference without undoing the tidying. I resent having to live with a theory of my habits merely because I once wanted to read the paper.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, ai, participatory-design

Reading leads: interactive robot learning, learning from corrections, inverse reinforcement learning, and mixed-initiative clarification. Study correction scope in a documented interface; distinguish demonstrations of a task from one-off requests.

</details>
