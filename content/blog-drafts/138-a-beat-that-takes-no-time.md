# A Beat That Takes No Time

A director asks for a longer pause before a puppet bows. The animator inserts twelve frames. The director watches the cut and asks why the puppet has started ignoring its partner.

There are two puppets in this imaginary scene. The first extends a hand. The second looks at it, bows, then takes it. The hand has already begun to withdraw by the time the longer bow begins. The animator made exactly the requested edit to one track.

Try writing the direction again. Let the second puppet have a moment to look at the offered hand. Leave the hand there until the bow has begun.

The second version has a curious property. It specifies no duration. We could perform it in three seconds or in thirty. Yet it rules out a whole class of performances that satisfy the first instruction to the frame.

![The director delays the bow beyond the offered hand, then extends the hand until the bow has begun.](figures/138.svg)

The dotted line is the beginning of the bow. Look at what the other puppet is doing at that instant. I can make the last two bows identical down to the movement of a finger and still have a strong preference for one of them.

There is a small indulgence in my use of the word *moment*. If the hand appears and the bow begins a frame later, I have made a performance that meets one part of my instruction literally and does a rather poor job of giving the character a chance to consider the invitation. I could insist on a minimum number of frames. Or I could ask to see the character finish looking at the hand. I am moving from an instruction I can check with a ruler on the timeline to one about which the director and I might have a very good argument over lunch.

![The offered hand has gone by the time the second puppet bows.](scenes/138-a.svg)

## Borrowing somebody else's clock

When I think about how to represent expressive motion, I keep coming back to the little word *until*. It lets one character borrow a clock from another. If the first puppeteer is waiting for the second, a long pause can make the first character seem unusually patient. If both are following a fixed timeline, exactly the same long pause can break the scene.

A conventional timeline can hold any finished version of this performance. The difference appears when the director asks for another one. Which other keys should move with the bow? A system that only stores the last answer will have to recover an instruction the animator was ready to supply in ordinary language.

Try making the shorter version by hand. Select the beginning of the bow. Drag it to the left. Now several different operations are available to you.

You could take out a few frames while the puppet is looking at the hand. You could leave the look exactly as it is and begin turning the head toward the other puppet a little earlier. You could make the first puppet put the hand out sooner. These can look like elaborate ways of doing the same thing until someone takes an interest in where the puppet was looking before the hand appeared. Perhaps it had an excellent reason to finish reading a letter.

For the person operating the editor, it helps enormously to have a record of that reason. I could lock the last frame in which the puppet looks at the letter. I could also ask the system to keep the puppet's attention on the letter until it reaches the end of the page. The difference becomes interesting again as soon as the director decides to put one more line in the letter.

I don't think we will ever get a satisfactory account of all these relationships into the file. For quite a lot of them it would take me longer to explain why I made a decision than to make it again. But I would be delighted if the editor let me keep one of them when I have reason to believe I am going to be making that decision a great many times.

There is a question I would ask before moving any keys. If the bow begins *earlier* on the next take, should the hand withdraw earlier too?

I could make the computer maintain a fixed interval between the two events. That would be a good way of keeping two dancers in time with each other. For this particular scene I might prefer to leave the hand alone whenever possible. The first puppet is happy to wait. I have given the editor a condition it has to satisfy and considerable freedom about what to do the rest of the time.

## What the animator might want to give up

There is a very good objection to my interest in the word *until*. An animator might have put the hand exactly where they wanted it and be impressed by how diligently my new software undoes their work. The outstretched hand could be participating in a second interaction with a third character just outside the frame. The rest of the scene might have a much stronger claim on those twelve frames than the second puppet does.

For this reason I would like to be able to look at a motion I am about to edit in two different ways. Show me the movement I asked for with everything else in the scene left alone. Show me the least you think I need to change elsewhere to preserve the agreements I have already made. I might pick the first performance. I would have a very hard time knowing what I had given up if the editor always showed me the second.

![Let the first puppet wait. The same bow now acknowledges an outstretched hand.](scenes/138-b.svg)

I am also a little suspicious of the word *least*. Suppose I want the hand to stay out for twelve more frames. I could freeze the entire arm in place, with a fairly spectacular economy of effort. The director might be more satisfied if the arm moved continuously through those frames, beginning to tire a little or reaching farther to encourage the other character. The movement of the hand could be important to making it look as though the offer was still open. I have an exceptionally difficult time specifying a fixed position for something I described as staying there.

This is where a generative system could do something I would have a hard time doing on a conventional timeline. Give me five ways of waiting for somebody who seems to be taking an awfully long time to make up their mind. I can tell you with some precision where I want the wait to end. I might have very little to say about what to do in the meantime until you show me a possibility I like.

## The first thing that can't happen

I gave this essay a rather peculiar title. There is a beat in the scene which I can put in the script before I know how long any of the movements will take. In fact I could give the two puppets to two people, tell them to wait for one another at the appropriate moments and watch the timing develop between them. A strikingly precise part of the performance can survive a very substantial disagreement about the appropriate pace.

I would like an editor to be able to tell me when I have lost even that possibility. A particular performance may be too slow for the music, too fast for the actor, or almost right except for the last twelve frames. There are other instructions for which I could give the two puppeteers all the time in the world without getting through the scene.

Of course, I can write an unperformable scene this way too. Let the hand appear only after the bow begins. Let the bow begin only after the hand appears. Two polite puppets could wait all night.

There is a lovely opportunity for a motion editor here. Upon finding that circle, play the actors waiting for each other. Let the director point to the one who should lose patience first. Breaking a dependency in the software has just become a decision about character.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** Q. Writing motion | **Candidate tags:** computer-science, philosophy-of-science

Fictional direction exercise. The circular wait assumes strict precedence and no outside cue. “Until” constrains order while leaving duration and dramatic interpretation open.

</details>
