# What Should a Lab Know Together?

I wonder how much of a lab's organization I could recover from a single frame of video.

Put one bad frame from a robot demonstration on the wall. Ask everybody, including the newest student, to draw an arrow to the person they would consult first. Then have each of those people explain what they would need from the others before they could answer.

A ring of arrows is revealing. The controller student wants the time of the camera exposure. The vision student wants to know which clock the controller logged. There may be two experts in the room and nobody responsible for the relationship between the clocks. I think that relationship belongs on the board where the whole lab can see it.

Consider just how much a clock can change what we think we saw. A camera watches a robot arm. The controller sends a command to lift it. Forty milliseconds later we get an image in which the arm is still resting on the table.

How long did it take the robot to respond?

![The exposure and the command coincide even though the frame arrives 40 milliseconds later.](figures/106.svg)

Here I have drawn the three events on the same clock. The camera exposed the image just as the command was sent. I have learned a little about the time it takes to get an image out of this camera. The robot could have begun to move a millisecond after the command for all I know.

Now consider the reasonable division of responsibilities that made this difficult to figure out. I write a controller and record the time I send every command. You write a program to display an image and record the time you receive every frame. Both of us could spend weeks making those measurements precise. Neither of us has a reason to record when light reached the sensor until someone asks a question that requires both of our programs to answer.

I doubt I could learn everything my collaborators know about their work. I also doubt that a document listing everyone's responsibilities would have helped much here. What I want each of us to be able to do is take one movement we care about and explain how we came to know when it happened.

The newest student in the room may be in an unusually good position to help. Hand them the two logs and ask them to measure the response time. How far would they get before they had to make an assumption nobody had agreed to?

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** M. Research as a practice | **Candidate tags:** academia, sociology-of-science

Reading leads: distributed cognition (Edwin Hutchins), communities of practice, boundary objects, and interdisciplinary collaboration. Distinct from 12: focus on collective action within a research group, not assimilation of published literature.

</details>
