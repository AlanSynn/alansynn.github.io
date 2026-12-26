# The Work Between Two Tools

How would you show me that two design programs work well together?

I imagine one of us would draw a part in the first program, export it, open it in the second and check the dimensions. We might even bring it back and put the two drawings on top of each other. If the outlines agree closely enough, I would be quite comfortable sending the part to be cut.

I would be a little more careful about sending it to a colleague.

![Initially two holes coincide in projection. Moving the front hole to the right gives two possible results. The back hole follows, or stays in its original position.](figures/063.svg)

Imagine two plates on top of each other, with a pin through them. My colleague needs to move the pin a little to the right. In my drawing the holes share a center. Move one and the other follows. I have sent over a file that describes two circles, each with a very precisely specified center.

It would be reasonable to suggest that the second program look for concentric circles and restore the relationship. Now imagine that one plate is a drilling template. I have lined up a guide hole with an existing hole in the plate to show my colleague their relative sizes. The entire purpose of the next edit is to position the guide where we want to drill the second hole. An overly helpful inference could move a feature in the drawing of a plate we already own.

There are good reasons for tools to use different representations. A manufacturing machine does not need every feature of an artist's drawing program. A compact exchange format can make collaboration and reuse easier. The design problem is to preserve the relationships that matter to the next activity without requiring all tools to share the same internal model.

For the colleague moving the pin I would send along a particularly small example of the work I expect us to do together. Move the pin two millimeters and show me what else moves. We can have a useful conversation about those two pictures even if neither of us knows the name the other program gives to the constraint.

A perfect overlay tells me a great deal about whether we can make the same thing today. Much of what I put into a design while working on it is my understanding of how it can change tomorrow. It takes at least one edit to begin to see how much of that arrived.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** I. Craft, mechanisms, and fabrication | **Candidate tags:** computer-science, participatory-design

Reading leads: CAD interoperability, geometry exchange formats, provenance, and end-to-end fabrication workflows. Inspect a specific STEP/STL/SVG transition with known lost properties. Distinct from 25: focus on handoffs and continuity across tools.

</details>
