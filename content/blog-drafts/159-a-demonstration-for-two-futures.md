# A Demonstration for Two Futures

A guest asks for tea or coffee. From the next room I hear only the word “or.” I can ask again. I can also put a cup on the counter while I am asking.

Now imagine a robot given two possible demonstrations. For tea the cup finishes on the left. For coffee it finishes on the right. Halfway between the two is the sink. A compromise between the two trajectories may be a particularly poor way to keep both possibilities alive.

What I want from the first movement is a pair of cheap continuations. They need not resemble each other. They need not even begin on the straight line between the two goals.

Suppose either of two places is equally easy to reach. Here is the rest of the work, counted in moves after the guest answers.

| Cup starts here | Tea | Coffee | Longest wait |
| --- | --- | --- | --- |
| Beside the spoons | 4 | 4 | 4 |
| By the kettle | 1 | 8 | 8 |

I put the cup beside the spoons. With the two requests equally likely, I have four moves left on average. By the kettle I would have four and a half. Then I find out that nine guests in ten order tea. Now I am very much inclined to put it by the kettle. My average has fallen to 1.7 moves. The guest who wants coffee has acquired four more moves of waiting, and has had no say in my calculation.

If I have promised everybody a drink within five moves of answering, the spoons win again. The probabilities and the skills of the robot stayed exactly where they were. What changed was how much of one guest's time I was willing to spend for the convenience of the other nine.

A robot that seems wonderfully decisive in one household could look needlessly slow in another. Before changing its prediction model I would ask what promise it thinks it made to the least likely guest.

There is a final detail about putting out the cup. If it is a coffee mug, the guest might decide that coffee will be less trouble. My supposedly neutral first move has answered part of the question for them. In a kitchen shared with a person, keeping two futures open can require paying attention to what the first move seems to announce.

It would be particularly unfortunate to use the resulting orders to train a better predictor of what people like to drink. I know a few ways of achieving very high confidence about tomorrow's breakfast that would make me a terrible host.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** S. Experiments with a second actor | **Candidate tags:** robotics, uncertainty

Toy costs in moves. Expected values are (1+8)/2 and 0.9×1+0.1×8. The signaling effect is a conjecture outside that fixed-probability calculation.

</details>
