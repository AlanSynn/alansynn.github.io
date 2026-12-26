# Where the Method Ends

**Status:** English working draft | **Theme:** M. Research as a practice | **Candidate tags:** computer-science, academia

Where does the proposed method begin in a paper about turning a drawing into a working object? I want to know which drawing the method actually receives, which decisions the software makes, and what another person must do before the object is ready to use. Those boundaries help me understand the contribution before examining its performance.

Perhaps someone prepared the drawing by separating its movable parts. Perhaps a designer adjusted the generated mechanism. Perhaps a technician assembled the pieces using experience that the software could not provide. These activities can belong to a perfectly useful workflow. The contribution becomes clearer when we know which parts the method supports and which parts remain outside it.

As agents gain the ability to connect several tools, boundaries around methods may become harder to recognize. A system can obtain impressive results by calling a model, performing a search, asking for a correction, and passing its output to another program. We should understand what each part makes possible before attributing the entire result to the proposed component.

A useful account might identify where the method receives a drawing whose parts have already been separated, and where someone must resolve a conflict in the generated mechanism. The intervention may be a deliberate and valuable part of the design. Making it visible lets the reader understand whether the contribution concerns automation, authoring assistance, or the combination of both.

There is no requirement that an interesting system solve the entire problem. A carefully designed interface between two stages can be a significant contribution. Its value may depend on a skilled person continuing the work afterward.

Print the first drawing the artist made beside the first drawing the program accepted. Highlight everything that had to happen between the two. A single seam drawn across a shoulder can tell an algorithm where an arm ends, what moves with it, and which piece is supposed to hide the joint.

I would rather see a paper give that seam a full paragraph than bury it in a minute of setup time. I need to know whether I can draw one. More importantly, it might be the one idea in the paper I can take back to my own tool tomorrow.

## Editorial source notes

Reading leads: end-to-end system evaluation, human-in-the-loop workflows, and contribution attribution. Compare with the published MotionSmith workflow at each stage; avoid claiming unreported manual effort. Distinct from 04: focus on the scope of a single method.
