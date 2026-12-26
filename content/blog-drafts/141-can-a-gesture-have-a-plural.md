# Can a Gesture Have a Plural?

How many times did the puppet wave?

I can answer by counting reversals at the wrist. You can answer by counting the people who looked up. We might argue until we notice that the puppet waved three times at the same person, who finally turned around on the third.

![Three cycles of wrist motion occur during one greeting. The guest turns at the end of the third wave.](figures/141.svg)

Suppose I give an animator the curve in this drawing. It would be reasonable to give them a way to select the first wave, make it a little larger and apply the same change to the other two.

I would know what to do with that request if I were writing the editor. Locate the three pieces of the curve, put them in a group, and supply the group with a common scale. There are details to worry about. What happens near the elbow if the hand travels farther? Do I want the movement to take longer? But I have a fairly good idea of which things there are three of.

It becomes considerably more difficult to write the next feature.

I want an animation tool in which I can select the greeting. What should it highlight?

![The wrist waves three times before the guest turns to look.](scenes/141-a.svg)

With a recording already in hand I can mark a span and call it a greeting. The trouble begins when I ask the computer to make the puppet greet one more guest. Duplicating the marked span gives me three waves. Duplicating the reason for the span gives me a puppet that keeps waving until the new guest responds. The guest might already be looking.

## What do I get when I copy something?

I like to think about copying because I am comfortable with the idea that a computer can repeat an instruction and do something different each time. If I copy a formula down a spreadsheet, I am usually counting on it. The values in the next row will be different. Something about the relationship between the cells was worth preserving. A great deal of useful work went into deciding which references should travel with the formula and giving me a way to change my mind about them.

Now imagine a spreadsheet that lets me copy only the displayed numbers. I could still make any table I wanted. If you inspected a finished page, you might have considerable difficulty telling me which program I had used.

I suspect we have a similar difficulty in recognizing progress in tools for making movement. I could give you a beautiful movie of the puppet greeting each person who comes through a door. How would you know whether the animator got to say anything once?

There is a good economic reason to care. A production with a hundred guests is going to be expensive. The part that interests me more has to do with how someone gets an idea for a scene in the first place. Suppose I am trying to make the puppet a little too eager to be liked. I have a suspicion that it gives up much too easily. I want to change its behavior once and watch what happens with all the guests. I might find that what makes it look desperate is the attention it pays to the one guest who was already looking. I had no particular reason to spend time animating that encounter when I started.

In computer graphics we can give an object a persistent name even as it changes shape. I find the identity of an action harder to pin down. Sometimes a second movement is a new instance. Sometimes it is evidence that the first instance is still underway. The difference can depend on a person outside the drawing.

There is another difficulty. Imagine that the first guest is hard of hearing and the second is looking the other way. I may want the puppet to wave to the first guest and call out to the second. Now the second instance of my greeting contains no instance of the movement I copied.

## Where does the guest go in the file?

My first inclination would be to give the animator a little program with a stopping condition. Somewhere in the program I would have to answer a question about what counts as a response. Turning around is a reasonable first answer. Now have the guest turn to look at the clock over the puppet's head.

As an engineer I am tempted to go to considerable trouble to improve my estimate of where the guest is looking. As an animator I might want to keep the misunderstanding. It could be the whole joke. The audience knows about the clock. The puppet is delighted that at last somebody has noticed it. What I need to be able to edit is the point at which the puppet is satisfied. Giving every character access to my best estimate of what happened in the scene has taken away my ability to tell an ordinary story.

For a film I can draw that point myself. For an interactive piece I have a harder problem. A visitor may do something remarkably considerate, like wave back while looking down at a child. The child may be the one the puppet was greeting. Which of them gets to bring the movement to an end? I have gone from wanting a shortcut for repeating a curve to making a decision about how a family may play with a machine.

![A second guest looks up later. Which swing belongs to which greeting?](scenes/141-b.svg)

Consider a tiny experiment in authoring. Give an animator a response track for the guest and allow them to slide the moment of acknowledgment backward and forward. Ask which frames of the puppet they want the editor to regenerate. If the greeting ends earlier, does the puppet regain time for another action? Or should it fill the silence with a little embarrassment? Both are defensible. The answer tells the editor which event owns the time that has been freed.

An editor could get a good deal of this wrong and remain quite pleasant to use if it made one small concession. Let me pull a single performance out of the group. I might want to keep the second wave to the third guest exactly as it is, including an awkward movement of the elbow I have since learned to prevent. If I change how the puppet greets everybody tomorrow, show me what will happen to that elbow before I agree.

This is one of the reasons I am wary of demonstrations in which a person makes an entire film by describing an action in a sentence. I am impressed by the first result. I have very little idea of how much of the sentence will still be useful after I have made twenty quite particular decisions about it. By then I may have a much better understanding of what I meant by a greeting. I would hate to have to make the film over again to take advantage of it.

## Somebody outside the drawing

In this particular drawing I have made the listener almost invisible. Look for the vertical line on the right. That one mark is the entire performance of the other actor. Erase it and the mathematics of the wrist remains intact. Try to tell me whether the puppet had to try three times, or whether it is still trying.

I would try one more edit. Put the guest behind the puppet. If all three waves still look exactly right to the animator, I may have been wrong in my interpretation of the scene. Perhaps the puppet is rehearsing a greeting in front of a mirror. An editor that insists on finding someone to greet could make it remarkably difficult to draw a puppet practicing alone.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** Q. Writing motion | **Candidate tags:** computer-science, philosophy-of-science

Analytic example about units of action. The imagined response track and regeneration behavior are proposals. A decorative loop with no addressee would require a different unit.

</details>
