# The Work Between Two Tools

How would you show me that two design programs work well together?

I imagine one of us would draw a part in the first program, export it, open it in the second and check the dimensions. We might even bring it back and put the two drawings on top of each other. If the outlines agree closely enough, I would be comfortable sending the part to be cut.

I would be a little more careful about sending it to a colleague.

![Initially two holes coincide in projection. Moving the front hole to the right gives two possible results. The back hole follows, or stays in its original position.](figures/063.svg)

Imagine two plates on top of each other, with a pin through them. My colleague needs to move the pin a little to the right. In my drawing the holes share a center. Move one and the other follows. I have sent over a file that describes two circles, each with a very precisely specified center.

![Try putting a pin through the two plates. The first fit tells us nothing about what will happen when a hole moves.](scenes/063-a.svg)

It would be reasonable to suggest that the second program look for concentric circles and restore the relationship. Now imagine that one plate is a drilling template. I have lined up a guide hole with an existing hole in the plate to show my colleague their relative sizes. The entire purpose of the next edit is to position the guide where we want to drill the second hole. An overly helpful inference could move a feature in the drawing of a plate we already own.

## A small loss I would welcome

There is a great deal in a drawing that I would be happy for the second program to forget. I may have constructed the position of the hole by drawing an elaborate series of lines, reflecting an early design about its center and eventually deciding to move the whole thing to make room for a screw. If I have settled on the position of the screw, I can give you two distances from the edges and save you a small history of my indecision.

In fact, you could have a considerably harder time moving the hole if I sent you all of it. Suppose that in my file the position of the hole depends on a line six steps back in that construction. You drag the hole. Nothing happens. The last thing you want to know is what I was thinking about when I put the line there. You have the screw in one hand, a ruler in the other, and you would like to move the hole two millimeters.

I am sympathetic to the person who opens a complicated file, traces the two circles and starts over. I might do the same thing. It is a fairly strong statement about the value I have given them in exchange for asking them to understand my construction.

What would I actually be sorry to lose? I could try an experiment while I still have both programs open. Change the width of one plate, shift the pin, change its diameter. For each of these edits ask me to point to something that should remain in place and something that ought to follow. I suspect that for a fair number of the construction lines I will have to sit down and do the edit myself before I can answer.

There are good reasons for tools to use different representations. A manufacturing machine does not need every feature of an artist's drawing program. A compact exchange format can make collaboration and reuse easier. The design problem is to preserve the relationships that matter to the next activity without requiring all tools to share the same internal model.

## The first change we disagree about

Now imagine my colleague and I have found an excellent way to exchange the locations of holes. We both have the same model on Monday morning. I am going to work on the thickness of the plate and my colleague is going to decide how to fasten it. We agree to put the two files together again at the end of the day.

By evening I have changed the thickness of the plate and my colleague has replaced the pin with a screw. There is a version of this exchange in which our software can give us reassuring news. Nobody changed the same dimension. Every edit has been brought back into my program and the centers of the holes agree perfectly.

The screw is too short.

![Both holes line up. The screw bottoms out at its head before its threads can reach the nut below the thicker plate.](scenes/063-b.svg)

I could certainly add a check for that particular relationship. I would have to decide how far the screw needed to go into the other part, what lay under its head, and what thicknesses my colleague had assumed when choosing it. If my colleague had chosen the screw by holding it against the old plate, it is possible that neither of our programs ever had that information to send.

There are two questions here that I would like to keep separate. One is how accurately we can transmit a relationship that somebody has taken the trouble to put into a model. The other is how two people discover that they have made decisions about the same thing. A poor answer to the first gives us a good reason to work on file formats. A perfect answer to the first still leaves me interested in what we say to each other on Monday afternoon.

An awkward consequence is that a tool doing an impeccable job of resolving conflicts may have less to show me than one that failed. When both of us change the same diameter, there is an obvious place to put a question. When I change the plate and my colleague changes the screw, the program has to know a little about what a screw is for even to suspect a question. A picture of the assembly cut through the axis of the screw would give the two of us a chance to notice the answer.

## Something to send with the file

For the colleague moving the pin I would send along a particularly small example of the work I expect us to do together. Move the pin two millimeters and show me what else moves. We can have a useful conversation about those two pictures even if neither of us knows the name the other program gives to the constraint.

I would ask my colleague to send one back. Here is the screw they would use if I made the plate twice as thick. Here is the smallest change in thickness that would make them choose a different one. I might decide it is worth keeping the thinner plate just to avoid the trouble of ordering the second screw.

A pair of examples is a rather poor substitute for the complete rule. If I infer that the screw should get twice as long whenever the plate gets twice as thick, I am likely to get into trouble fairly soon. But the example has told me that the thickness of the plate is somebody else's concern too. I now have a fairly good reason to make that dependence explicit in at least one of the programs.

What I would measure in trying this out is how much work it takes the second person to discover the first change they should call me about. I would count it a success if they could do that before I had finished making it.

A perfect overlay tells me a great deal about whether we can make the same thing today. Much of what I put into a design while working on it is my understanding of how it can change tomorrow. It takes at least one edit to begin to see how much of that arrived.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** I. Craft, mechanisms, and fabrication | **Candidate tags:** computer-science, participatory-design

Reading leads: CAD interoperability, geometry exchange formats, provenance, and end-to-end fabrication workflows. Inspect a specific STEP/STL/SVG transition with known lost properties. Distinct from 25: focus on handoffs and continuity across tools.

</details>
