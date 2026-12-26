# The Part You Never See

A photograph shows the front of a cabinet. The reconstruction gives it a beautiful wooden back. A second reconstruction leaves it open so that cables can pass through. Both reproduce the photograph.

![The back panel slides away. From the front the closed cabinet still looks complete.](scenes/049-a.svg)

If the cabinet has doors, a surprisingly good answer to the question of what is behind them may be to ask me to open one. I find this interesting because much of the excitement about a system that can generate the back of an object from a single image comes from how little it needs to ask of me.

There are circumstances in which I would happily let the system finish the cabinet. Suppose I am making a game and need a cabinet against a wall. A player may eventually move it to the center of the room. At that point I need a back that belongs in the same game as the front. The person who photographed the cabinet might have no particular authority over what goes there.

![The same closed cabinet seen from the front, then two possible rear views, one with a solid back and one with access for a cable.](figures/049.svg)

Now suppose I liked the cabinet enough to buy it and want to know whether I can run a cable through the back. The plug is molded onto the cable, so I need to know whether I can get the plug through too. I am asking a question about one piece of furniture. A system could improve its prediction about cabinets in general every year and still disappoint me on the afternoon this one arrives.

## How often would I be right?

It would be unfair to dismiss the second problem as impossible. Suppose that in a collection of a thousand cabinets there are nine hundred with a solid back. I can do surprisingly well on a test of what is behind the doors by always adding a back. It would be much more interesting if a program looking at the front could recognize the particular series of furniture this belonged to, pick up a detail about the hinges, and tell the two versions apart. There is a great deal of information about the world in the regularities of how people make things.

But imagine that a carpenter buys fifty pairs of identical cabinets and makes an opening in one of each pair. We photograph the fronts before the carpenter decides which ones to cut. What would we like our good program to do now?

As an engineer I would be delighted to have this collection. In a typical evaluation I might spend most of my time examining the failures, trying to understand which cues a better system could have used. Here I know something about when the information I am looking for entered the world. It arrived after the exposure. I can ask a fairly clean question about the relationship between the evidence supplied to a system and the confidence with which it will complete an object.

In fact, look at the two drawings of the back again. In neither drawing have I bothered to put in the little opening the carpenter might have made. If I give the system a choice of two models, the one with most of its back intact may be a good answer to every question on my test. A small hole would affect very little of the surface area and very few of the pixels of a photograph taken from across the room. It happens to be the entire reason I asked for the reconstruction.

![The cord is thin enough for the opening. Try getting the molded plug through it.](scenes/049-b.svg)

## The view I would pay for

Allow me one more photograph. Where would I take it?

For the exhibition I might get down on my knees and photograph the bottom of the cabinet from behind. For the game I would be inclined to step back. I might spend the photograph on a view of the room, particularly if I wanted to understand what belonged beside the cabinet and how the finish should look under the light from the window.

There is an interesting research problem here once the cost of acquiring another observation becomes part of the problem. A request for the back of the cabinet sounds inexpensive until I tell you it is already against the wall, full of books. If I tell you the diameter of the plug, somebody with a ruler and access to the inside may be able to answer my question without moving anything. If the books have yet to arrive, the very same question could save the two of us a considerable amount of work later in the day.

What would count as progress in such a system? Given a collection of objects, I could give several methods the same number of additional photographs and measure the quality of the reconstructions they produced. I would learn something about the ability to select informative views. I would also be interested in a version in which the person doing the photographing can decline a request, offer a different observation, or explain what they need the model for. A method could come away with a less complete cabinet and a much better answer about the plug.

## When the answer changes its status

What I worry about is how easily the second use can follow the first. Imagine that I save the cabinet in a shared library. Six months from now a colleague opens it to plan the wiring for an exhibition. They have a beautiful view of the back. They have no idea that I never did.

I would like to be able to select a surface and see the photograph that justified putting it there. Some selections would take me to a drawing, a dimension supplied by a carpenter, or a choice I made for the game. For others, the most useful response would be an invitation to take a picture.

Even that interface has a weakness. A photograph of a wooden panel can establish that I saw a panel. It tells me remarkably little about how firmly the panel is attached. Suppose my colleague wants to hang a small monitor inside the cabinet. They could select the surface, follow the link to the photograph and be reasonably impressed with the care I took to document my work. I have made it easier to discover one kind of invention while leaving another entirely up to them.

I think I would find the distinction easiest to understand if I were allowed to disagree with the model. Give me a way to take the panel off and ask which of the photographs would now be wrong. If every available view remains the same, I have learned something. If only one changes, I have a good idea where to begin looking. We could do this even for a part of a model for which nobody thought to leave a note.

There are limits to what follows from such an exercise. The carpenter might have told me in person how the panel was fixed. A panel could be structurally necessary in a way I cannot see by comparing pictures. But I would be interested in a reconstruction system that was as good at finding a consequential alteration consistent with all the photographs as it was at producing its favorite answer. On the afternoon I spend planning an exhibition, its second best cabinet may tell me more about where to spend my time than its first.

A complete model can save a colleague the trouble of drawing the cabinet again. It should also give them a way to discover which door they still need to open.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** H. Graphics, vision, and perception | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: inverse graphics, visual hulls, uncertainty in single-view reconstruction, and shape completion. Use a specific example with known hidden geometry and multiple plausible completions; avoid conflating ambiguity with model error.

</details>
