# The Robot That Can Explain Its Failure

A robot drops a box on the way to a shelf. Imagine three films of the failed lift. In the first the object begins to slip before the robot moves. In the second it slips at the sharpest turn. In the third it slips immediately after brushing the shelf. A camera that starts recording at the instant of the drop gives me remarkably similar endings.

For the second film I would want the proposed explanation to account for a detail. Was the object already moving between the fingers on the straight portion of the path? The answer could shift my attention back several seconds, to the first contact with the shelf of objects.

![The same instant of release is preceded by three possible histories. First visible slip occurs before lift, at the turn or after contact with a shelf.](figures/076.svg)

Suppose a robot tells me that it dropped the object because it took the turn too quickly. I would naturally ask it to try the turn more slowly. If the next attempt succeeds, do I have a good explanation?

There is a version of the first film in which this works too. The object begins to move in a poorly placed grasp. The fingers catch it in a slightly different position and hold it well enough to get through a gentle turn. By slowing down I may have found a good way to finish the job. I may also have given the robot an excellent reason to keep using a bad grasp.

![Both packages land on the floor. Only the first has already started slipping before the arm sets off.](scenes/076-a.svg)

## A repair can make a poor explanation look very good

Give me a robot that produces three candidate explanations and a way to try each repair. Take the turn more slowly. Choose a different place to grasp the object. Move the shelf a little farther away. Suppose each one makes the problem go away.

It would be tempting to decide that the failure had three causes. There is a simpler explanation of the results of my little experiment. Each time I try again, I have to pick the object up off the floor and put it back. It goes down in a slightly different position. The next pickup is a little different too. I have made an intervention before I ever get around to trying a repair.

I would like to know how often the robot succeeds on the second attempt when the only help I give it is to put the object back. I might discover that all three of my repairs are approximately as effective as giving the robot another turn.

For the person who needs an occasional package picked up, another turn can be a good answer. For somebody designing a finger, I would like to go back a little farther in the recording. Look at the angle at which the fingers first arrive. Did the robot come in slightly off center and straighten the object as it closed the hand? Were we lucky enough on the second attempt to begin in the position the robot wanted all along?

There is an attractive experiment I can do in a simulator. Save everything just before the turn. Begin at that instant each time, give the robot the same grasp with the same small amount of slip, and change only the movement after it. If I can slow the turn without losing the object, I have an answer to a much narrower question about the history that interests me. I can even go back a hundredth of a second at a time and see how late in the movement there is still something worth doing.

What did I save when I asked the simulator to save *everything*? I have to believe the simulator has a sufficiently good account of the contact in the first place. If it has been perfectly happy with a grasp that would already be moving between the real fingers, I could find a wonderfully precise answer about a state the robot was never in.

## What I want in the report

I would separate two requests I am making of the robot. Help me get this object to the shelf. Help me decide whether there is something I need to change about the gripper before tomorrow. The first request may be settled satisfactorily by the next attempt. For the second I would rather have a few seconds of film, with the first frame in which the object moved relative to the fingers marked for me.

There is a third request I might make while we are standing beside the machine. Show me the last successful attempt that looked most like this one.

For a researcher working on retrieving similar experiences, that is a lovely problem in itself. Similar at which instant? If I ask for an object the same color and roughly the same shape, I may get a movie of a nearly empty box. If I ask for the same turn, I may see it performed with a much more secure grasp. Both could be worth looking at. I would be interested in a robot that could tell me which of its ideas made it want to show me a particular success.

Suppose the proposed explanation concerns the turn. Find me a success with a similar movement of the arm, a similar load and a slightly different position of the fingers. Now put the two movies together, aligned at the instant the hand closes. What was the first thing we could have seen that distinguished the two attempts? If the successes and failures have already begun to look different before the arm starts moving, I have a good reason to ask why the original explanation began so late.

![Use the tape on the box as a witness mark. Does it move relative to the jaws on both attempts?](scenes/076-b.svg)

I would also like to be able to move the point of alignment. If I put the two films together at the instant the arm begins to turn, I might see the fingers closing considerably earlier in one of them. Go back and align the fingers instead. One robot took the time to settle the object before it left the shelf. The other was already on its way.

There are two different things I might reasonably mean by asking the robot to slow down in this case. I could give it more time to close its hand before the arm begins to move. I could ask it to take longer going around the corner. Returning to our two successful repairs with that distinction in mind, I would like to know whether the command I gave the controller changed both.

This is one of the things I find exciting about giving a robot the ability to talk about its work. I can ask for the evidence in a particular form, notice something about it and change my request. I might have a difficult time writing down in advance which two seconds of which other film I would find most useful.

There is also a temptation here. I can give a model the story I favor, let it search a sufficiently large collection of recorded movements and be pleased when it comes back with a pair of films that illustrate my account beautifully. I would like to know how many equally close matches it passed over. I might be particularly interested in one where the object began to slide, the hand took exactly the same sharp turn and the object stayed in place.

For all of these comparisons I have been casual about something I demanded of the first three films. I asked for the first instant of movement between the finger and the object. It is possible to give me an accurate time for the first frame in which we saw movement.

Even that sentence assumes that somebody could see the contact. If the hand was in the way, I want the explanation to say when we first *could* have seen the slip. There is a considerable difference between a robot telling me the object began to move at the turn and a robot telling me that the turn brought the object into view.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, computer-science, ai

Reading leads: fault diagnosis, causal attribution, robot explanations, and uncertainty calibration. Compare two plausible failure diagnoses against recorded observations and a controlled intervention; avoid confusing explanation fluency with causal validity.

</details>
