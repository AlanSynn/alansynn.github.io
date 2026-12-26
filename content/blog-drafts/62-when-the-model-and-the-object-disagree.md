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

A useful update could preserve the nominal dimension and record the measured dimension of the actual part. The nominal dimension may still be appropriate for future copies made under different conditions. The measured one may be necessary for fitting a new component to this particular object. Replacing one value with the other would discard a distinction the maker needs.

There is a small change I would make to the way I record a modification. Alongside a description of what I changed and why, I would try to say when I would be willing to undo it.

I would ask which other part I could replace to make that instruction expire. If a new neighbor cancels the adjustment, the note belongs to a particular pair of parts. If the next coat of paint brings it back, I need to keep the finishing instructions close to the dimensions.

That is a much harder note to leave than “take another half millimeter off.” It asks me to expose a little of my understanding of why the machine works. A second maker can disagree with it. They can put in a new neighbor, find that the joint still binds and tell me something I had misunderstood about my own repair.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** I. Craft, mechanisms, and fabrication | **Candidate tags:** computer-science, robotics

Reading leads: as-built modeling, reverse engineering, digital twins, design provenance, and mixed-reality fabrication. Distinct from 59: that essay concerns material-led discovery; this one concerns representation after a physical change.

</details>
