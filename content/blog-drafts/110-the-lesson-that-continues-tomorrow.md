# The Lesson That Continues Tomorrow

At the end of a class, which version of a student's project should we save?

Consider a piece of wood with three holes in it. A student is trying to figure out where to put a pin to get the movement they want. Here is the state of their project when the bell rings.

![The file has a pin on the left, the student moved it to the middle, and the next idea is to try the right.](figures/110.svg)

As a computer scientist, I am tempted to see a synchronization problem. My software should be able to tell that the pin is in the middle hole, and update the file accordingly. Tomorrow the student should be able to open the file and continue where they left off.

What if the student put the pin in the middle because the original movement was too small and now thinks it is too big?

In that case I have just erased the student's record of the first movement. And if my program helpfully suggests going back to the left hole, the student will have to remember why that did not work either. Perhaps the student wants to try the right hole simply to find out whether moving the pin over one more time will make the movement even bigger.

There are at least two things worth saving here. One is the object in front of us. The other is a comparison that nobody has finished making.

I would put a little envelope beside the project at the end of class. Into it goes the piece we nearly used. On the front, write what would have made us choose it.

A photograph with two pencil marks and a question on the back might do just as well. For a digital tool, I would like to try letting a student save two movements side by side with a place for the one they have yet to make.

The ability to resume work can change which kinds of lesson are feasible. A project that is difficult to resume favors activities that can be completed in one sitting. A system that helps people return to unfinished work can support a different kind of exploration.

If I want students to be able to pursue a question to which I don't already know the answer, I have very little basis for promising that the question can be answered in fifty minutes.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** N. Learning, teaching, and shared practice | **Candidate tags:** education, computer-science

Reading leads: project continuity, resumable workflows, classroom orchestration, and versioning in educational design tools. Use only published evidence in an expanded article; this classroom scene is hypothetical and not a report of a study.

</details>
