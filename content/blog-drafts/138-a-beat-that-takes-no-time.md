# A Beat That Takes No Time

A director asks for a longer pause before a puppet bows. The animator inserts twelve frames. The director watches the cut and asks why the puppet has started ignoring its partner.

There are two puppets in this imaginary scene. The first extends a hand. The second looks at it, bows, then takes it. The hand has already begun to withdraw by the time the longer bow begins. The animator made exactly the requested edit to one track.

Try writing the direction again. Let the second puppet have a moment to look at the offered hand. Leave the hand there until the bow has begun.

The second version has a curious property. It specifies no duration. We could perform it in three seconds or in thirty. Yet it rules out a whole class of performances that satisfy the first instruction to the frame.

![The director delays the bow beyond the offered hand, then extends the hand until the bow has begun.](figures/138.svg)

The dotted line is the beginning of the bow. Look at what the other puppet is doing at that instant. I can make the last two bows identical down to the movement of a finger and still have a strong preference for one of them.

When I think about how to represent expressive motion, I keep coming back to the little word *until*. It lets one character borrow a clock from another. If the first puppeteer is waiting for the second, a long pause can make the first character seem unusually patient. If both are following a fixed timeline, exactly the same long pause can break the scene.

A conventional timeline can hold any finished version of this performance. The difference appears when the director asks for another one. Which other keys should move with the bow? A system that only stores the last answer will have to recover an instruction the animator was ready to supply in ordinary language.

There is a question I would ask before moving any keys. If the bow begins *earlier* on the next take, should the hand withdraw earlier too?

I could make the computer maintain a fixed interval between the two events. That would be a good way of keeping two dancers in time with each other. For this particular scene I might prefer to leave the hand alone whenever possible. The first puppet is happy to wait. I have given the editor a condition it has to satisfy and considerable freedom about what to do the rest of the time.

Of course, I can write an unperformable scene this way too. Let the hand appear only after the bow begins. Let the bow begin only after the hand appears. Two polite puppets could wait all night.

There is a lovely opportunity for a motion editor here. Upon finding that circle, play the actors waiting for each other. Let the director point to the one who should lose patience first. Breaking a dependency in the software has just become a decision about character.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** Q. Writing motion | **Candidate tags:** computer-science, philosophy-of-science

Fictional direction exercise. The circular wait assumes strict precedence and no outside cue. “Until” constrains order while leaving duration and dramatic interpretation open.

</details>
