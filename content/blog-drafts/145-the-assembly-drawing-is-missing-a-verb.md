# The Assembly Drawing Is Missing a Verb

I study how to make things move. It took me some time to realize how much of that question I would still have to answer if everything I made was supposed to stand still.

Think of the first two links of a chain. Suppose I send you an exact drawing of the assembly and both of the finished rings. I can specify every dimension, even the position and orientation of each ring relative to the other. You can check all of them before we begin.

What are you going to do with the two rings?

![The second link can pass through the first before its ends are joined.](figures/145.svg)

I left out something important. In the process drawn here, at the time you need the second ring, it should still be a piece of open wire.

The usual drawing of the assembly is quite honest. The two finished parts can occupy the positions I have assigned them. What I have done is to give you the right geometry at the wrong time.

![The two closed rings come to rest against each other. Neither can pass through the other.](scenes/145-a.svg)

Suppose I know enough about you to send a piece of wire along with one finished ring. I should probably also tell you how wide an opening I have in mind. The gap I can barely see in a picture of the finished joint might be much smaller than the thickness of the other ring. You need a state of the second link that I would never accept in the finished chain.

I find this particularly amusing when I think about how I would implement a design program. I would be quite pleased with myself if I could ensure that a ring stayed closed while the designer dragged any part of it around. I would have preserved an important property of a ring. In order to explain how I made the thing on the screen I may now need to turn off a feature of my own program.

## Work backward for a moment

Suppose a design program asks which part I would like to remove first. In an assembly made of rigid pieces that can come apart intact, every successful removal is also an instruction for building it in reverse. The question gives the designer a way to supply useful information with a small gesture. Pull this pin. Slide out this plate.

For the chain I can pull all afternoon. To continue, the program has to let me undo *closing*. That means representing an earlier state of a part. A cut that ruins the wire might teach me how to recycle the piece and very little about how I could assemble it.

Even here I have been a little too generous to myself. Select the two ends of the joint and pull them apart on the screen. The wire springs open into a lovely arc. Which hand is holding the first link? Where do I put the tool that brings the ends back together? I have solved the most conspicuous geometric difficulty in my example. I still owe you a way to do the work.

## A chain of three

Add a link. Lay out three rings in a row, with the first and third quite separate and each passing through the middle one. I can begin with two finished rings, pass the open middle piece through both and close it. Or I can begin with a finished middle ring and close each of the outside pieces around it.

![Leave the middle link open, thread it through both outer rings, then close it.](scenes/145-b.svg)

This gives me a small optimization problem. If opening and closing links is expensive, I have a reason to do it once in the middle. If the two outer links are attached to the ends of heavy objects that I cannot bring together at my bench, I have a reason to value a different order. Even the choice of which parts arrive finished has become part of the design.

For the three links, I can even tell you which little bit of history to try to recover. Find out how the middle link was made. If it was delivered closed, I know something about the work somebody had to do on both sides of it without ever having seen either end. If it arrived open, I have lost that inference. An invoice for a single part might be more informative here than an exact model of all three.

Try extending the chain across a sheet of paper. Color a ring every time you plan to form it around a neighbor. Any two neighbors left uncolored are going to give us our original problem with the two closed rings. Under the generous assumption that I can form a ring around both neighbors at once wherever I please, coloring every second ring will do. For six links I cannot do better than three. Put a pencil mark under links one and two, three and four, five and six. Each of those separate pairs needs at least one colored ring.

I like this little argument because it lets me make a fairly sharp prediction about the amount of work in a drawing. I also know exactly how to make the prediction silly. Give me a machine that can build all six rings in place from the beginning. Nobody has to pick up an open link. I might have a very difficult time getting the material between the rings out of the way afterward. It would be an entirely different paper.

## What is the input to an assembly program?

Why does this matter to someone building a design tool? Suppose the system rejects my chain because it cannot find a path for the second ring. Give the same design to somebody who can form both links in place. They might be happy with the file. Give it to someone with two finished rings and they might appreciate the warning. I can improve the search for paths all afternoon without learning which answer to give.

In graphics I can ask whether a path exists between two configurations. In fabrication I may have to ask when the object I want to move comes into existence, and what I can still change about it at that time. I think this is one of the more interesting reasons to bring the two fields together.

If I were trying to learn how people assemble things by looking at videos, I would be inclined to begin by tracking the parts in the final object back through the frames. Now suppose the second link was bent while it was still attached to a very long roll of wire. How far back do I follow that roll? What do I call the bit of material that gets cut off and falls out of the picture? I can see it perfectly well in the video. My list of parts gives it no name.

It seems useful to let the person doing the work stop the film and say that *here* is the thing they were working on. It might include a length of wire they needed in order to get a grip on it. A system that made every finished link exactly as I drew it and delivered it a little too early would have saved me the trouble of cutting off that extra length. I would be standing there with a pair of pliers and nothing to hold on to.

The chain makes me reconsider what I mean when I tell somebody that a design is feasible. I used to find it natural to attach that word to the object. I am much more comfortable attaching it to a way of making the object. Those two links ought to come with at least one sentence about what they used to be.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** R. What a machine stores | **Candidate tags:** computer-science, education

Idealized disjoint rigid closed rings start separate. The open-wire and in-place alternatives change the allowed operations. Reversibility is assumed only for the removable rigid pieces in the second example.

</details>
