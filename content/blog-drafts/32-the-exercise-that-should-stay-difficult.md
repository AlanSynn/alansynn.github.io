# The Exercise That Should Stay Difficult

I can give you a programming exercise in which I will happily write every line of the program for you. I would still like to make it difficult.

A character is supposed to move across the screen at sixty pixels a second. Every time we draw a frame we move it one pixel to the right. It looks fine on my computer. I send it to you and the character runs away.

![Two copies take one step per frame. The lower one gets twice as many frames in the same interval.](scenes/032-a.svg)

There is a terribly simple way for an assistant to make itself useful at this point. Let it fix the program. If we have a short film to finish before tomorrow morning, I would be grateful for a version I could run on both machines. I am unlikely to have chosen this evening to pursue an interest in how the screen is updated.

But if you are learning to animate something, I would like to stop just before we fix the bug. How far do you expect the character to get in one second on each of these machines?

| Frames in one second | One pixel per frame | Sixty pixels per second |
| --- | --- | --- |
| 30 | 30 pixels | 60 pixels |
| 60 | 60 pixels | 60 pixels |
| 120 | 120 pixels | 60 pixels |

The machine on which I wrote the program is in the middle. I can give you a demonstration of the corrected program on that machine. You could watch the character travel from one end of the screen to the other as many times as you like and never discover whether I had actually fixed anything.

Can the student make the two versions behave differently on the machine in the middle? Give the computer a little more work to do on every frame. Put a second character in the scene, turn on the shadows, or ask it to wait a while before drawing the next image. Can you get the first character to slow down? I am willing to call this a successful exercise if the student can make my program fail on my own computer.

There is a better question about the row at the top. Does a program that moves a character two pixels at a time thirty times a second give the same result as the program in the middle? At the end of a second we agree about the position. At a particular instant in between, one machine may have drawn an image the other will never get to show. A person trying to make a movement look smooth could reasonably remain dissatisfied with the corrected program.

This gives us a reason to distinguish an exercise's apparent difficulty from its educational difficulty. Writing a program can be tedious because the learner has to recall syntax, or demanding because they need to understand how a change in state affects later behavior. Assistance can remove the first burden while preserving an opportunity to investigate the second. The distinction has to be made for a particular learning purpose.

This is especially important when the output is used to evaluate learning. A good result from a collaboration between a student and a machine tells us something about what that arrangement can produce. It may provide little information about which parts of the work the student has come to understand.

## What productive failure means

I find the work of Manu Kapur on productive failure useful here. In [Productive Failure in Learning Math](https://doi.org/10.1111/cogs.12107), published in 2014, Kapur reports two randomized studies comparing approaches to learning mathematics. One approach gives students opportunities to attempt problems before receiving instruction. In the other, instruction precedes problem solving. Both arrangements supported procedural knowledge in the studied settings. Students who attempted problems first showed advantages on conceptual understanding and transfer to new problems.

The students subsequently received instruction. I think it is important to keep the second half of this arrangement in mind. My student could lose an afternoon changing the number 60 to a series of other numbers and leave with a rather precise knowledge of how fast their own computer is.

The distinction is more subtle than a choice between direct instruction and unsupported discovery. In his [2016 discussion of productive and unproductive failure and success](https://www.tandfonline.com/doi/abs/10.1080/00461520.2016.1155457), Kapur examines how the quality of immediate performance and the quality of later learning can come apart. A successful attempt can support learning, and an unsuccessful one can leave the learner with very little. The design of the learning arrangement matters.

The evidence does not give us a general reason to make students struggle. It gives us a reason to examine what they can learn through a particular attempt and how they will be helped to develop that understanding afterward.

## Designing the help

Consider the student whose character is not moving as expected. A useful response might ask what the student thinks will happen when one variable changes. The student could make a prediction, try the change, and examine the difference. The assistant could then help them connect the observation to the concept they are learning.

This could be a better experience than asking the learner to spend an hour searching for an error without guidance. A tutor with access to the learner's attempts might recognize that the student is investigating the wrong part of the problem, or that they need a more fundamental explanation before continuing.

There are also moments when a direct answer is the useful form of help. A student may have an interesting idea for a project and encounter a difficulty unrelated to the intended learning. A student may be unable to participate because the available representation does not work for them. Removing that obstacle can make the activity more educational.

Here I would actually like to give the student the completed table. Write two versions of the program for them, and put a switch on the screen to choose between them. Now let them ask the machine to pause for half a second in the middle of a jump.

At least two of my students might have a perfectly good reason to disagree about what should happen. I want to watch the whole jump, including the part I missed. You want the character to land on the beat of a piece of music that kept playing while the screen was frozen. Which clock should I use?

![The screen freezes at the top of the jump. The clock beside it keeps running.](scenes/032-b.svg)

There is an especially good reason to give the student a working solution here. They can now *see* the moment at which it stops matching what they wanted. It is a little difficult to care about the distinction between catching up to a clock and playing back every frame while the picture on the screen refuses to move at all. Making it easier to get to an answer can make a much more interesting kind of difficulty available to a beginner.

I would try to find out whether the student can recognize the same decision when it is made on somebody else's behalf. A friend is watching the film from a slow connection. Should it occasionally stop and wait, or should they miss a piece of it? The answer might depend on whether the two of them are trying to watch it together. Perhaps I have been talking about the time on the wrong two computers.

## The future of a difficult exercise

A programming course might give students access to agents while they work on a substantial project, then organize particular activities around understanding how a program behaves. An engineering course might automate much of the calculation involved in developing a mechanism while providing learners with ways to examine the relationships among its parts.

We should also be prepared for the abilities worth developing to change. If a technical procedure becomes easily available, a learner may benefit more from understanding where it can be applied, what its assumptions are, or how to recognize an inappropriate result. There is little reason to preserve an entire curriculum merely because the activities in it were once difficult for an expert.

I am willing to give quite a bit of the programming away in exchange for getting to the question about the clock. And I have a fairly specific interest in what happens the next time a student shows me an animation that works perfectly on their own machine.

Can they think of something I could do to it that would make the difference between two apparently identical programs visible? If they learn to do that in less than an hour I am perfectly happy to give them the rest of the afternoon.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** Education and the next generation of expertise | **Candidate tags:** education, philosophy-of-science

Checked Kapur (Cognitive Science 2014), publisher abstract and study summary; two randomized studies, procedural versus conceptual and transfer outcomes. Checked Kapur (Educational Psychologist 2016), publisher abstract. No claim of universal benefit of failure, mandatory unaided learning, or causally established effects of a proposed AI tutor. The programming and curriculum examples are hypothetical. The article addresses the sequence and purpose of assistance, unlike draft 31's institutional role of teachers.

Editorial status: source-checked at the level stated above; author approval, independent human reading, and publication conversion remain pending.

</details>
