# When the Model and the Object Disagree

Imagine finding a pencil note on the drawing. “Take another half millimeter off this edge.” Did the maker discover that the drawing was wrong, compensate for one oversized neighbor, or make room for paint that will go on every copy?

If I am trying to bring a digital model up to date, all three explanations lead me to do more or less the same thing. I measure the edge, change the dimension in the drawing and save the file. A comparison of the model with the object on the table will tell me that I have done a good job.

Now somebody orders a second one.

| Why I sanded the edge | What I would do for the next copy |
| --- | --- |
| Error in the drawing | Correct the drawing |
| One oversized neighbor | Try the new pair together |
| Room for paint | Check which surfaces get painted |

The part that interests me is how little I would learn by measuring the first object again. I could scan the entire assembly, down to the last mark I made with the sandpaper. I still need to know something about an object that does not exist yet. Will it be painted? Will it have to fit the old neighbor?

## An inconvenient success

Let the part in the drawing be a little wooden door. The opening in the first cabinet is half a millimeter narrower than we intended. When the door sticks, somebody takes a plane to it. Now I come along, measure the door and the opening and enter the two new widths into our model.

![A pass with the plane shortens this door. Does the next cabinet need the same repair?](scenes/062-a.svg)

There is a pleasant surprise waiting for me. The relationship between the two dimensions looks perfect. I have a good account of the clearance on each side of the door. I can send you a drawing of this particular cabinet, down to the gap around the door, with considerably more confidence than I could have before.

Suppose our program can also generate a row of cabinets of different widths. I have two fairly natural ways of telling it how to size the doors. In one I tell it how much smaller to make each door than the opening it belongs to. In the other I let it use the old rule and ask it to take an extra half millimeter off every door. If the program is going to work from the *measured* openings, the second instruction pays twice for a problem I have already taken care of.

I find this much easier to see in a piece of wood than in the file. Somebody can give me a door and ask me to make it narrower. My first question will probably be whether they have brought the cabinet. In a program I can select a dimension, type a number and propagate the correction through an entire family of objects before I have had occasion to ask which cabinet we were talking about.

There is an especially confusing repair in the last row of the table. I can take half a millimeter off a door, apply a finish and arrive back at almost the width I started with. If you ask me for a drawing of the finished door, I might send you the first one. If you ask for a drawing to give the person cutting the wood, I hope I remember to send you the second.

![The finish builds the edge back up. The finished width can conceal the earlier cut.](scenes/062-b.svg)

In this case somebody trying to reconcile the file and the finished piece would see them agree and have no reason at all to go looking for the missing instruction. The moment of disagreement was a particularly good time to take a measurement.

## Which way should an update travel?

A useful update could preserve the nominal dimension and record the measured dimension of the actual part. The nominal dimension may still be appropriate for future copies made under different conditions. The measured one may be necessary for fitting a new component to this particular object. Replacing one value with the other would discard a distinction the maker needs.

There is a reason I hesitate to put too much weight on a second set of measurements. They are enormously helpful if I call you up and tell you that the first door has split and I need a new one. The sooner you can make the replacement without having to come to my house, the better. If I tell you the frame has also been replaced since the last time anybody measured it, how much of the old measurement would you like to use?

It might be tempting to solve this by measuring everything again whenever there is a change. Imagine being successful at that. We have an excellent record of a thousand cabinets. Every few months the widths of the doors and the openings change a little. After one particularly damp month, I can see that a great many of the doors fit tightly. A few weeks later some of them are a little narrower.

As the person trying to learn from this record I have an interesting problem. Did the wood dry? Did a very busy carpenter go down the corridor with a plane? Which doors would have been too tight by the end of the summer if the carpenter had stayed home? The last question concerns precisely the cases in which help may have arrived before we got to observe the trouble.

A cabinet that has been carefully maintained could give me a remarkably long history of doors fitting perfectly. I would have to be fairly brave to use that history as evidence that I could give up maintaining the cabinets.

## A small disagreement worth recording

There is a small change I would make to the way I record a modification. Alongside a description of what I changed and why, I would try to say when I would be willing to undo it.

I would ask which other part I could replace to make that instruction expire. If a new neighbor cancels the adjustment, the note belongs to a particular pair of parts. If the next coat of paint brings it back, I need to keep the finishing instructions close to the dimensions.

I can see a good objection from the person with the plane. When a door sticks, I have the means to fix it. I may have very little evidence about what led to the problem and no particular interest in explaining the weather to a computer. Requiring a diagnosis before I am allowed to record the repair would give me an incentive to make up a rather good one.

I think I would be satisfied to start with a little less. Let me distinguish a dimension I have measured from a dimension I would ask somebody else to cut. Let me point to the other part I was holding against this one when I made the change. If I am unsure whether the problem will recur, let the question stay there. The next time the file has to generate a new door it has a good occasion to bring it up.

And if I do have a theory about the repair, I would like to leave it in a form that somebody can try on the next copy. Keep the dimensions as they were, use a spare frame with the intended opening, and see whether the door still needs the plane.

That is a much harder note to leave than “take another half millimeter off.” It asks me to expose a little of my understanding of why the machine works. A second maker can disagree with it. They can put in a new neighbor, find that the joint still binds and tell me something I had misunderstood about my own repair.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** I. Craft, mechanisms, and fabrication | **Candidate tags:** computer-science, robotics

Reading leads: as-built modeling, reverse engineering, digital twins, design provenance, and mixed-reality fabrication. Distinct from 59: that essay concerns material-led discovery; this one concerns representation after a physical change.

</details>
