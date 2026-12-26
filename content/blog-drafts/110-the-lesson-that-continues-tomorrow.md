# The Lesson That Continues Tomorrow

At the end of a class, which version of a student's project should we save?

Consider a piece of wood with three holes in it. A student is trying to figure out where to put a pin to get the movement they want. Here is the state of their project when the bell rings.

![The file has a pin on the left, the student moved it to the middle, and the next idea is to try the right.](figures/110.svg)

As a computer scientist, I am tempted to see a synchronization problem. My software should be able to tell that the pin is in the middle hole, and update the file accordingly. Tomorrow the student should be able to open the file and continue where they left off.

What if the student put the pin in the middle because the original movement was too small and now thinks it is too big?

In that case I have just erased the student's record of the first movement. And if my program helpfully suggests going back to the left hole, the student will have to remember why that did not work either. Perhaps the student wants to try the right hole simply to find out whether moving the pin over one more time will make the movement even bigger.

![The pin moves to the center hole on the bench. The saved copy still has the old setting.](scenes/110-a.svg)

There are at least two things worth saving here. One is the object in front of us. The other is a comparison that nobody has finished making.

## Let's try saving everything

I am reluctant to give up the synchronization problem. I would like to be able to move a pin in the piece of wood and see the change on the screen. I would also like to be able to put yesterday's version of the project next to today's and play both of them. This is one of the things I find attractive about working with a computer. There is little reason for one version of a drawing to have to destroy another.

Let the computer keep every version. The student can always go back and find the one with the pin on the left.

Which one?

At the beginning of class the student put the pin there. It worked. They took the mechanism apart, made the arm longer, put the pin back on the left, discovered that the arm now hit the table and shortened it a little. They tried several other changes before finally deciding to move the pin. If I play back the first attempt beside the last one, what can they learn from the difference?

I want the two movements in which everything except the position of the pin stayed the same. I might have trouble finding them even if I had every movement recorded. The second time the student shortened the arm they may have used a pair of scissors. My computer could give me two identical drawings for two objects that behave differently.

I can think of a more serious problem. What if those two movements never existed? The student might have shortened the arm and moved the pin at the same time. If they tell me that the middle hole makes the movement bigger, the first thing I would like to do tomorrow is put the pin back on the left.

There is a useful piece of teaching in deciding what to save. Show me the other version of the mechanism that convinced you. If we cannot find it, we have our first job for tomorrow.

## What will still be on the table?

I would put a little envelope beside the project at the end of class. Into it goes the piece we nearly used. On the front, write what would have made us choose it.

![An almost useful part slips into the envelope. What would have made it the right one?](scenes/110-b.svg)

A photograph with two pencil marks and a question on the back might do just as well. For a digital tool, I would like to try letting a student save two movements side by side with a place for the one they have yet to make.

Now put yourself in the position of the person responsible for getting thirty students out of a room that another class is about to use. Every minute spent making my beautiful record comes out of time someone could have spent working on their project. If it takes five minutes to make a record for each group and everyone needs the teacher to help, there is a good chance that the lower left corner of the room will never get to save anything.

This is where I would like to do some work as a systems researcher. I can measure how long it takes to put away a project and get it working again. I can find out which operations involve waiting for someone else, which can be done at the same time and which are necessary only because of a decision I made about the software.

Consider taking a photograph. The students might all have access to cameras. If they have to identify their group on one shared computer before the image can go into the right project, I have created a line at the computer. If they can put a card with the project name next to the piece of wood, I can postpone the work of sorting the photographs until the next class. The students can leave. The work still has to be done. Who will do it?

If someone else has to spend the next hour after school doing the sorting, I would have a hard time claiming we saved an hour. I might decide that the envelope is a better system.

One of the reasons I like this example is that I can make a technically impressive demonstration of saving a project without ever having to give up the table on which I made it. There is no second class in my demonstration. The person who starts the project again knows how I put it away. The one device I need is always available. These are very good conditions for discovering how quickly my software can load a file.

## The first decision tomorrow

There is one observation I would particularly like to make in the next class. When was the first time the student could make a decision about their project that they had been unable to make yesterday?

They could be working within seconds of sitting down, replacing the pieces they removed to fit the machine in the box. It could still be most of the period before they get to put the pin in the third hole. Another group might leave the machine in the box for ten minutes while they look at two photographs and disagree about which arm they had shortened. I might learn a lot about their project in those ten minutes.

I doubt the time to that decision is a good measure for comparing students. It is a useful thing for me to follow when comparing ways of putting away their work. I want to see which part of the delay is a consequence of my design and what sort of activity becomes possible when I remove it.

The ability to resume work can change which kinds of lesson are feasible. A project that is difficult to resume favors activities that can be completed in one sitting. A system that helps people return to unfinished work can support a different kind of exploration.

If I want students to be able to pursue a question to which I don't already know the answer, I have very little basis for promising that the question can be answered in fifty minutes.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** N. Learning, teaching, and shared practice | **Candidate tags:** education, computer-science

Reading leads: project continuity, resumable workflows, classroom orchestration, and versioning in educational design tools. Use only published evidence in an expanded article; this classroom scene is hypothetical and not a report of a study.

</details>
