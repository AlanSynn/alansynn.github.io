# A Limit Is Part of the Result

Imagine a reviewer showing me a beautifully simple mechanism that beats the bound in my paper. Then I notice the table. The device leans on a guide cut into the tabletop, and my count included every guide the designer had to supply.

The first question I would have to answer is a slightly embarrassing one. What was I hoping to accomplish by counting the parts?

![Looking along the table edge reveals a guide built into the bench. Only the blue slider travels.](scenes/101-a.svg)

Suppose I want a small block to slide back and forth in a straight line. For simplicity, I can put two rails on a table. Let's count the parts I would have to bring to the workshop with me.

![A slider can move between two rails or in a groove already cut into a table.](figures/101.svg)

If I want you to be able to build the same thing at home, I should probably send you the rails. If I want thirty students to make thirty different things at thirty identical workbenches that already have a groove, it would be silly to make the students install sixty rails. The number of moving parts, incidentally, is one in either case.

Which of these problems did my reviewer solve?

A person reviewing my paper might reasonably object that I changed the problem. I agree. What I find interesting is that to tell you exactly how the problem changed, I have to tell you something I might never have thought to put in the paper. Who is going to own the table? How many times do they intend to use it? And which parts do I expect them to be willing to make?

In the drawing I have counted the two rails separately. I could join them with a piece of wood at the end and cut the whole thing out of a single sheet. Would you give me credit for getting rid of a part?

If I were trying to make the assembly easier for a child, I would take that improvement seriously. Keeping two rails parallel while attaching them may be the most difficult part of the activity. If I were trying to reduce the amount of material the children use, the piece of wood I added has moved me in the wrong direction.

It is possible to be very precise about the minimum number of parts and to have only a vague idea of how that number came to be important.

## Three reasons I could have stopped at five

There is a temptation in computer science to describe the difficulty of a problem in terms of how well the best program we wrote to solve it did. If my program fails to find a mechanism with fewer than five parts, even after days of computation, I might be reluctant to spend my afternoon looking for one by hand. I would still be interested in a paper by someone who did.

There is an intermediate case that I find particularly easy to misread. My program might work by trying every combination of parts in a library. It finishes. It tells me there is no combination of four parts that works. We can go through the code together and agree that every combination has been examined.

How did I decide what goes in the library?

For example, I might let you attach a rod at either end and at one of five holes along its length. Try to attach it halfway between two adjacent holes. To the person with the rod and a drill this is a small change. To my program you have introduced an object it has never considered. A complete answer to the question I asked the computer can be an incomplete answer to the question we thought we were asking about rods.

![A pencil marks a possible new joint in the wood halfway between two of the five holes the search was allowed to use.](scenes/101-b.svg)

I would still use this program if I were putting together a kit of parts for a class. In fact, if the only place an extra hole helps is halfway between the third and fourth holes, I have learned something specific about what to put in the next kit.

Now compare both of these results with a geometric argument. A rigid rod of fixed length has one end attached to a fixed point in the plane. The other end has to stay the same distance from that point. Could it pass through three distinct positions on a straight line? A circle intersects that line at most twice. You can give me any length you like and as many places as you like to put the fixed point. I still cannot give you those three positions with this arrangement.

This last argument only rules out the single rod. I would need an argument that covered every arrangement of four parts before I gave up looking for one altogether. I think the assumptions of such a proof would be particularly interesting to someone who makes things. Each condition I have to impose to make my argument work is a condition a designer might consider changing.

## How straight did the line need to be?

There is a practical objection to my little proof. Give me a very long rod and a short enough distance to travel and you may find it difficult to tell by looking that the movement is curved.

I can make that objection precise too. Draw a circle and a straight segment joining two points on it. Move the two points farther apart until they are opposite each other. The gap between the middle of the segment and the shorter arc grows. Keep the length of the segment fixed and increase the radius instead. That gap shrinks. If you tell me how far the block has to travel and how much departure from a straight path you can accept, we can start arguing about whether we have room for the rod.

We have just gone from a construction that was impossible to one that may be too big to fit on a desk. The proof is still true. It helped us find the part of the problem on which it was worth being more precise.

This changes how I would use the result in a design tool. I can write a program that accepts a desired motion, searches for a mechanism and reports that it failed. Or I can try to give the maker some of what I learned trying to build the program. At this size the arc misses the middle of your line by this much. Move the pivot farther away and watch what happens to the gap. Perhaps they will accept an error I would have spent a week trying to remove. Perhaps they need the movement to be straight because another piece will get stuck if it isn't.

In that last case I want to know what the other piece does. There may already be something in the object whose only job is to slide back and forth in a straight line. We could attach the block to it.

For the same reason I want to go back to the table. Who decided that my table had to be flat? I may have been trying hard to simplify a mechanism because it is expensive to make a hundred of them. I can afford to make a complicated table if I only have to make it once.

This changes my answer to the question I started with. I wanted to know what a person would have to supply to make a movement possible. I counted how many pieces I could see. I would like to be able to tell my reviewer exactly why the original result holds and still ask for permission to put a picture of the table in my next talk.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** M. Research as a practice | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: Pareto trade-offs, robustness regions, mechanism synthesis, and formal bounds. Use a documented trade-off with a specified scope; do not confuse observed saturation with an impossibility result.

</details>
