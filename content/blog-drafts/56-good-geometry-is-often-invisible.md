# Good Geometry Is Often Invisible

Copy a square. In one file it is a sheet. In another it is two triangles whose edges touch perfectly along the diagonal but share no vertices. Put the same flat color on both. At this point I am willing to concede a tie.

Now lift one corner of one triangle on the diagonal. In one file the neighboring face has to come along. In the other I can open a crack without asking permission. The most important difference between the two squares was a piece of information about which points had to move together.

![A square divided diagonally before an edit. Pulling one end of the diagonal moves both triangles if the vertex is shared and opens a gap if the corners are separate.](figures/056.svg)

I find it helpful to imagine receiving both files from a good generator. It has placed every point exactly where I asked it to. It may even have made a decision about the connection that I had forgotten to specify. Which file should I thank it for?

If I am making a single sheet of cloth, I would like to pull on one corner without having to find the other copy of that corner and pull on it too. An automatic repair that joins coincident vertices could save me considerable trouble. Now suppose the square is a pair of shutters that meet along a diagonal. The repair has sewn my window shut.

![These shutters close to make a square. Welding the diagonal would seal the window.](scenes/056-a.svg)

## How many points are there?

Take one end of the diagonal. In a simple file I could give you a list of the four corners of the square, number them, and describe each triangle by three of those numbers. Two numbers will appear in both triangles. If you change the height stored beside one of those numbers, both triangles will be drawn using the new height.

I could also write down the three positions of each triangle separately. Give them six different numbers. For the moment two pairs of positions have exactly the same values. I have no numerical error for you to find. You could print the coordinates to as many decimal places as you liked and have a convincing case for eliminating two redundant entries.

This is where I find the word *redundant* interesting. If the only question we will ever ask is what positions to draw, there is indeed a shorter description. We might even keep a table of just the four different positions and let six corners refer to that table. As long as I can change the position of one corner without changing the other one that currently refers to the same place, I can have the economy of the first file and the freedom of the second.

In a surprisingly small example, I have acquired two different reasons to give something a name. I need a name for a place, and I need a name for the part of an object that happens to be there. Which of the two am I selecting when I click on a point?

Put a hinge on the window and the problem becomes a little more subtle. Two points along a hinge might stay in precisely the same place relative to each other through every movement I can make. If the only record of the hinge I had were a series of snapshots, I might be pleased to have discovered this property on my own. On the strength of that observation I might join the two surfaces all along the hinge. If I also ask for a smooth change in the direction of the surface across every joined edge, I may have lost the sharp fold that made the hinge useful.

## The first movement I would ask for

There is a useful way to make the distinction precise. Ask both generators for a second pose. If we allow them to generate a new mesh from scratch, both may produce perfect pictures of the shutters opening. I still have no idea whether I can open them in the model they sent me yesterday.

Instead, give me yesterday's file and tell me what to select. Can I move the upper shutter while leaving the lower one alone? Can I close them and open them again? If I change the shape of one shutter, what ensures that the two edges will still meet when I close them?

The last request makes the problem more interesting. I may want the edges to move independently during the performance and to match during an edit to the design. Sharing a vertex and duplicating it each give me part of what I want. A tool that remembers how I intend to use the two edges could give me both. Let me cut two shutters from a single drawing of a closed window. I can change the line of the cut once in that drawing and make two new pieces. I can also reach for one piece at a time once it has been cut.

## What a repair should preserve

Consider a less tidy example. Someone gives me a model of a hand. The fingertips are resting against the palm. I find two tiny gaps where consecutive pieces of the skin ought to meet. I also find a small distance between the tip of one finger and the surface below it. A procedure that joins everything within a chosen distance could repair the skin beautifully and make it extremely difficult to open the hand.

![The fingertip can leave the palm. A repair that closed every small gap could take that movement away.](scenes/056-b.svg)

The natural response is to choose a smaller distance or to learn from examples of hands. I would welcome the latter in particular. There is a great deal about a model of a hand that I should be able to infer without asking the artist. But suppose this one is a cast of a hand that will be made in porcelain. The connection between a fingertip and the palm might be precisely what allows a delicate part to survive being picked up. It is possible to understand the anatomy extremely well and still need to ask what is going to happen to the object.

I would like a repair tool to be able to give me a short account of what I would lose by accepting a proposed change. Before the repair you could lift this finger. After the repair you could print this part in one piece. In practice each of those claims needs conditions. A gap could remain elsewhere, the model might still be unsuitable for printing, and moving a finger well requires much more than separating it from the palm. But I suspect even the ability to show me two parts that can no longer be selected independently would change which repairs I accept.

There is a particularly nice consequence for a person collecting examples on which to evaluate a generator. Ask the artist for the model just before a difficult edit and just after it. In addition to the beautiful final object, we now have a record of one distinction that mattered. Could the same edit be made in a generated model? How much work would have to precede it? A person who has spent an afternoon separating two fingers might have a precise idea of what a substantial improvement looks like.

I expect this to become more important as it becomes easier to produce another plausible object. If I need a different picture every morning, yesterday's mesh may be of very little interest to me. If I have spent a month teaching yesterday's hand to play a little piece of music, I have a considerable investment in which finger is which.

A good picture of the closed window can make all of this work invisible. I think the appropriate figure for a paper about that work might be the first few millimeters of opening it.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** H. Graphics, vision, and perception | **Candidate tags:** computer-science, robotics

Reading leads: mesh topology, subdivision surfaces, deformation and rigging, mesh repair for fabrication, and collision representations. Use one concrete operation and a documented failure rather than implying a universal best topology.

</details>
