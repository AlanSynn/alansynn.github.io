# How Much Hesitation Can Clay Remember?

How much could I learn about the way you made something if I could measure every point on its surface perfectly?

I am asking for an unreasonable amount of information because it lets me set aside an answer that comes very naturally to me as an engineer. I cannot blame the resolution of the scanner. I have to think about what happened to the evidence before I got there.

Try a deliberately simple model. A strip of imaginary material records the deepest push it has ever received at each point. A shallow pass followed by a deep one leaves exactly the same strip as the deep pass alone. The order of those two passes disappears too.

![A shallow push disappears under a deeper push in a model that retains only maximum depth.](figures/147.svg)

The left side of the drawing is a history of how far a tool went into the material at the center of the mark. On the right I am looking across the finished surface. Once the tool comes out, the two surfaces have identical dents. For a tool of fixed shape pressed in the same place, the entire first impression fits inside the second one.

If I move the scanner a step back in the process, I have a different experiment. Take one scan between the two pushes. Now I can put a lower bound on how many times somebody changed the surface, provided I also know what it looked like at the beginning. Even that middle picture leaves room for a lifetime of practice before the first mark I managed to see.

![A shallow impression stays after the tool lifts. The next push erases its outline.](scenes/147-a.svg)

There is something a little disturbing about how much of a history I can put into the blank space in that drawing. Choose any time before the last push. I can add a very delicate impression there. I can put in ten of them. I can spend most of the afternoon practicing on precisely the place where I know the deep mark is going to go. In the simple material I have invented for this exercise, there is no upper bound on the number of trials I can hide this way.

## Looking for a trace

Real clay gives us some excellent reasons to object to my drawing. Material can move out of the way and collect at an edge. A second push may move that edge again. A mark just outside the region covered by my tool could be very useful evidence. Somebody who knows a particular clay might take one look at a ridge I have ignored and tell me which way the tool was traveling.

I would be delighted to learn that. It gives me a much better question to ask of a reconstruction method. Can I give you two actual ways of making an object and ask you to find the part of the surface on which they leave different predictions? If you show me the ridge, I know something about the material that I did not know when I asked you to guess how many times I touched it.

There is a difference even within my rather uncooperative model. Move the first push a little to the left. Part of its edge might now survive the second push. What would I have to learn about the shape of the tool in order to recognize that little shoulder as evidence of a second action? If you let me choose a new tool with two bumps on it, I can do a persuasive job of making the two marks in one motion.

Every time I add a freedom to my description of how people make things, I give myself another way to account for the same object. This is an inconvenient property for a research program that hopes to learn a great variety of techniques from a collection of finished things.

If my goal is to reproduce the strip, that is wonderful news. I can throw out work. If my goal is to teach a student how the sculptor approached a difficult shape, I have just discarded the tentative pass that may have mattered most. It could have been how the sculptor found the right depth.

## Giving a student the shortest explanation

Suppose you ask me to make a tutorial from a scan. I fit a set of movements to the surface and charge a small amount for every movement I use. I have a sensible reason for doing this. I would prefer to avoid the infinitely many stories about an afternoon of practice, and I would like the student to be able to finish the project in an afternoon of their own.

Here is what happens to the first mark. My program is prepared to keep it exactly to the extent that it does something the next mark leaves visible. Imagine a wonderful teacher who can arrange each exercise so the student gets to try it on the work itself, in a place they will later be able to cover up. I have designed an algorithm that is exceptionally good at removing this teacher's contribution.

![Skip the first push entirely. The final impression is identical.](scenes/147-b.svg)

I might be able to make a good tutorial by running part of that algorithm backward. Start with the deep mark. Find a set of shallow pushes that will fit entirely inside it. Let a student try one, look at the mark from the side, and decide whether the next one should go deeper. If the student is worried about ruining the piece, I have a geometric reason to recommend this particular place to start. I would have to go back to the real material and find out how far that reassurance can be trusted.

There is a moment in this exercise where I have to be honest about a word. The sequence I just made is an invention. It could be an excellent piece of teaching. Label it a recovery of the artist's process and I have given a very attractive account of an event for which I have no evidence.

There is another problem with calling the first pass tentative. Even if I had a film of the two movements, I could be watching a sculptor who knew exactly what they were going to do and was checking the material. I have gone rather quickly from a property of the surface to a history of movement and then to a person's state of mind.

These are three of the questions I am interested in when I work on tools for making things. How accurately can we reproduce the object? How did the person make it? What did they learn while they were making it? In a successful project I might be able to show a beautiful answer to the first question and have almost nothing to say about the last one.

I would probably start the conversation by asking the maker what they would do on the next piece if I delivered the first impression already made. Perhaps they would thank me. Perhaps the whole point of that impression was to feel how much resistance there was today. In that case giving them the right intermediate shape might deprive them of the information they needed to make the next one.

I would still like the reconstruction program to give me two histories. If both explain the object equally well, their first disagreement tells me where to point the camera in the next session. And now I know where in the film I want to stop and ask the maker a question.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** R. What a machine stores | **Candidate tags:** computer-science, philosophy-of-science

The strip is defined by a pointwise maximum over pushes. It abstracts away relaxation, displacement and all material physics. Multiple histories follow analytically for that model only.

</details>
