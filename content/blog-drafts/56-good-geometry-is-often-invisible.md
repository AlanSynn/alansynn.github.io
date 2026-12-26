# Good Geometry Is Often Invisible

Copy a square. In one file it is a sheet. In another it is two triangles whose edges touch perfectly along the diagonal but share no vertices. Put the same flat color on both. At this point I am willing to concede a tie.

Now lift one corner of one triangle on the diagonal. In one file the neighboring face has to come along. In the other I can open a crack without asking permission. The most important difference between the two squares was a piece of information about which points had to move together.

![A square divided diagonally before an edit. Pulling one end of the diagonal moves both triangles if the vertex is shared and opens a gap if the corners are separate.](figures/056.svg)

I find it helpful to imagine receiving both files from a very good generator. It has placed every point exactly where I asked it to. It may even have made a decision about the connection that I had forgotten to specify. Which file should I thank it for?

If I am making a single sheet of cloth, I would like to pull on one corner without having to find the other copy of that corner and pull on it too. An automatic repair that joins coincident vertices could save me considerable trouble. Now suppose the square is a pair of shutters that meet along a diagonal. The repair has sewn my window shut.

## The first movement I would ask for

There is a useful way to make the distinction precise. Ask both generators for a second pose. If we allow them to generate a new mesh from scratch, both may produce perfect pictures of the shutters opening. I still have no idea whether I can open them in the model they sent me yesterday.

Instead, give me yesterday's file and tell me what to select. Can I move the upper shutter while leaving the lower one alone? Can I close them and open them again? If I change the shape of one shutter, what ensures that the two edges will still meet when I close them?

The last request makes the problem more interesting. I may want the edges to move independently during the performance and to match during an edit to the design. Sharing a vertex and duplicating it each give me part of what I want. A tool that remembers how I intend to use the two edges could give me both.

A very good picture of the closed window can make all of this work invisible. I think the appropriate figure for a paper about that work might be the first few millimeters of opening it.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** H. Graphics, vision, and perception | **Candidate tags:** computer-science, robotics

Reading leads: mesh topology, subdivision surfaces, deformation and rigging, mesh repair for fabrication, and collision representations. Use one concrete operation and a documented failure rather than implying a universal best topology.

</details>
