# Finishing Early Can Be an Error

On a small stage the moon must be in the sky when the curtain opens. A stagehand who raises it five minutes early has done a fine job.

Change the instruction. The moon must *rise* when the curtain opens. The same stagehand has ruined the entrance.

![Moon height over time. The top moon has finished rising when the curtain opens. The bottom moon begins its ascent on cue.](figures/160.svg)

A robot that understands both instructions will have to distinguish a state that must hold at a particular time from an event that must happen then. A final photograph and a completion deadline can miss the difference entirely. So can a reward for reaching the goal as early as possible.

## Five minutes in a dark theater

Suppose I give a robot a video of the whole performance, including the five minutes before the curtain opens. I have marked the position of the moon in every frame. I am going to reward the robot for being close to those positions. It looks as though I have taken exceptionally good care of the timing.

![When the curtains part, the moon is already up.](scenes/160-a.svg)

Now imagine that one of the pulleys is a little slow. For the first instruction, the stagehand could start raising the moon a few seconds earlier and do a beautiful job. My evaluator would see a departure from the demonstration. For the second instruction, the same adjustment could put a piece of the moon in view before anybody has said the line that is supposed to bring it up. My evaluator might record an equally small departure. I can increase the number of frames and the accuracy with which I locate the moon for as long as you like. I still have to find out which five minutes belong to the play.

There is a more interesting possibility. Put the curtain and the moon under the control of the same person. A stagehand who is a little late with the moon might be able to wait a moment before opening the curtain. The discrepancy from the recorded performance has now spread to a second object. From my seat I may have seen the entrance exactly as the director intended.

I have been thinking about which motions it would be useful to teach the robot. The first thing I want to give it is the view from my seat.

One of the reasons I like working on motion is that it makes disagreements like this so easy to see. If I ask someone to help me raise the moon, it sounds like a sensible manipulation task. If I ask an animator to do it, I expect a conversation about when we should begin to see it, how much longer it should take, and what else the audience will be looking at. Both people could be working on exactly the same moon.

Imagine working on the scene with both people in the room. The animator shows us how the moon should just peek over the skyline and hang there. The stagehand points out that, for the first part of the movement, the audience is going to be looking at a piece of cardboard painted to look like a roof. They could begin to move the moon quite some time before the cue. The moment when the motor should start and the moment when the moon should appear have become two different design questions. Somebody who knows the set may be able to make the second one much easier by giving the motor a head start.

One sentence in a script could save all of us a considerable amount of guessing. Let the person on stage say that they can see the first bit of moon. I want to know whether they are supposed to sound surprised. If the audience has been looking at the moon for five minutes already, I ca quite easily make the line funny. It is a surprisingly small piece of information to leave out of a description of the movement.

## Could you have done it during the break?

This is easy enough to repair in the theater. Put the rise on a cue. I find it much harder in everyday work where nobody has written the cue down. Set out the ingredients before a cooking lesson. Crack an egg when the students are watching. The stage directions are distributed among the objects and the people in the room.

A small change in how we collect demonstrations could expose some of them. Show the instructor a cut in which an operation happened during the break. Everything afterward begins in the same visible state. Ask whether they would be happy to teach the lesson from there.

I like this question because it gives somebody a direct way of telling me which operation they would like an assistant to leave alone. I can ask it without the person knowing anything about how the assistant was trained. It also gives me a way of being surprised.

For example, imagine a teacher who is happy to have the eggs cracked before the students come in, provided the empty shells are still on the table. They want to spend a few minutes looking at the pieces and talking about where the cracks went. Now the assistant can do all the work. The part of its behavior I have to change is cleaning up.

![The curtains open on an empty sky. Now the audience gets to see the moon rise.](scenes/160-b.svg)

A second teacher asks for one unbroken egg and the rest in the bowl. If I recorded ten lessons and counted how many eggs the teacher cracked, I might come to the very reasonable conclusion that the first thing I should automate is the one operation that survives in almost every lesson. I would be automating the demonstration. The quiet work behind the scenes, which the teacher would have been delighted to give me, is scarcely represented in my recordings.

Some instructors might be delighted to begin with the eggs already open. Others may be teaching precisely how to crack one. The useful answer is the point at which the instructor reaches back into the deleted interval and asks for something to be restored.

## The movement somebody came to see

I have a personal interest in how far this argument goes. I work on making it easier to design and build moving things. Suppose somebody comes to a workshop with a drawing, describes how a figure ought to move, and leaves with a working mechanism. I can imagine being extraordinarily proud of a system that could do all of this in a minute. I can also imagine the person who set aside a whole afternoon for the visit wondering what happened to the workshop.

I would ask them where to stop the film. Perhaps they never wanted to make a hole or tighten a screw. Perhaps they came for the few minutes in which they could put a pencil through a piece of cardboard, turn it, and find out that what looked like a wave in their drawing looked like somebody asking a question when it moved. If I can find that part, I can use a great deal of engineering to get us there early. We may have time to do it six different ways.

The part I would be reluctant to delegate is also the part I might be happiest to have a machine repeat. A student at the back of the room missed it. Could we have the moon rise again? A system trained to recognize completed work has a particularly good argument against doing so.

A capable assistant can save a teacher the work of preparing for class. In the limit it can also prepare away the whole class. I want it to know which things we have gathered to watch happen.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** S. Experiments with a second actor | **Candidate tags:** robotics, participatory-design

Stage and teaching scenes are thought experiments. The edit is a proposed elicitation method, with no classroom observations or learning outcomes attributed to it.

</details>
