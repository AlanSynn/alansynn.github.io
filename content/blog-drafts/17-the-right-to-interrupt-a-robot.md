# The Right to Interrupt a Robot

If I were making a video to show you how well a robot responds to an interruption, I would start filming when it resumes. Say I interrupt a robot setting the table and move a plate to make room for a drawing. As soon as I say “continue,” the machine puts the plate back. The pause worked perfectly. The robot has treated my contribution to the table as a disturbance to be corrected.

![Make room for the drawing. When the plate returns, it covers the flower.](scenes/017-a.svg)

Here is what I find interesting about this failure. I could give a very good account of it in the language of control. The robot is robust to fairly large changes in its environment. I could make a convincing demonstration for my paper by asking somebody to keep moving the plate.

I can use exactly the same video to demonstrate an interaction I would find intolerable.

| How the plate got there | What “continue” might mean |
| --- | --- |
| I bumped it | Put it back |
| I needed to wipe the table | Wait until I finish |
| I made room for a drawing | Set the other places around it |

The immediate temptation is to build a classifier that infers which of the three things I meant. I think we should. It would be tedious to have to explain to a robot that I dropped something. My objection is to the arrangement in which the only way for me to change the plan is to succeed at being classified.

## How to disagree with a correct prediction

Let the classifier be right. I did, in fact, move the plate to wipe the table. As I was wiping it, I discovered a large white surface on which a child could finish a drawing. I like the idea of having company at the table while we prepare dinner. I leave the plate where I put it.

At what point did my movement acquire a different meaning?

I have some sympathy for the person who has to label the video for a learning algorithm. If they stop the movie when I move the plate, they should probably choose the second row of the table. If they watch until the drawing arrives they might choose the third. I could even imagine a very good paper about predicting, as early as possible, what the arrangement will look like by the time we sit down to eat. But the better the robot becomes at carrying out the plan I had when I began, the less time I might have to discover another use for the table.

I think this is a fairly consequential difference between watching somebody do a job and doing it with them. The robot that correctly predicts I will put the plate back may reach over to save me the trouble. In the resulting movie there may be no drawing. In fact, if it sets the table beautifully each time I reach for a cloth, we could collect a great deal of evidence that I like a beautifully set table. I probably do. I am rather fond of drawings too.

There is a very simple thing I want to be able to do here. Leave a small part of the job undecided, and let the rest go ahead. It takes quite a bit of intelligence to tell which of the remaining operations can go ahead without deciding the matter on my behalf. I am perfectly happy for a robot to be much better than I am at that part of the job.

Interruptibility therefore concerns how authority and responsibility can move during an activity. A user may want to correct a single movement while allowing the robot to continue pursuing the larger goal. They may want to take over a task temporarily. In an emergency, stopping immediately may take priority over preserving the work. These situations deserve different arrangements.

## Which part did I take over?

Ask a person to finish setting a table someone else has already started on. It is fairly easy to see which plates are missing. It is considerably harder to see why the chair at the end of the table has been pulled out. A guest may be bringing a high chair. I might be about to put a wheelchair there. I may have simply forgotten to push the chair in.

If the machine takes over from me, I want a way to tell it which of the arrangements it has inherited have a reason for being there. If I take over from it, I may want it to tell me the same thing. This is particularly important in a project in which neither of us sees everything that has happened. Perhaps the robot is the only one of us who heard somebody ask for a place near the door.

I have been fairly ambitious in what I have asked of the robot. I would be willing to settle for an extremely modest interface for some of these purposes. Let me put my hand around a place on the table and ask the machine to leave everything inside it to me. Show me what it understands me to have taken over. An outline of the place is a fairly good beginning. I can tell you almost immediately that I meant the chair too.

![The place setting stays inside the marked area. The chair slides out beyond it.](scenes/017-b.svg)

Even that little agreement has a life in time. Does it apply while I am standing there? Until we sit down for dinner? When the machine clears the table afterward? A robot that never again touches the place I pointed at has a good memory for a bad interpretation of my request.

There are physical constraints on what a robot can safely do while yielding control. It might need to place an object somewhere stable before moving away, or prevent an action that would endanger someone. The user needs an intelligible account of such a constraint. More capable automation could also make some interruptions unnecessary by recognizing the person's intended change earlier.

## What to put in the second half of the film

One tempting way to evaluate a change to this interaction would be to count how often people ask the robot to stop. We could probably design an appalling system that did very well on this measure by making it extremely tedious to resume the job. I suspect I would interrupt a good robot often. I could afford to.

I would give somebody a reason to take over a small part of the work, and then give them a reason to leave before the work is finished. Compare the result with what happened when the robot worked alone and when the person stayed to supervise it. Record how much of the person's work they had to do over, how much of the robot's work they had to do themselves, and whether they had a usable way of finding out what was left to do.

I would also be interested in a job the experimenter hadn't thought of giving them. Someone who can reliably leave a decision open might try to do something while the robot is working that they wouldn't have attempted otherwise. Let me see the drawing on the table. I would learn very little about the significance of that interruption if my account of dinner began and ended with how long it took us to put down the plates.

I am thinking here of ordinary work. Let me put the plate down once, tell the robot to leave it there, and watch what happens when I get up to answer the door. Can I come back and find a table set for dinner with a place for my drawing?

I like the idea of measuring how successfully a person can interrupt a machine long after the machine has started moving again.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Embodied intelligence | **Candidate tags:** robotics, ethics, participatory-design

Reading leads: mixed-initiative interaction, shared autonomy, adjustable autonomy, Hadfield-Menell et al., The Off-Switch Game, and HRI studies of control transfer. Confirm how each addresses interruption before citing it. Existing robotics Part 2 discusses making robots easier to change; this essay focuses on temporal authority transfer during execution.

</details>
