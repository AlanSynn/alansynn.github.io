# Intelligence Arrives Too Late

Suppose a mark travels past a camera at twenty centimeters per second. The exposure is already fifty milliseconds old when the program receives it. A decision takes another fifty, and the mechanism takes a hundred more to begin moving. The mark has gone four centimeters. Even an instantaneous replacement for the decision code buys back only one.

![At 20 cm per second the mark moves 1 cm before the image arrives, 1 during the decision, and 2 more before motion begins.](figures/015.svg)

I find this arithmetic useful because the decision code is the part I am most likely to benchmark. It has an input, an output, and a clock on the machine I am already using. To time the rest I may have to look at the machine from outside.

If I know how fast the mark is moving, this seems like a rather silly problem. Aim four centimeters ahead. Now I can even afford to spend more time making the decision, provided I know how much more time I am going to take.

What happens if I turn the belt around?

The interval I care about has changed. I want to know the last moment at which an observation of the reversal could have affected the motion. A mechanism can be slow to start moving and still accept a correction almost until it moves. Another might commit to the next hundred milliseconds at once. The two systems can give me the same plot above.

Suppose a robot is handing someone an object. It needs to identify an appropriate position for the handover, move toward it, and respond to changes in the other person's grip. These activities can require decisions at different rates. A considered plan might help the robot approach an unfamiliar object. A response to a sudden loss of support needs to occur on a much shorter timescale.

A policy that produces a new motion every few seconds might remain useful if a separate process can respond to a contact event in the meantime. Conversely, a very fast local response may need to be interrupted when the purpose of the task changes. The relevant property is the relation between the age of the information, the decision being made, and the dynamics of the next action.

I would be interested in comparing two handovers in which the robot moved at exactly the same speed, arrived at the same time and handed me the same object. Partway through, let me change my mind about taking it. Move the instant at which I do so closer and closer to the end.

At some point the robot will finish the handover as though I had never done anything. I want to see that point on the graph. It is quite literally a measurement of how long my participation mattered.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Embodied intelligence | **Candidate tags:** robotics, computer-science, ai

Checked examples: [Physical Intelligence, Teaching Robots to Listen and Think Harder](https://www.pi.website/research/hirobot) and [FAST action tokenization](https://www.pi.website/research/fast) (project accounts). Reading leads: real-time control, action chunking, temporal abstraction, and classic work on interaction latency. Avoid a neuroscience claim that a robot architecture duplicates the human mind.

</details>
