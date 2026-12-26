# The Tray That Moved First

Place a cup at the center of a tray. Move the tray ten centimeters to the left. Where should the robot put the cup back?

The question sounds needlessly difficult until I tell you that we are filling the cup at a dispenser before taking the tray to the cart. The center of the tray and the point under the nozzle happened to coincide in the demonstration. Moving the tray has separated two good answers.

![Top view. One cup position satisfies both constraints. After a shift the tray center and the point under the nozzle separate.](figures/155.svg)

It is a little embarrassing how much easier it is to answer this question when I see the two drawings than when I am asked to explain how I did the task. In the original scene there was no reason for me to choose a reference frame. I could have performed it a hundred times without having an opinion on the subject.

## A second demonstration can be as unhelpful as the first

Suppose I decide that asking questions of a person is expensive. Instead I collect more demonstrations. I move the entire serving station to the other side of the room. I use a different table. I invite somebody considerably taller than the first person to stand on the other side of it. The camera images have changed beyond recognition. If every person begins by putting the middle of the tray under the dispenser, the two outlines still fall on top of each other.

![Move the tray with the cup. The cup stays centered but misses the nozzle.](scenes/155-a.svg)

Here is a small piece of arithmetic I can use to decide whether to ask for another afternoon of demonstrations. Give me the horizontal positions of the nozzle, the center of the tray and the cup at the end of each reach. I subtract the first number from the third and put the result in one column. I subtract the second number from the third and put it in the next column. If the first two positions agree every time, my two columns have to agree for every reach, even the ones in which the person misses.

I can estimate the spread of those errors very accurately. I have learned practically nothing about which object the person was trying to line up with. I might actually lose the one demonstration I needed by asking somebody to tidy the table before I start recording.

This is a fairly uncomfortable thought for someone who believes in giving a person a natural way to teach a robot. The person doing an excellent job of setting up the task has removed a difficulty I need to see them resolve. I would like a way of getting it back without making a mess of the work.

I think a useful demonstration interface could be built around the act of pulling coincidences apart. Let the operator drag the tray in a frozen copy of the scene. Show an outline of the cup traveling with it and another outline staying under the dispenser. Ask which version looks right. Then let the operator advance one step and ask again.

The interesting answer is a change of allegiance. Until filling is finished the cup belongs under the nozzle. Afterward it belongs to the tray. A single coordinate system for the whole demonstration makes one half of this task unnecessarily strange.

Try moving the nozzle when the cup is half full. I want something different from the answer I gave you when the cup was empty. Stop the flow. Leave the cup where it is. Reach for a cloth. Suddenly an exercise I presented as a way of collecting a coordinate has supplied three intelligible answers, none of which is a position for the cup.

## Which thing am I allowed to move?

Even the two outlines are leading. Perhaps the operator would like to slide the whole tray back under the dispenser, a good solution that I eliminated by asking a question about the cup. I want to be able to reach into the drawing and move something the designer had no reason to think I would touch. Otherwise we risk obtaining very clean labels for an artificial disagreement.

There is a reason to let somebody do this in a copy of the scene. In a real demonstration a person can set the tray straight before I have even noticed that it was crooked. If I keep the picture from just before the correction, we can both make changes to it. I move the cup to solve the problem. You undo my change and move the tray. For once the difference between our accounts of the task is visible in the same picture.

I would keep both edits. Give the robot a second cup already sitting on the tray and run the exercise again. Moving the whole tray now means moving somebody else's drink. The first disagreement may turn out to have been about how many things we expected to be serving. It might also have been about how far we were willing to reach. I am much more optimistic about finding out when a person can show me an arrangement in which their answer changes.

![Line up the cup for a refill. Its new position is near the edge of the tray.](scenes/155-b.svg)

There is a temptation to attach each segment to the nearest object. Bring the nozzle close to the rim and that may work beautifully. Raise the nozzle without changing where the liquid would land and see what happens. Distance is a convenient guess about a relationship. It is an awfully indirect way to describe what filling a cup means.

One question I can ask of my own two outlines is whether the ten centimeters were necessary. Move the tray a millimeter and the two circles may be almost impossible to distinguish from the ordinary variation in where a person puts the cup. Move it too far and the cup under the nozzle is off the tray altogether. If I want a person to show me a preference, I had better leave both choices available.

## A sketch can have the same difficulty

In graphics I might ask an artist to draw the path of a hand reaching for a cup on a train. If the train has not left the station, a beautifully drawn curve in the picture gives me very little help once the train starts moving. Shall I keep the curve still with respect to the camera, the carriage or the table as it folds away? I can make all of these choices give exactly the right first picture.

I want to bring authoring tools and robot learning together. An artist working on the next shot can tell me, in considerable detail, which parts of a successful edit should survive a change to the scenery. A person teaching a robot can tell me what the next use of the cup will be. In both cases I have someone in the room who knows a great deal about the next scene. It seems perverse to spend the whole session making an increasingly faithful copy of the first one.

Even a little video editor with an instruction as simple as “keep these two things together from here on” would have to let that person choose *here*. To make a good guess about where to put the cut I would pay at least as much attention to the last drop coming out of the nozzle as to the path of the hand.

My favorite version of the exercise has no movement at all in the middle. The cup sits still while filling ends. An observer trying to cut the demonstration into actions by looking for a change in velocity could miss the moment at which the cup acquires a new address.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** S. Experiments with a second actor | **Candidate tags:** robotics, computer-science

Hypothetical reference-frame ambiguity in a planar scene. The cup's desired relation changes at a task event. No segmentation performance or real robot behavior is asserted.

</details>
