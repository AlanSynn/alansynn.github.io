# A Drawing of the Space You Need to Lose

One of the most expensive parts of a small machine can be the space I have to leave empty.

Suppose I put a screw at the bottom of a very narrow well. There is a shelf above it, and I am proud of how closely everything fits. I even remember to put the screwdriver into my model. It fits too.

![The straight driver fits when seated. The shelf blocks the same driver before its tip can enter the narrow well.](figures/149.svg)

Try to put the screwdriver back in after taking it out of the drawing. To get the tip into the well, the handle has to be higher than the shelf. There may be room to get the tool in at an angle in a different design. Here I am assuming that the well is close enough to the width of the shaft to keep it nearly vertical as it enters. The picture on the left is a possible configuration. How did I get there?

I could have put the shelf in last. This seems like a perfectly satisfactory answer until I ask why I used a screw. I may have wanted the owner to be able to take the part out again.

![With the tip already seated, the screwdriver clears the shelf.](scenes/149-a.svg)

## How high should I put the shelf?

I could put dimensions on this drawing and make a very persuasive case for raising the shelf. Say the straight tool is twelve centimeters long. The screw head is six centimeters below the opening. The thin part of the tool is long enough to reach it. With the tip on the screw I need a little more than six centimeters above the opening. To lower the tool straight in from above, I need room for all twelve above it at some point. Nine looks wonderfully generous in one of these drawings and wonderfully stupid in the other.

I should mention what my colleague in the next office might reasonably do with my beautiful calculation. Walk in with a short bit, an extension and a handle that come apart. Put the long thin piece in first. Connect the handle as soon as there is room. Ask me whether I still want to make the whole machine three centimeters taller.

Now I have a question for the colleague. Can I have the tool?

If this is a machine both of us will be working on in the lab, I might be happy to plan around a tool in the next office. If I am sending it to a hundred different schools, I have just acquired a fairly substantial interest in the contents of a classroom drawer. Increasing the height of the machine by three centimeters begins to look like a rather inexpensive way of sending a tool to every school.

Let me make one more ordinary change. Cut a hole in the shelf just large enough for the handle to come down through it. I can have the space back on either side. I can even use the shelf to help me find the screw.

Now put a book on the shelf. Before we begin, somebody has to know to move the book. A tiny circle that was the entire subject of a discussion about whether it was possible to assemble this machine has become something an owner might like to see in a photograph in the manual. I like the idea that some of the instructions for repair could come from exactly the drawings we needed to convince ourselves repair was possible.

## A part with an expiration date

For a digital model I would add a peculiar kind of part. It has the shape of the space occupied by the driver through one feasible approach, turn and withdrawal. It appears during installation and disappears before the finished product is shown. Two such spaces belonging to different operations can overlap freely if the operations happen at different times.

Drawing the union of every possible approach would make the design unnecessarily large. Reserving just the final position would let the shelf slip back in. Choosing a single route through space is a design decision with consequences for the order of work.

There is an operation I would like to be able to perform on this kind of drawing. Pick two parts that overlap and ask the software to tell me which has to come first. If the shelf gets in the way of the screwdriver, make me install the screw before the shelf. If the shelf has a similar screw of its own, put its drawing in as well.

Suppose the second screwdriver has to pass through the first part. Either part by itself is easy to put in. Finish either job and I can no longer do the other. A picture of two beautifully separated screws gives me almost no intuition about the problem. Two long translucent shapes passing through the wrong pieces of wood would make a remarkably good argument for turning one screw around.

Even this little exercise makes an assumption that I might be happy to give up. Why do I have to finish either job? I could start both screws, leave the parts loose, swing them into place and reach the handles for the last quarter turn. Now the parts themselves occupy space they will eventually vacate. The more I think about a useful assembly drawing, the closer I get to wanting a movie that I can stop and edit.

![Outside the well the same driver has nowhere to rise. Its shaft meets the wall.](scenes/149-b.svg)

## What did the smaller design cost?

I find the time at which I can release that space interesting. If I need the screwdriver only to remove a temporary fixture, I can fill the space immediately afterward. If the owner needs it once a year, I have to keep it available for the life of the product or give them a reasonable way to clear it.

One of the more seductive things I can ask a computer to do is pack a collection of parts into the smallest possible volume. Every successful step is visible. I can watch the empty spaces disappear. If I have forgotten to include the person who has to reach into the box, the program is going to be especially good at removing exactly the parts of the box I should have fought to keep.

I could always deal with this by reserving a generous amount of room around every fastener. But I have a reason to care about which few places need that room. Imagine a little mechanical theater that I want to carry on an airplane. The difference between a machine I can put in my bag and one I have to ship may come down to one of those decisions. If I can use the space of the removable stage to get at every screw, a single operation can buy me a great deal of compactness.

There is a pleasant design question here for anyone working on repair. Which part of this machine would I be willing to make unusually easy to remove if getting that part out of the way made everything else accessible? A drawing that showed me where the tools have to go would give me some reason to choose the stage. A picture of the assembled machine might persuade me to spend an afternoon designing a clever new fastener.

An animation of the assembly could end with a beautifully compact object. To evaluate the design, I might ask for one more movement in the film. Start with the finished object, leave the shelf where the customer found it, and show me how to get the first screw out.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** R. What a machine stores | **Candidate tags:** computer-science, robotics

Hypothetical clearance problem for a specified straight tool. Alternative tools or removing the shelf change the feasible paths. The reserved volume covers a chosen collision-free motion, with no claim of minimality.

</details>
