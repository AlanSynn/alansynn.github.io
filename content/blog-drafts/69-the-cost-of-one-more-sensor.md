# The Cost of One More Sensor

Imagine adding a camera to see behind an arm. In the lab the second view settles an ambiguity every few seconds. At the next site somebody has mounted the same camera on a door. Each time the door closes in a slightly different position, the camera offers a beautifully sharp contradiction of the first view.

The obvious answer is to move the camera off the door. I would do that too. But I think it is worth looking at what we have just asked of the building in order to give the robot a better view.

| What changes | What stays sharp | What I now have to check |
| --- | --- | --- |
| The arm moves | The second view | Is the object visible? |
| The door moves | Both views | Where is the camera? |
| The room changes hands | Both views | Who agreed to be seen? |

In the first case I have a perception problem I might very naturally put in a paper. How much does the success rate of the grasp improve when we can see the object throughout the approach? In the second I can make the very same system look considerably worse by waiting until somebody has used the room.

I would watch the first five minutes after somebody moves that door. Who notices? Who has the means to put the two views back into agreement? For that person we have delivered a second instrument along with a new job.

What if I let the robot step to one side to look behind its arm? If I am looking for a tool I put down on a bench an hour ago, I can probably spare the time. If the arm is already reaching for a moving object, the place I saw it a moment ago may be of very little interest by the time I get there.

I would find a comparison of these two robots much more interesting if it included the instructions I have to give somebody before I leave. The one with a single camera might need a patch of floor kept clear so that it can get a better view. The one with two might need a spot on a wall that nobody was particularly attached to in the first place.

I can count the cameras by looking at a photograph of the robot. It is much harder to count the things I have quietly asked everyone around it to keep still.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, computer-science

Reading leads: sensor fusion, active perception, observability, calibration and sensor maintenance, privacy in HRI. Compare actual sensor arrangements and lifecycle obligations rather than claiming a universal preference for fewer sensors.

</details>
