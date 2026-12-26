# The Tray That Moved First

Place a cup at the center of a tray. Move the tray ten centimeters to the left. Where should the robot put the cup back?

The question sounds needlessly difficult until I tell you that we are filling the cup at a dispenser before taking the tray to the cart. The center of the tray and the point under the nozzle happened to coincide in the demonstration. Moving the tray has separated two perfectly good answers.

![Top view. One cup position satisfies both constraints. After a shift the tray center and the point under the nozzle separate.](figures/155.svg)

It is a little embarrassing how much easier it is to answer this question when I see the two drawings than when I am asked to explain how I did the task. In the original scene there was no reason for me to choose a reference frame. I could have performed it a hundred times without having an opinion on the subject.

I think a useful demonstration interface could be built around the act of pulling coincidences apart. Let the operator drag the tray in a frozen copy of the scene. Show an outline of the cup traveling with it and another outline staying under the dispenser. Ask which version looks right. Then let the operator advance one step and ask again.

The interesting answer is a change of allegiance. Until filling is finished the cup belongs under the nozzle. Afterward it belongs to the tray. A single coordinate system for the whole demonstration makes one half of this task unnecessarily strange.

Even the two outlines are leading. Perhaps the operator would like to slide the whole tray back under the dispenser, a perfectly good solution that I eliminated by asking a question about the cup. I want to be able to reach into the drawing and move something the designer had no reason to think I would touch. Otherwise we risk obtaining very clean labels for an artificial disagreement.

There is a temptation to attach each segment to the nearest object. Bring the nozzle close to the rim and that may work beautifully. Raise the nozzle without changing where the liquid would land and see what happens. Distance is a convenient guess about a relationship. It is an awfully indirect way to describe what filling a cup means.

My favorite version of the exercise has no movement at all in the middle. The cup sits still while filling ends. An observer trying to cut the demonstration into actions by looking for a change in velocity could miss the moment at which the cup acquires a new address.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** S. Experiments with a second actor | **Candidate tags:** robotics, computer-science

Hypothetical reference-frame ambiguity in a planar scene. The cup's desired relation changes at a task event. No segmentation performance or real robot behavior is asserted.

</details>
