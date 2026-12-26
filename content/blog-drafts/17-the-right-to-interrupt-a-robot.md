# The Right to Interrupt a Robot

If I were making a video to show you how well a robot responds to an interruption, I would start filming when it resumes. Say I interrupt a robot setting the table and move a plate to make room for a drawing. As soon as I say “continue,” the machine puts the plate back. The pause worked perfectly. The robot has treated my contribution to the table as a disturbance to be corrected.

Here is what I find interesting about this failure. I could give a very good account of it in the language of control. The robot is robust to fairly large changes in its environment. I could make a rather nice video for my paper by asking somebody to keep moving the plate.

I can use exactly the same video to demonstrate an interaction I would find intolerable.

| How the plate got there | What “continue” might mean |
| --- | --- |
| I bumped it | Put it back |
| I needed to wipe the table | Wait until I finish |
| I made room for a drawing | Set the other places around it |

The immediate temptation is to build a classifier that infers which of the three things I meant. I think we should. It would be tedious to have to explain to a robot that I dropped something. My objection is to the arrangement in which the only way for me to change the plan is to succeed at being classified.

Interruptibility therefore concerns how authority and responsibility can move during an activity. A user may want to correct a single movement while allowing the robot to continue pursuing the larger goal. They may want to take over a task temporarily. In an emergency, stopping immediately may take priority over preserving the work. These situations deserve different arrangements.

There are physical constraints on what a robot can safely do while yielding control. It might need to place an object somewhere stable before moving away, or prevent an action that would endanger someone. The user needs an intelligible account of such a constraint. More capable automation could also make some interruptions unnecessary by recognizing the person's intended change earlier.

I am thinking here of ordinary work. Let me put the plate down once, tell the robot to leave it there, and watch what happens when I get up to answer the door. Can I come back and find a table set for dinner with a place for my drawing?

I like the idea of measuring how successfully a person can interrupt a machine long after the machine has started moving again.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Embodied intelligence | **Candidate tags:** robotics, ethics, participatory-design

Reading leads: mixed-initiative interaction, shared autonomy, adjustable autonomy, Hadfield-Menell et al., The Off-Switch Game, and HRI studies of control transfer. Confirm how each addresses interruption before citing it. Existing robotics Part 2 discusses making robots easier to change; this essay focuses on temporal authority transfer during execution.

</details>
