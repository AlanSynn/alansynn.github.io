# When One Wheel Is a Computer

When I think about sending somebody a movement over the Internet, I have a fairly straightforward idea of what I would send. A video if I want them to see it. A set of positions and times if I want them to work with it. And if I want them to make a machine, perhaps a drawing of the parts.

The last answer is the one that bothers me.

In the [cheering figure made with MotionSmith](https://alansynn.com/projects/motionsmith), Tom Haney used cams to give the arm motion a particular accent near the top.

[![Tom Haney’s cheering figure. Look below the hands for the two turning cams. MotionSmith, 2:05–2:11.](clips/cam.webp)](clips/cam.mp4)

*Tom Haney’s cheering figure. Look below the hands for the two turning cams. MotionSmith, 2:05–2:11. [MotionSmith film](../../public/videos/motionsmith-demo.mp4).*

A cam is a satisfying way of storing a movement. Turn a disk with a bump on its edge and a little wheel riding against the edge will rise and fall. It is tempting to think that I have drawn the movement into the outline of the disk.

Look at the gap between these two bumps. I am showing a small part of the surface in profile.

![Section through the same cam surface. Only the small roller reaches the bottom of the groove.](figures/152.svg)

A small wheel can reach the bottom. A large one can rest on both edges at once. Even if we adjust for the difference in the height of their centers on the flat part, they will give us different amounts of motion in the valley. I could make the valley twice as deep without the larger wheel ever discovering it.

![A small follower drops between the shoulders and touches the floor of the groove.](scenes/152-a.svg)

## What can the larger wheel feel?

There is a small calculation we can do without building the cam. For a moment slide a straight piece of material under a roller that can move only up and down. Give the groove vertical sides and a flat bottom. Let it be six millimeters wide. Use a round wheel of radius five millimeters. Assume we move slowly enough to keep contact and give the wheel room to move as far down as the surface allows.

At the middle of the gap, draw a line from the center of the wheel to the corner on the right. It is five millimeters long. The corner is three millimeters to the right of the center. A three-four-five triangle puts the center four millimeters above the corner. On flat ground it was five millimeters up. I get one millimeter of motion out of this groove, provided the bottom is at least one millimeter down.

I could give you this device with a very fine instrument attached to the axle. You could tell me the height of the center to any number of decimal places. Ask whether I cut the slot two millimeters deep or twenty and you are in trouble. There is a whole region of the drawing I can keep changing behind your back.

Now slide a thin strip of material along the bottom of the groove until the remaining depth is half a millimeter. Quite suddenly I have your attention. I have moved from one side of a geometric condition to the other. That last half millimeter has a larger effect on the movement you can see than the previous eighteen.

The sharp corners are convenient for arithmetic. If I were going to make the part, I would very much like to know how rounded they were going to be. They are doing almost all the work in my calculation. I would also expect trouble getting a small wheel out of a deep, square-sided groove. Being able to draw it at the bottom gives me no guarantee that the mechanism will turn through the next few degrees. A smooth way out is a separate design problem. The picture is about what a wheel can reach.

That is a strange property for a representation of motion to have. I can change the drawing by quite a lot and leave the movement almost completely alone. I can also keep the drawing exactly as it is, buy a different wheel and change the movement.

## A deliberately unfair examination

Give two students a disk and a picture of the movement they are supposed to obtain. Let the first student recut the disk. Let the second change only the reader. Choose a target with one long lift. Choose another with two short ones. Then exchange readers between the two solutions.

I want to know when a student begins to describe the valley in relation to the wheel. A valley can be present in the drawing, reachable by one reader and absent from the movement of another. There is no single resolution I can assign to the drawing that will tell me how many events the mechanism can play.

Let the two students talk to each other for a few minutes before they start cutting. I wonder how long it would take them to realize they might be able to put *both* movements on a single disk.

For example, take a wide raised portion and put a narrow dip in the middle. A sufficiently small reader can follow two distinct hills. To a large reader the raised portion might be one long event with a barely perceptible interruption. If the output is connected to a switch, place the switching height below the lowest point reached by the large reader during the interruption and above the low point reached by the small one. Now I can get one sustained signal from one reader and two short signals from the other. The word “perceptible” has acquired a precise meaning that I can check at the switch.

![The larger follower bridges the same groove. Deepening the cut would change nothing.](scenes/152-b.svg)

When I describe this to myself as a limitation on the size of a feature I can reproduce, I want to buy a smaller wheel. When I describe it as a way to have two figures on the same stage respond differently to a single piece of wood, I want a box of wheels of several sizes. There is a familiar pleasure in engineering in finding a use for the very thing I was working so hard to eliminate.

## What would I put in the file?

This exercise is my own example. It is one reason the handoff from a design tool to a maker interests me so much. If the artist cares about the accent at the top, what would allow somebody in a different workshop to tell whether they have preserved it?

One possible answer is to specify the entire mechanism and insist on making an exact copy. I would like to be able to do that. But imagine that the other workshop has already made a hundred figures and would like to keep using the wheels it has in stock. There are changes to the disk that might let those figures play a good version of this movement. There are other changes that would be completely ineffectual. Deepening my six-millimeter slot is one of them if the larger wheel already spans it.

I can make a file much more interesting to the next maker by leaving a little information about the parts of the drawing I know I can change freely. An unimportant line on my machine might be the only thing keeping their machine from working. I have a reason to show my understanding of the design that goes beyond documenting what went into the original.

I would include a picture of the follower, its mounting point, and one turn's worth of expected lift. I would also mark a particular valley and say whether the wheel is supposed to get to the bottom. Someone building a different reader can then make an intelligent decision about which drawing to change.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** R. What a machine stores | **Candidate tags:** computer-science, education

[MotionSmith, Cases, Tom Haney](../projects/motionsmith.md) supports the choice of cams and apex accent. The valley exercise is a quasistatic geometric illustration with maintained contact and appropriate guidance. It makes no claim about the artist's follower or dynamic behavior.

</details>
