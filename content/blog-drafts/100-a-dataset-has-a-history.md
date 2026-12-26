# A Dataset Has a History

Suppose I give you a hundred photographs of successful robot grasps. Ninety show a wooden block. Ten show a cup.

Which object is more difficult to pick up?

One answer comes very naturally to me. I can already imagine looking through the ten photographs to see where the fingers fit around the handle. Before doing that I would like to go back to the person who held the camera.

| Two ways to collect the photographs | Blocks | Cups |
| --- | ---: | ---: |
| Try each kind a hundred times. Keep the successes. | 90 of 100 | 10 of 100 |
| Own ninety blocks and ten cups. Keep the first success on each object. | 90 of 90 objects | 10 of 10 objects |
| **Images I receive in either case** | **90** | **10** |

In the first collection the difference gives me a reason to investigate the cup, at least for this robot and these attempts. In the second, the robot might have picked up every cup on its first attempt and spent the rest of the week struggling with the blocks. I can tell you something precise about the contents of a cupboard.

The question I forgot to ask was what made the photographer move on to the next object.

Discarding the failures may have been a reasonable decision. If I want an example of how to hold a cup, I can use either collection. If I want to teach the robot to try again after it knocks the cup over, the most useful few seconds may have been deleted from both.

I think we have a similar responsibility toward people who appear in research data. Someone agreed to demonstrate a way of doing a task. Years later another group might want to use those demonstrations to judge how well that person did it. The files can survive this change of purpose without a single bit changing. Whether the person ever agreed to that second use is another part of the history I cannot read from the photograph.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** M. Research as a practice | **Candidate tags:** computer-science, ethics

Reading leads: Gebru et al., Datasheets for Datasets; data documentation, dataset lineage, and collection protocols. The grasp dataset is hypothetical. Extend using an actual datasheet and one downstream task.

</details>
