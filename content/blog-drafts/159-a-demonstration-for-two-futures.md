# A Demonstration for Two Futures

**Status:** English essay draft | **Theme:** S. Experiments with a second actor | **Candidate tags:** robotics, uncertainty

A guest asks for tea or coffee. From the next room I hear only the word “or.” I can ask again. I can also put a cup on the counter while I am asking.

Now imagine a robot given two possible demonstrations. For tea the cup finishes on the left. For coffee it finishes on the right. Halfway between the two is the sink. A compromise between the two trajectories may be a particularly poor way to keep both possibilities alive.

What I want from the first movement is a pair of cheap continuations. They need not resemble each other. They need not even begin on the straight line between the two goals.

Try a small planning puzzle. From one place on a counter, finishing either drink takes four more moves. From another it takes one move for tea and eight for coffee. Reaching either starting place costs the same. With both drinks equally likely, the first place costs four moves on average and the second four and a half. If nine guests in ten want tea, the second costs 1.7. If I have promised that no guest will wait more than five moves after answering, the second place is still a poor choice.

A robot that seems wonderfully decisive in one household could look needlessly slow in another. Before changing its prediction model I would ask what promise it thinks it made to the least likely guest.

There is a final detail about putting out the cup. If it is a coffee mug, the guest might decide that coffee will be less trouble. My supposedly neutral first move has answered part of the question for them. In a kitchen shared with a person, keeping two futures open can require paying attention to what the first move seems to announce.

## Editorial source and claim notes

Toy costs in moves. Expected values are (1+8)/2 and 0.9×1+0.1×8. The signaling effect is a conjecture outside that fixed-probability calculation.
