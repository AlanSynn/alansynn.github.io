# A Robot Should Know What It Cannot Reach

Draw the part of the shelf the robot's fingers can touch. Now draw the places from which it can bring back a plate, keeping it level and clearing the lip of the shelf. A whole strip may disappear between the two drawings. Put a second plate on top. The drawing changes again.

![Three schematic shelf maps shrink from the area a fingertip can reach, to positions allowing a level retrieval, to positions where there is also room to deal with a second plate.](figures/068.svg)

What sort of question have I asked when I point to the bottom plate and say, “Can you get that for me?”

If you gave me the dimensions of the arm and the location of the plate, I might start by trying to find a configuration of the arm that puts the fingers in the right place. I would be pleased to find one. For a plate tucked behind the lip, I have essentially solved the problem of putting a robot in the middle of an activity.

How did the hand get there? Can it leave by the way it came, now that it has acquired a plate considerably wider than the fingers? Is there a place to set the other plate down? If I allow the base of the robot to move, I may have to draw all three pictures again.

## What fits through the opening

Put the plate on a shelf in a cupboard with a sliding door. There is an opening twenty centimeters wide. The plate is twenty-four centimeters across. A slim hand has no difficulty getting in.

![The fingertip can enter the opening. A level plate with a wider diameter cannot follow it out.](scenes/068-a.svg)

If we agree on a rigid circular plate, a level trip out of the cupboard and no other exit, I can give you a strong answer about the second picture. There has to be an instant at which the center of the plate passes through the plane of the opening. At that instant, the section across the plate is a diameter. It will have to fit between the two edges of the door. I have a reason to leave the entire second picture blank, and I have yet to ask how long the arm is.

I like this explanation because a person getting the answer can do quite a lot with it. They might slide the door farther open. They might suggest tipping the plate, or tell me that it has soup in it and we had better keep it level. They might take a look at the plate and discover that the robot has included the rim of the plate behind it in its measurement.

Now give me an opening twenty-five centimeters wide. I have lost my good argument. It would be a considerable mistake to conclude from that loss that our robot can get the plate out. Is there room for the thumb? Can the wrist stay above the plate or does the shelf immediately above it get in the way? I have a centimeter to spend and quite a few ways of spending it.

I like the idea of giving a robot the job of drawing one of these maps. Pick a few positions on either side of a boundary and have it show us the movement it thinks is possible. A failure to find such a movement tells me something about the planner. I would need considerably more evidence before I told the owner that no such movement exists.

There is a fairly easy way to make a robot appear good at recognizing things it cannot do. Let it give up whenever there is any doubt about the answer. A person handing it things at the edge of its reach will quickly learn to hand them to it somewhere else.

For a robot sharing a kitchen, there may be some good reasons to keep a little distance from the boundary in the drawing. A plate may be heavier than it looks. The one above it may shift. I will be particularly grateful for the extra room if the robot finds it has to put the plate back midway through the operation. I would be much less grateful if, after months of asking it for things, I discovered that I had rearranged an entire cupboard for the convenience of a rather impatient planning algorithm.

A map could help us disagree more precisely. Show the strip of shelf I am being asked to keep free. Is that the sweep of an elbow, the space the open fingers need on either side of a plate or simply a place the robot has yet to try? I might be quite willing to give it the first two.

## How much longer should I let it think?

Consider the robot that has been looking for a way to get the plate out for five seconds. It has tried bringing the hand in from the front and has run out of room for the wrist. The plate has a wide rim. There might be room to grasp it a little farther around, and the program could spend another few seconds looking.

I can give the program considerably more time. I can also tell it where to look, show it an approach from the side or take the plate down myself. As somebody interested in improving the planner, I would find the first two interventions informative. As somebody with dinner in the oven, I would be inclined to reach for the plate. These choices have different consequences for what the system gets to learn.

Suppose all we keep from a month of use is a record of which tasks the person took over. I could draw a map of those points. I might be able to predict well whether I am going to be asked for help tomorrow. It would be rash to put the title *Things the arm cannot reach* on that drawing. At least one of its boundaries might move considerably if we served dinner half an hour later.

## What I can do with a reason

I think I would like a robot to be able to show me the closest it has come. In one case the plate is halfway through a doorway that I can see is too narrow. In another the wrist is touching the edge of the shelf and the rest of the space around the plate is empty. In a third it has a lovely path for a plate it is unsure how to hold.

I do not need a movie of every failed attempt while I am cooking. There is a little piece of each of these movies I would like to have available when I decide what, if anything, to change in the kitchen. It is expensive to buy a longer arm to solve a problem with the width of a door.

And there is a nice fourth movie. The plate has come through the opening, the hand has kept it level and the robot has brought it right up to me. The only place it can find to put the plate is occupied by a second plate it took down at my request a minute ago. I am becoming increasingly interested in seeing the part of a robot demonstration immediately before the beginning and immediately after the end.

![The first plate occupies the only landing spot. Where should the robot set the one it is carrying?](scenes/068-b.svg)

I would put all three maps beside the robot's answer to “Can you get that for me?” The answer I am hoping for may be as modest as “If you take the top one.” That sentence describes a way for two limited bodies to finish a job together.

There is a small irony here. If I can reach the top plate myself, I might as well take both. A useful robot might have figured out that what I need help with is finding somewhere to put the one already in my hand.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, ai

Reading leads: James J. Gibson's concept of affordances, reachability analysis, task and motion planning, embodiment-conditioned policies. Choose two robots with demonstrably different reachable workspaces; do not equate a semantic action label with verified physical feasibility.

</details>
