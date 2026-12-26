# What Should a Lab Know Together?

I wonder how much of a lab's organization I could recover from a single frame of video.

Put one bad frame from a robot demonstration on the wall. Ask everybody, including the newest student, to draw an arrow to the person they would consult first. Then have each of those people explain what they would need from the others before they could answer.

A ring of arrows is revealing. The controller student wants the time of the camera exposure. The vision student wants to know which clock the controller logged. There may be two experts in the room and nobody responsible for the relationship between the clocks. I think that relationship belongs on the board where the whole lab can see it.

![The arm lifts from the bench while the last frame still shows it at rest. Did the robot wait, or did the image?](scenes/106-a.svg)

How much more do the rest of us need to know about those clocks? I can imagine an entire lab meeting devoted to how to synchronize two of them. It could be useful to the people writing the software and difficult to follow for the student who wanted to know why a person using the robot kept repeating a gesture.

I would start with that gesture.

## Which forty milliseconds?

Consider just how much a clock can change what we think we saw. A camera watches a robot arm. The controller sends a command to lift it. Forty milliseconds later we get an image in which the arm is still resting on the table.

How long did it take the robot to respond?

![The exposure and the command coincide even though the frame arrives 40 milliseconds later.](figures/106.svg)

Here I have drawn the three events on the same clock. The camera exposed the image just as the command was sent. I have learned a little about the time it takes to get an image out of this camera. The robot could have begun to move a millisecond after the command for all I know.

Now consider the reasonable division of responsibilities that made this difficult to figure out. I write a controller and record the time I send every command. You write a program to display an image and record the time you receive every frame. Both of us could spend weeks making those measurements precise. Neither of us has a reason to record when light reached the sensor until someone asks a question that requires both of our programs to answer.

Now put the person using the robot back into the picture. They lift their hand and watch the arm on a screen. They are unsure whether the robot has registered the movement. They lift their hand a second time. I am tempted to blame the delay in the controller. What have I left out of the diagram?

I don't know when the person moved. I know when a program sent a command after interpreting the movement. I don't know when the image appeared on the screen. I know when my program received an image. In fact I don't yet know which image the person was looking at. I could get the clocks to agree to a fraction of a millisecond and have no answer to the question the student came to ask.

I think that student might have the best suggestion for the first thing to do. Step back and take another video. Put the person's hand, the actual arm and the screen in the same frame.

## Why I like the second video

There is something appealing to me about going to the trouble of instrumenting a robot and then learning more about a particular question from a camera on the other side of the room. I can identify an interval between a movement and a visible response on the screen without knowing which components contributed to it. If the interval contains the second gesture, I have a reason to investigate it further.

![The wider shot catches a second lift of the hand before the first response appears on the monitor.](scenes/106-b.svg)

I still can't tell you why the person repeated the gesture. They might be trying to raise the arm higher. They might understand the delay very well and have a reason to send the next command before the first one finishes. A person watching a recording with us might point out that what I have been calling a second gesture was the movement they had to make to get back to a comfortable position.

This is where my account of a technical problem and someone else's account of an interaction can begin to change each other. Until we had the video I could have spent a month reducing the delay between a command and a movement. I might be able to make a much larger improvement in the time it takes the person to find out that we saw their hand by showing them a mark on the screen as soon as we recognize the gesture.

The next discussion I want the lab to have is about that mark. Does it mean the camera saw a hand? That the controller accepted a command? That the arm has begun to move? If those events sometimes fail to follow one another, the student drawing the mark needs to know where that can happen. The person who wrote the controller needs to know which promise the mark makes.

I can now give the controller student a reason to care about the drawing on the screen. I can give the person drawing it a reason to care about what happens to a command when the robot is already moving. Neither has to become a second expert on the other's work.

I doubt I could learn everything my collaborators know about their work. I also doubt that a document listing everyone's responsibilities would have helped much here. What I want each of us to be able to do is take one movement we care about and explain how we came to know when it happened.

## The experiment I would keep in the lab

A useful document might be the diagram above, extended all the way from the first movement to the display, with the frame of video corresponding to each point. I would want to distinguish the events we actually measured from the ones we filled in because we thought we knew the order. I would probably want a version for a gesture that was ignored as well.

There is a cost to trying to keep an account like this current. A year later the camera may have changed, the student who wrote the first version may have graduated and half the arrows may be wrong. For that reason I would keep the instructions for making the video with the video. A new member of the group could do the experiment again and tell us where the account breaks.

There are things about working in an interdisciplinary group that I don't expect to solve by documenting more of our work. We could have had a week of excellent presentations on each part of this project without ever needing to agree on what it means for the robot to respond. I suspect we would get there quickly if we had to choose one frame in which to show the mark.

That is a small piece of knowledge I want the group to have together. Each of us can recognize a change in our own work that might make the promise on the screen false. Each of us also knows whose work would give us a way to find out.

I would like to try this again with the newest student in the room. Hand them the old logs. Let them see what the original two measurements were. How far would they get before they had to make an assumption nobody had agreed to? Now give them our diagram. If they can tell me which event to measure next and whose help they need to measure it, we have learned something as a lab that the two of us failed to learn as specialists.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** M. Research as a practice | **Candidate tags:** academia, sociology-of-science

Reading leads: distributed cognition (Edwin Hutchins), communities of practice, boundary objects, and interdisciplinary collaboration. Distinct from 12: focus on collective action within a research group, not assimilation of published literature.

</details>
