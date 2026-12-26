# The Cost of One More Sensor

Imagine adding a camera to see behind an arm. In the lab the second view settles an ambiguity every few seconds. At the next site somebody has mounted the same camera on a door. Each time the door closes in a slightly different position, the camera offers a beautifully sharp contradiction of the first view.

The obvious answer is to move the camera off the door. I would do that too. But I think it is worth looking at what we have just asked of the building in order to give the robot a better view.

| What changes | What stays sharp | What I now have to check |
| --- | --- | --- |
| The arm moves | The second view | Is the object visible? |
| The door moves | Both views | Where is the camera? |
| The room changes hands | Both views | Who agreed to be seen? |

In the first case I have a perception problem I might naturally put in a paper. How much does the success rate of the grasp improve when we can see the object throughout the approach? In the second I can make the very same system look considerably worse by waiting until somebody has used the room.

## What two views buy me

Give me the two pictures of a screw lying on a workbench. I can draw a little circle around its head in each picture. If I know where the cameras are and how they form their images, each of those circles gives me a direction in which to look for the screw. Under comfortable assumptions the two directions together can tell me where in space to put the fingers.

I have put a great deal into the phrase *the screw*. Suppose the bench is covered with them. I can be sure that there is a screw in each of my two little circles and wrong about their belonging to the same object. I might be able to avoid that particular mistake by looking along a narrow region of the second picture, given where the screw appears in the first. My knowledge of how the cameras are arranged is doing some of the work of deciding which screw is which.

Now move one camera. The screw on the bench stays put. The two images may be as useful to somebody looking at them as they ever were. The part of my program that knew where to look for the second screw has a problem. A little displacement may even bring a different screw into the place where the program is pleased to find one.

![The second camera rides on the door. It can take a sharp picture from the wrong position.](scenes/069-a.svg)

I could let the program check its estimate of the camera positions each morning. Put a familiar pattern on the bench, have it look at several fixed points in the room, or let it watch the robot put its hand in a few places it knows how to reach. There are some lovely problems here about how much of this can happen in the ordinary course of doing useful work. If I have to set aside ten minutes each morning, I have also acquired a manageable appointment to put on somebody's calendar.

What worries me more is a routine that works perfectly on Monday morning and will work again on Tuesday morning, with a little uncertainty about the afternoon in between.

I would watch the first five minutes after somebody moves that door. Who notices? Who has the means to put the two views back into agreement? For that person we have delivered a second instrument along with a new job.

There is a considerable difference between discovering that the second camera has stopped sending pictures and discovering that we ought to have stopped believing them. In the first case I might have a good plan for using the robot with the one camera it had before. I would be interested in what evidence it would take to persuade the robot to use that plan in the second case.

There is a small experiment worth doing before we fit the second camera permanently. Disconnect it for an afternoon and keep a list of the jobs we can no longer finish. Then let it run for another afternoon with the position of the door left uncertain and ask which of those jobs we *think* we can finish. A mistaken addition to the second list might be a good deal more expensive than a missing entry in the first.

## The most expensive thing in the picture

Look at the last row of the table. A person doing an ordinary job in this room could have had very little to do with my problem of finding a screw. They come in, move a chair to the other side of the bench, put down some papers and go about their work. The camera that lets me see behind the arm may now give me an excellent look at the papers as well.

There is an appealing answer to this problem. Keep only the small region of the picture in which the hand is working. I might be able to make the region smaller still by keeping only the result of a calculation, such as the estimated position of the screw. If that is all the rest of my system needs, there is a good case for doing so.

Think about the first bad afternoon. I arrive on Tuesday morning to investigate an inexplicable change in the behavior of the robot. If I could look at a little more of Monday's picture, I could recognize the change in the position of the camera by the edge of a window or a corner of the table. There is a real attraction to keeping the very information I was so willing to give up when the robot was working well.

I can imagine leaving a small mark on the bench that lets the program check for movement, keeping a record of what happened to that mark and accepting that certain problems will take me longer to diagnose. I can also imagine a workplace in which the people involved have an excellent reason to keep a wider view. I find the choice considerably harder to make once I have a particular afternoon in mind. I would like the people whose afternoon it is to have some say in it.

![The screws look much alike. A fixed mark on the bench makes it easier to catch a shift in the camera.](scenes/069-b.svg)

## A place to stand

What if I let the robot step to one side to look behind its arm? If I am looking for a tool I put down on a bench an hour ago, I can probably spare the time. If the arm is already reaching for a moving object, the place I saw it a moment ago may be of very little interest by the time I get there.

It is possible to bring a third person into the experiment inadvertently. Put a stool in the place the robot needs to stand for its second look. If somebody moves the stool out of the way before each demonstration, I have exchanged the work of keeping a camera in position for the work of keeping a piece of floor empty. At a bench where people like to sit down, it might have been much easier to find a place for the camera.

I would find a comparison of these two robots much more interesting if it included the instructions I have to give somebody before I leave. The one with a single camera might need a patch of floor kept clear so that it can get a better view. The one with two might need a spot on a wall that nobody was particularly attached to in the first place.

I can count the cameras by looking at a photograph of the robot. It is much harder to count the things I have quietly asked everyone around it to keep still.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, computer-science

Reading leads: sensor fusion, active perception, observability, calibration and sensor maintenance, privacy in HRI. Compare actual sensor arrangements and lifecycle obligations rather than claiming a universal preference for fewer sensors.

</details>
