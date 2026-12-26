# A Dataset Has a History

Suppose I give you a hundred photographs of successful robot grasps. Ninety show a wooden block. Ten show a cup.

Which object is more difficult to pick up?

One answer comes naturally to me. I can already imagine looking through the ten photographs to see where the fingers fit around the handle. Before doing that I would like to go back to the person who held the camera.

| Two ways to collect the photographs | Blocks | Cups |
| --- | ---: | ---: |
| Try each kind a hundred times. Keep the successes. | 90 of 100 | 10 of 100 |
| Own ninety blocks and ten cups. Keep the first success on each object. | 90 of 90 objects | 10 of 10 objects |
| **Images I receive in either case** | **90** | **10** |

In the first collection the difference gives me a reason to investigate the cup, at least for this robot and these attempts. In the second, the robot might have picked up every cup on its first attempt and spent the rest of the week struggling with the blocks. I can tell you something precise about the contents of a cupboard.

The question I forgot to ask was what made the photographer move on to the next object.

![The camera gets its successful lift. How many cups slipped out of the jaws before this photograph?](scenes/100-a.svg)

## The missing attempts

It seems easy to fix the first problem. Save all two hundred pictures, including the failures, and tell me how many times each object was attempted. Now I can tell you that in these trials the robot picked up a block nine times as often as it picked up a cup.

What if the photographer had a rule for the trials too?

For the first attempt the cup sits upright near the middle of the table. If the robot misses, the photographer leaves the cup where it ends up. The robot gets another chance. After a success the photographer puts the cup back in the middle.

Under this arrangement even two robots with the same ability to pick up an upright cup may spend different amounts of time trying to do it. One robot occasionally tips the cup over and has no trouble picking it up by the handle on the next attempt. Another occasionally tips it over and then pushes it farther away every time it tries. A large part of my second robot's test may consist of trying to reach a cup at the edge of the table.

Which test did I intend to run?

If I am buying a robot to clear this table, I care a great deal about what happens after it tips the cup. I will have to live with the positions in which it leaves things. If I am trying to decide which of two grippers is better at lifting an upright cup, I would prefer to put the cup back. If I am designing a new gripper because of the second robot's score, I might want to check how far its arm reaches first.

Writing down the number of attempts got me an answer. To decide which problem to work on I need the order in which the pictures were taken and an account of what happened between them.

## The photograph I would keep

Discarding the failures may have been a reasonable decision. If I want an example of how to hold a cup, I can use either collection. If I want to teach the robot to try again after it knocks the cup over, the most useful few seconds may have been deleted from both.

Even if I kept a picture of every failure, I could lose the distinction between two different movements. In the first the robot turns the cup over by accident. In the second it deliberately lays the cup on its side so that it can get a finger through the handle. Stop the recording there and the two attempts might look identical.

![The cup rolls onto its side. A finger of the gripper can now approach the opening in the handle.](scenes/100-b.svg)

One way I can help the next researcher is to keep the movement that follows. Another is to say what I asked the robot to do. If I had filled the cup with water, the second strategy would be a poor way of doing almost anything I would usually want to do with a cup.

As someone who writes software, I find it very natural to treat collecting the data and deciding how to use it as two separate activities. Once I have a file in a format I understand, I can write a new program without involving the person who made it. This is one of the reasons software is so useful. I can think of an application five years from now that nobody had in mind when the photographer set up the experiment.

I can also remove one line of code from the program that reads the files and silently change the experiment. A line that skips all but the first attempt might look like a waste of data to someone trying to train a model. It could have been the only thing ensuring that the two grippers were being compared on the same starting positions.

If I could leave that person a piece of the original program, I would like to leave them the part that decided what to do next after an attempt. It is a small description of how one robot came to spend an afternoon looking at the bottom of a cup. It may be much easier to understand than the hundred pictures that resulted.

## Who was being evaluated?

I think we have a similar responsibility toward people who appear in research data. Someone agreed to demonstrate a way of doing a task. Years later another group might want to use those demonstrations to judge how well that person did it. The files can survive this change of purpose without a single bit changing. Whether the person ever agreed to that second use is another part of the history I cannot read from the photograph.

Consider asking a person who knows how to use a robot to demonstrate how to recover from mistakes. If they are good at teaching me, they might deliberately put the cup in several difficult positions. They might stop halfway through a movement to let me see something. They could even ask me to try the easy examples myself while they spend the entire session working on the ones I cannot do.

I now have a remarkable collection of difficult examples, and it belongs to the person I asked for help. If another researcher uses the average time taken per cup to compare their ability with mine, there is a real possibility that being generous with their time will count against them.

I would be concerned about that comparison even if both of us were willing to participate in it. There is also a question I would want answered even if the comparison were technically impeccable. Did either of us agree to be evaluated this way?

I don't think the solution is to record everything anyone does near the robot in case a future researcher has a question. Some of what we have a reason to leave out is precisely what another researcher might want to have. We can explain what was left out, how a demonstration came to be included and which questions to take back to the people who helped us collect it.

A collection of photographs is one of the few parts of an experiment that I can hand you almost exactly as I received it. When I show you a success, I want you to know what the photographer was waiting for. The history I most want you to have is the part that will be difficult for you to reconstruct once I leave the room.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** M. Research as a practice | **Candidate tags:** computer-science, ethics

Reading leads: Gebru et al., Datasheets for Datasets; data documentation, dataset lineage, and collection protocols. The grasp dataset is hypothetical. Extend using an actual datasheet and one downstream task.

</details>
