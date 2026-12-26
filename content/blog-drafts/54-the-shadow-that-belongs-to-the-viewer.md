# The Shadow That Belongs to the Viewer

Suppose I am trying to place a virtual machine on a real workbench. I have measured the height of the bench carefully. The bottom of the machine is exactly where I meant to put it. A person looking through the display reaches for a control and lowers it a little farther.

One response I recognize in myself as a systems builder is to go back and check the measurement. I still would. But imagine that I can also get the person to raise the machine by changing the position of its shadow. What have I just calibrated?

![Two views show the same block at the same height above a reference line. The shadow meets its base on the left and is visibly separated on the right.](figures/054.svg)

The drawing leaves the reference line visible so that we can inspect the two positions. In a study I would be interested in what a viewer does when they have to infer that relationship for themselves.

For a moment cover up the shadows with your hand. It should be fairly easy to persuade yourself that the two blocks are at exactly the same height. Now cover up the reference line on either side of each block. The drawing has changed very little and I have to do a different kind of work to decide where the table is.

There is something slightly unfair about calling one of these pictures wrong. I could make a little set for a photograph in which the block was hanging from a string and the closest part of its shadow happened to meet it in the image. I could put a block on a table with an overhanging edge and have its shadow fall far below. I have used a particular understanding of the table, the shape of the block and the direction of the light in reading the drawing. I am sufficiently confident in that understanding that I can easily forget I supplied it.

![Watch the gap beneath the vise as its shadow drifts. The feet never move.](scenes/054-a.svg)

The person using my display has a good reason to make assumptions too. In a real workshop it would take a long time to establish by measurement which of the objects I could see were resting on the bench. I would be surprised if someone put all of that experience aside when I gave them a new way of looking at the bench.

## Where would you stop?

Let somebody turn a small wheel to lower the object until it appears to rest on the bench. Vary the shadow while keeping the mapping between the wheel and the object fixed. Record the gap at which the person stops, including its sign. An object left above the table and an object pushed through it could have the same absolute error. A consistent change in the direction of the error would give me a reason to look closely at the cue.

I would also want trials with no shadow and a separate measurement of the actual surface. It is possible to help somebody compensate for an error in our estimate of the bench by supplying a second error in the picture. A beautiful improvement in the placement score could disappear when we fix the first one.

## Which way does the error go?

Consider two possible records of the experiment, with the numbers in millimeters. The first person leaves the object three millimeters above the surface almost every time. The second sometimes stops six millimeters above and sometimes goes six millimeters through it, equally often. If I simply average the signed errors, the second person has done a wonderful job. I would have a different opinion if I were trying to use either person's judgment to place a label on the side of a real machine.

I want the sign because I am trying to understand a possible effect of the shadow. I also want to know how much the placements vary, and how far any one placement is likely to be from the surface. A change to the display could make the sign of an error more predictable while increasing its size. If I am going to compensate for the error later, I may actually prefer that display. Subtract three millimeters from every placement made by the first person and the block will come to rest near the surface. Try to improve the second person's placements with the same correction and I make half of them worse. I have some explaining to do before I can call it a better guide to the surface.

Even the act of turning the wheel can give me trouble. Imagine I make it possible to approach the bench only from above. Somebody who is unsure may leave a little room, particularly if I have given the impression that going through the bench is a bad thing. I would like to let them start with the block already partway through the table and come up to the surface as well. If a person stops early in both directions, I will get two positions that tell me something about the width of the region in which they are willing to say the block looks right.

If viewers learn to compensate after a few attempts, I would keep the first attempt in a separate column. A shadow can be a poor guide to a stranger and a perfectly serviceable convention for a person who has learned where to stop.

## A shadow I might deliberately get wrong

Why bother drawing a realistic shadow at all? Give me the height of the block in a little box beside the wheel. Better yet, snap the block to the table when I get close. I would happily use either of these when I knew which surface I wanted and trusted the measurement.

Now put a book on the bench and a small tray on the book. I want to show somebody where a part would sit if we took the tray away. The program could know the locations of all three surfaces with great precision and still snap confidently to the wrong one. If the shadow falls on the tray, I can see something about what the program took me to mean before I let go of the wheel.

![Pull the tray out from under the part. Which surface should catch the shadow now?](scenes/054-b.svg)

I might want a perfectly sharp little patch directly below the part even in a room where the lighting would never produce one. I might prefer an outline of the contact area or a thin line showing the distance to the chosen surface. At this point I am designing an instrument for reading a spatial relationship. The obvious disadvantage of borrowing the appearance of a shadow is that a person could reasonably give it the authority of an observation about the room.

That is one reason I would like to give two people a turn with this display. Let the first arrange a few objects and leave a drawing for the second. Let the second change the lighting or pick up the tray. What did they expect to go with it? It would be an interesting failure if the first person could place everything correctly and the second person, looking at the same scene, put their hand in exactly the wrong place.

I can teach one viewer a convention, especially if I let them reach out and touch the surface after each attempt. If we intend to use the display to plan work together, there is some advantage to making the convention recognizable to the next person who walks up to the table.

What I find interesting here is the distance between the two meanings of *on the table*. One can be settled by inspecting the coordinates in the file. To understand the other, I need to know what we allowed somebody to see before we asked them to stop.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** H. Graphics, vision, and perception | **Candidate tags:** computer-science, robotics

Reading leads: perceptual studies of cast shadows and depth, augmented reality registration, and visualization of spatial uncertainty. Use a controlled comparison of contact cues and distinguish visual plausibility from alignment accuracy.

</details>
