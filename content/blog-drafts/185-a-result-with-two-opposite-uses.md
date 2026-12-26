# A Result with Two Opposite Uses

A pen plotter takes a corner too quickly and rounds it. An engineer finds a setting that removes the effect. An illustrator asks for the old setting back.

I find the request easy to sympathize with and surprisingly difficult to honor. Did the illustrator like rounded corners? Did they like the fact that a faster movement produced a softer corner? Would a uniform fillet of the same radius do? The answer matters the moment the engineer replaces the motor.

![An old pen rounds fast strokes more than slow ones. Repair keeps both corners square. A fixed arc rounds them equally.](figures/185.svg)

Here are two gifts we could send the illustrator. One is a perfect tracing of a favorite old drawing. The other is an inaccurate machine with the old relationship between speed and rounding. There are circumstances in which I would take the first. If I have a drawing to make tomorrow and do not yet know what it looks like, I may have a better use for the second.

Look at the bottom row alone. I can adjust the radius in the last column until it looks as close to the first as I please. Now look up. I have made the slow stroke wrong. The missing feature is easiest to see in a pair of drawings, one of which the illustrator may never have intended to keep.

![The pen begins turning before the intended corner. Its ink never reaches the intersection.](scenes/185-a.svg)

## A third stroke

The illustrator could make my job much easier by putting a third stroke between the two rows. Go around the corner a little faster than in the first drawing and a little slower than in the second. Before I let the new machine draw the line, I would ask the illustrator to show me roughly where they expect it to go.

I can build two controls that agree exactly on both pictures and disagree about the third one. I could let the pen gradually cut farther into the corner as the speed increases. I could keep it close to the square until a particular speed and then let it take a much larger shortcut. The second one might be ideal for a person who wants to change back and forth between two kinds of corners. I suspect I would have a hard time with it if I were trying to make a sequence of corners that got a little softer each time.

There is a reason I care about asking the illustrator to make a prediction. I could have a good account of what the old pen did at every speed. It might take the illustrator only two attempts to show me that the range I spent most of my time trying to get right was one they always avoided.

Perhaps they have drawn a small mark on a dial. Up to the mark they know exactly how far the pen will go. Just past the mark it begins to surprise them. If I have to give them back only one of these behaviors I might be very tempted to give them the first. It would be a good idea to find out which side of the mark most of their drawings came from.

## Can I improve the machine and keep the mistake?

The engineer's analysis of the defect has suddenly become very valuable. It may let us reproduce a particular response without keeping every other defect in the old machine. A careful account should even help us discover where the imitation ends. Perhaps corners made just after a reversal have a peculiar shape the new control cannot reproduce.

I have a preference for working with the engineer who knows how to get rid of the rounding. If the next illustrator wants the stroke to get sharper as they speed up, I would like to know which part of our machine has been making that decision for them. A better model of the defect gives the artist a choice that even the original machine could never offer.

This is something I find especially exciting about working with a computer. In a mechanical system I might have to change the way the machine moves in order to change the shape of a line. In software I can take the speed the artist asked for, use it to decide how to draw the corner and send the result to an accurate machine running at a speed of my choosing.

I have separated two properties of the original activity. There are good practical reasons to do so. If the artist has to produce a hundred copies of the same picture, we could take the time to decide on each corner once and then make the copies as quickly as we can reproduce the line.

There is also a good reason why the illustrator might tell me the result feels wrong. The speed at which the pen goes around a corner may be the reason they know how to choose the next speed. I have let them specify an input that used to be something they could watch. A pair of drawings that makes my new machine look successful might come from a process the illustrator no longer knows how to use.

![On the corrected machine the pen reaches the corner before changing direction.](scenes/185-b.svg)

I would try one more comparison before accepting the replacement. Give the illustrator a drawing they haven't made before and a reason to adjust the corner while the machine is working. Can they begin a line, see what happens and decide what to do at the next turn? When they stop, I would like to know which of their decisions had to be made earlier than they expected.

## When does a mistake become a feature?

There is a small political question here too. Who is entitled to say that the repair is complete? The engineer can establish that the new machine follows commands more closely. The illustrator can establish that a useful command has disappeared from the repertoire, even though nobody had ever put it in the manual.

I don't think an engineer should have to ask every user before correcting every error in a machine. Someone who is going to cut pieces along the plotted lines may have a good reason to expect the corners to come out square at every speed. It would be a strange version of respect for the illustrator to give that person a part that doesn't fit.

But look at the choice we have given the person opening an old drawing. They can send exactly the commands they saved to a machine that now understands them differently. Or they can keep a machine in the corner of the room that we have gone to a lot of trouble to make unnecessary.

The person who can show us the third stroke may be able to give us another option. Record a small collection of movements, the lines that came out of them and the changes the illustrator knew how to make. Let us keep a description of the response with the drawing. I don't have to decide today how faithfully I will be able to reproduce every aspect of the old machine. I do have to decide whether I want the next engineer to be able to see what the repair cost someone.

To me this is one of the strongest arguments for trying to understand an error even after we have learned to remove it. The same result that tells me how to make a plotter follow my instructions more accurately can tell me how a person acquired a new way of giving instructions.

I would ship the accurate setting. I would also give the old behavior a name while there is still somebody around who can show me how to use it.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** W. What survives an explanation | **Candidate tags:** philosophy-of-science, ethics

Hypothetical plotter with a chosen speed-dependent error. The preference, interaction and proposed response model are fictional. No specific machine behavior is claimed.

</details>
