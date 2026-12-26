# The Robot That Saw but Did Not Know

Put a cup in a drawer. Close the drawer. Come back a month later and ask the robot where the cup is.

![Follow the cup. Which drawer holds it after both handles have stopped moving?](scenes/013-a.svg)

How impressed should I be if it remembers? A policy that remembers the last drawer to close can pass this test without attending to the cup at all.

I am interested in how little we can change in this demonstration to make the result interesting again.

![Both films show the left drawer followed by the right drawer. Only the placement of the cup changes.](figures/013.svg)

Both films end with two closed drawers. In each film I first open and close the left drawer, then the right. I can make both films as long as I want. The useful comparison is across the two films, even if each lasts only a few seconds.

## What does it mean for a model to see?

Language models with visual inputs can tell us a great deal about the contents of an image. One reason to use such a model in robotics is that the description can help connect an unfamiliar scene to the purpose of a task. A robot told to clean a table benefits from recognizing which objects might be dishes and which might need to be put elsewhere.

The capability has some interesting limitations. In [Vision language models are blind](https://arxiv.org/abs/2407.06581), Rahmanzadehgervi and colleagues investigated several simple visual questions involving counts, spatial relationships, and nearby or overlapping shapes. They documented failures among the models they tested, despite the models' strong performance on more general benchmarks. Their later version also reports probing experiments suggesting that the visual encoders retain information that the language models do not use effectively in producing the answers.

This last observation is important. It gives us reason to distinguish the presence of information in a representation from the use of that information by another part of the system. An incorrect description of an image could arise because important detail was lost in encoding. It could also arise because the information was available but did not enter the process that produced the answer in a useful way.

Here we can make a stronger statement. Give me a perfect visual model, allow it as much computation as it wants, and show it only the final frame of the two films. I can still arrange for the input to be identical when I want two different answers.

## The cup that is no longer in the image

Suppose a robot is placing several cups beneath a coffee machine. Each cup needs to be placed there once, then returned to another position on a table. After the second cup is returned, the scene can look much like an earlier scene in the task. A policy that only receives the current image may have difficulty deciding which cup still needs to be moved.

![Which cup still needs a turn under the coffee machine? The cups end up where they started.](scenes/013-b.svg)

The necessary information belongs to the history of the task. The robot must maintain some account of which object it has acted upon. It may need to recognize that object after its location changes. A description such as there are three cups on the table is accurate in both situations and insufficient for choosing the next action.

The choice becomes particularly interesting when the task requires both visual detail and an understanding of what has already happened. A robot reaching toward a small object may benefit from retaining recent visual observations at a useful level of detail, especially when the robot's own arm begins to obscure the object. A robot preparing a recipe may need to remember that it has already added a particular ingredient over a much longer period. A compact statement about the event may be sufficient for the second purpose.

In [Multi-Scale Embodied Memory for Vision Language Action Models](https://arxiv.org/html/2603.03596v1), Torne and colleagues propose an architecture that combines short-term visual memory with longer-term memory expressed through language. They evaluate the approach on tasks involving object memory and longer sequences of activity. One of their analysis tasks requires a robot to retrieve an object after seeing it placed in one of four drawers. They also report results on multistage tasks lasting up to approximately fifteen minutes.

The architecture offers a constructive way to examine the relation between language and visual information. The representation that is useful depends partly on when and how the information will be needed. Language can compress an account of a completed event into a form that is economical to retain. Recent visual history can supply information about a movement or spatial relation that would be difficult to express with comparable precision in a sentence.

The paper does not tell us how many objects all future models will be able to remember. The four drawers belong to one experimental task. It does provide evidence that the organization of memory can make a substantial difference to the ability of a robot to carry out a task.

I am curious about what happens when the statement we decided was sufficient turns out to have left out the only detail we need. A record that I put a cup in the left drawer seems adequate until somebody asks whether it was the cup with a little chip in the rim. If I had known the question when the cup was in view, I might have been able to obtain a useful answer for the price of a second look. Now even a perfect memory for my own sentence will leave me with an errand.

There is an interesting advantage to a robot in this situation. I can send it back. I would be willing to give up some ability to answer unanticipated questions about the past in exchange for a very good ability to figure out when and where it could recover the information in the present. Of course, to collect it cheaply the robot had better have remembered which drawer it used.

## A memory has to be revised

Consider the difference between recording that a cup was placed in a drawer and representing that location as something the robot presently believes. A record of the past event can remain true after the cup has moved. The belief about the current location may need revision. Preserving both makes it possible to investigate why the robot acted on an observation that no longer described the scene.

This is where I think the experiment gets more interesting. After the cup goes into the left drawer, let somebody move it to the right. On some trials let the robot watch. On others block its view. Randomly include trials where nobody moves the cup behind the screen. Otherwise I have made the screen into a very reliable way of telling the robot that the cup moved.

If I score the first drawer the robot opens against the final position of the cup, I can give a lower score to a robot that made excellent use of the evidence available to it. It had reason to look on the left. I happened to move the cup when it couldn't see me.

The ability to decide how to acquire the next useful observation belongs here too. Opening a drawer can be a way to discover whether a remembered location remains correct. The result of the action becomes new evidence. The activity of knowing about the world is connected to the activity of moving through it.

A particularly revealing variation would be to let the robot buy a look before choosing. Leave a small window in the side of each drawer. It takes a little time to move the camera to the window and quite a bit longer to open the drawer. Is the robot willing to spend the time to look? I can make the view through the window more or less useful by changing what it reveals. I would learn considerably more about how the robot treats an old observation if I could make it choose to pay for a new one, and then predict when it would stop paying.

## What would convince me?

I would like to see the robot open the wrong drawer. Then I would like to be able to predict *which* wrong drawer it opens from what I let it see. I would also like to see it inspect the drawer when the back is obscured and abandon it when it can see all the way in.

I expect rapid improvement in visual perception and robotic memory. Much of this research can be organized around tests that distinguish useful from unsuccessful behavior. Strong agents will be able to investigate many candidate representations and learning procedures. A technical difficulty visible today offers little assurance that it will remain difficult for long.

It is tempting to keep making the interval longer as these systems get better. A robot that can remember where I put a cup last week is quite an accomplishment. I am just as interested in how I can convince it in a fraction of a second to stop looking there.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** Embodied intelligence | **Candidate tags:** robotics, ai, computer-science

Checked Rahmanzadehgervi et al., arXiv:2407.06581v6 (March 2025 revision, abstract and probing claim); no present-day universal accuracy claim. Checked Torne et al., arXiv:2603.03596v1, introduction, evaluation scope, Appendix B (four-drawer task, cup-swapping task) and [project report](https://www.pi.website/research/memory). The time horizon is reported by authors; not a general memory limit. All proposed variations on the drawer task are hypothetical experimental designs, not results. Distinct from 67 (contact as evidence) and 71 (demonstration and transfer).

Editorial status: source-checked at the level stated above; author approval, independent human reading, and publication conversion remain pending.

</details>
