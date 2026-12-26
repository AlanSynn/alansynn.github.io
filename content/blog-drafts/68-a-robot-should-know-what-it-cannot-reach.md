# A Robot Should Know What It Cannot Reach

Draw the part of the shelf the robot's fingers can touch. Now draw the places from which it can bring back a plate, keeping it level and clearing the lip of the shelf. A whole strip may disappear between the two drawings. Put a second plate on top. The drawing changes again.

![Three schematic shelf maps shrink from the area a fingertip can reach, to positions allowing a level retrieval, to positions where there is also room to deal with a second plate.](figures/068.svg)

What sort of question have I asked when I point to the bottom plate and say, “Can you get that for me?”

If you gave me the dimensions of the arm and the location of the plate, I might start by trying to find a configuration of the arm that puts the fingers in the right place. I would be quite pleased to find one. For a plate tucked behind the lip, I have essentially solved the problem of putting a robot in the middle of an activity.

How did the hand get there? Can it leave by the way it came, now that it has acquired a plate considerably wider than the fingers? Is there a place to set the other plate down? If I allow the base of the robot to move, I may have to draw all three pictures again.

I like the idea of giving a robot the job of drawing one of these maps. Pick a few positions on either side of a boundary and have it show us the movement it thinks is possible. A failure to find such a movement tells me something about the planner. I would need considerably more evidence before I told the owner that no such movement exists.

I would put all three maps beside the robot's answer to “Can you get that for me?” The answer I am hoping for may be as modest as “If you take the top one.” That sentence describes a way for two limited bodies to finish a job together.

There is a small irony here. If I can reach the top plate myself, I might as well take both. A useful robot might have figured out that what I need help with is finding somewhere to put the one already in my hand.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, ai

Reading leads: James J. Gibson's concept of affordances, reachability analysis, task and motion planning, embodiment-conditioned policies. Choose two robots with demonstrably different reachable workspaces; do not equate a semantic action label with verified physical feasibility.

</details>
