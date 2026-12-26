# Can a Gesture Have a Plural?

How many times did the puppet wave?

I can answer by counting reversals at the wrist. You can answer by counting the people who looked up. We might argue until we notice that the puppet waved three times at the same person, who finally turned around on the third.

![Three cycles of wrist motion occur during one greeting. The guest turns at the end of the third wave.](figures/141.svg)

Suppose I give an animator the curve in this drawing. It would be reasonable to give them a way to select the first wave, make it a little larger and apply the same change to the other two.

I want an animation tool in which I can select the greeting. What should it highlight?

With a recording already in hand I can mark a span and call it a greeting. The trouble begins when I ask the computer to make the puppet greet one more guest. Duplicating the marked span gives me three waves. Duplicating the reason for the span gives me a puppet that keeps waving until the new guest responds. The guest might already be looking.

In computer graphics we can give an object a persistent name even as it changes shape. I find the identity of an action harder to pin down. Sometimes a second movement is a new instance. Sometimes it is evidence that the first instance is still underway. The difference can depend on a person outside the drawing.

There is another difficulty. Imagine that the first guest is hard of hearing and the second is looking the other way. I may want the puppet to wave to the first guest and call out to the second. Now the second instance of my greeting contains no instance of the movement I copied.

Consider a tiny experiment in authoring. Give an animator a response track for the guest and allow them to slide the moment of acknowledgment backward and forward. Ask which frames of the puppet they want the editor to regenerate. If the greeting ends earlier, does the puppet regain time for another action? Or should it fill the silence with a little embarrassment? Both are defensible. The answer tells the editor which event owns the time that has been freed.

I would try one more edit. Put the guest behind the puppet. If all three waves still look exactly right to the animator, I may have been wrong in my interpretation of the scene. Perhaps the puppet is rehearsing a greeting in front of a mirror. An editor that insists on finding someone to greet could make it remarkably difficult to draw a puppet practicing alone.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** Q. Writing motion | **Candidate tags:** computer-science, philosophy-of-science

Analytic example about units of action. The imagined response track and regeneration behavior are proposals. A decorative loop with no addressee would require a different unit.

</details>
