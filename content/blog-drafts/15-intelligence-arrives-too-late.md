# Intelligence Arrives Too Late

Suppose a mark travels past a camera at twenty centimeters per second. The exposure is already fifty milliseconds old when the program receives it. A decision takes another fifty, and the mechanism takes a hundred more to begin moving. The mark has gone four centimeters. Even an instantaneous replacement for the decision code buys back only one.

![At 20 cm per second the mark moves 1 cm before the image arrives, 1 during the decision, and 2 more before motion begins.](figures/015.svg)

I find this arithmetic useful because the decision code is the part I am most likely to benchmark. It has an input, an output, and a clock on the machine I am already using. To time the rest I may have to look at the machine from outside.

![By the time the mechanism responds to the exposure, the blue mark has already left the camera’s view.](scenes/015-a.svg)

Even the word *start* in my measurement of the mechanism requires a little attention. A motor can start turning well before a hand arrives at the mark. If I measure the arrival of the hand, the four centimeters are only the beginning of my problem. The example gives the controller every advantage by asking it to be right at the instant the mechanism starts to move.

If I know how fast the mark is moving, this seems like a rather silly problem. Aim four centimeters ahead. Now I can even afford to spend more time making the decision, provided I know how much more time I am going to take.

There is an interesting systems problem even in this cooperative world. I can have a program delivering a hundred results a second and still be processing images of the mark from a second ago. Let a camera take a hundred pictures a second and give the program a hundred old pictures to work through before it gets to the new ones. It keeps up beautifully. It never catches up.

Throwing away ninety-nine pictures is a fairly radical way of improving a system that I have spent a great deal of effort persuading to process more images. I might happily do it if I need the current position of a clearly visible mark. I would be a little more reluctant if I had to infer which of two identical marks was the one I had been following as they passed behind a screen. I may need an account of what happened during the second I am thinking of throwing away.

## The last observation that mattered

What happens if I turn the belt around?

The interval I care about has changed. I want to know the last moment at which an observation of the reversal could have affected the motion. A mechanism can be slow to start moving and still accept a correction almost until it moves. Another might commit to the next hundred milliseconds at once. The two systems can give me the same plot above.

Say the belt reverses a hundred milliseconds after the exposure. By the time the mechanism starts to move, the mark has traveled two centimeters to the right and two to the left. My rather clever prediction puts me four centimeters away from the mark. The controller I was about to replace, which aimed for the location in the old photograph, has made an excellent prediction entirely by accident.

![Reverse halfway through the delay. The mark returns to the starting point just as the mechanism moves.](scenes/015-b.svg)

I would like to perform this experiment with a different time of reversal on every trial. Record the first command that differs from the one we sent when the belt kept going. Then record the first difference we can see in the motion. These times can be quite far apart, and they suggest different uses for the next month of engineering effort.

There is a fairly subtle mistake I could make in interpreting that experiment. If the controller is right in the middle of doing something useful for either direction of travel, it might reasonably make the same movement in both cases. It could be raising a finger to get it out of the way before moving sideways. I have found an interval in which seeing the reversal made no visible difference. I have some work to do before I can tell you how much of that interval the machine spent unaware of it.

This is one reason I think it is worth designing a very simple experiment along with the impressive one. Let the mark come to rest in one of two places, and arrange the mechanism so that the first thing it has to do is choose which way to move. There is very little to admire in a machine that can go left or right. There is a great deal I could learn from knowing when I can still make it go the other way.

## When it pays to think for a long time

Suppose a robot is handing someone an object. It needs to identify an appropriate position for the handover, move toward it, and respond to changes in the other person's grip. These activities can require decisions at different rates. A considered plan might help the robot approach an unfamiliar object. A response to a sudden loss of support needs to occur on a much shorter timescale.

A policy that produces a new motion every few seconds might remain useful if a separate process can respond to a contact event in the meantime. Conversely, a very fast local response may need to be interrupted when the purpose of the task changes. The relevant property is the relation between the age of the information, the decision being made, and the dynamics of the next action.

Now let me spend a full second with the robot before I approach it. I might want it to use that time to investigate several possible ways of grasping the object so that I have a place to put my hand too. An extra second of computation at that point could make it possible to respond to either of two different approaches with a very small adjustment later. There is no general reason why more time spent computing should give me a less responsive robot.

I am interested in a proposal for a faster model when I understand where I can spend the time it saves. If I can use a more recent picture to make the last adjustment, I may learn quite a lot from a few milliseconds. If the decision is waiting in a queue behind a command the robot is committed to finishing, I may save time on a machine in a different building without getting anything back in my hand.

## The other person has a clock too

I have been giving the motion of the mark to the controller as though it had been decided in advance. I have a much harder time doing that for a handover. My hand moves in response to yours. If I think you are waiting for me to take the object, I may begin to pull. If you move toward me just then, I may back away to make room for you. We can give one another a great deal of trouble with two perfectly sensible predictions about where the other hand is going.

I can replay a film of your hand to study one direction of this relationship. To find out whether the timing makes both of us more comfortable I need the other direction back. The particularly interesting moment for me is the one in which the two of us cease to agree about what ought to happen next.

I would be interested in comparing two handovers in which the robot moved at exactly the same speed, arrived at the same time and handed me the same object. Partway through, let me change my mind about taking it. Move the instant at which I do so closer and closer to the end.

At some point the robot will finish the handover as though I had never done anything. I want to see that point on the graph. It is a measurement of how long my participation mattered.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Embodied intelligence | **Candidate tags:** robotics, computer-science, ai

Checked examples: [Physical Intelligence, Teaching Robots to Listen and Think Harder](https://www.pi.website/research/hirobot) and [FAST action tokenization](https://www.pi.website/research/fast) (project accounts). Reading leads: real-time control, action chunking, temporal abstraction, and classic work on interaction latency. Avoid a neuroscience claim that a robot architecture duplicates the human mind.

</details>
