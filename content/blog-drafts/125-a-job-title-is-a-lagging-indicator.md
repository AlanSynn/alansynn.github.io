# A Job Title Is a Lagging Indicator

At the start of a year, give a programmer the task of writing an importer. At the end, give the same programmer five plausible importers and ask them to decide which one the company can live with. I can put both assignments under the same heading in a budget.

Suppose the importer reads measurements stored in a table. In a programming course I could give a student five programs, all of which pass every test I supplied. Here is a file for which I think the student deserves a lot of credit.

| Time | Reading |
| --- | ---: |
| 9 am | 8 |
| 10 am | |
| 11 am | 12 |

What was the average reading? One program gives me ten, one gives me six and two thirds, and another refuses to give me an answer. I can write a good specification under which each would be correct. How much I like the program that gives me six and two thirds depends on whether the instrument leaves a blank when the reading is zero or when the instrument is off.

Perhaps all five programs give me ten. I still think the student deserves credit for the file. They have found a decision the company made five times without asking the person who knows how the instrument works.

![The left instrument reads zero. Switch the other one off. Should both send the same blank to the importer?](scenes/125-a.svg)

## I can fix the program without touching it

There is a decision I made for the student when I drew the table. I left an empty space at ten. The person who wrote the first version of the instrument's software may have left out the entire row. Now you have two valid numbers and a question that is much more difficult to notice.

If I tell you that the instrument records a measurement once an hour, you can put the missing row back yourself. If I tell you it records a measurement only when something changes, you might have a reason to believe the reading at ten was eight. If someone turns it on when they arrive and off when they leave, the most important person to speak to about that morning may be the one who had a key to the room.

I can make the arithmetic as difficult as I like. I still need to find out what causes a row to appear in a file.

The best change I could make might be in the program that writes the file. If I can arrange for it to distinguish an instrument that has been turned off from a reading of zero, I may be able to make all five importers much simpler. The programmer I sent off to select one of them comes back asking whether they can make a change to a machine in another department.

![A small change upstream can save work in five programs. The instrument writes down that someone switched it off.](scenes/125-b.svg)

There is a version of the job in which this is excellent work. There is another in which the person is told that someone else is responsible for the instrument and asked to get back to the assignment. If I want to know what is happening to programmers, I would like to know how often each of those things happens.

I expect that a considerable amount of what changes about being a software engineer will be difficult to see in the number of software engineers employed. Some of the work I have just described was already part of programming before anyone could ask a machine to write a program. What changes is how much of a person's day it is worth spending on a single empty cell.

## Who has to understand the code?

I sometimes hear the question of whether to learn to program discussed as if a person were going to have to make a choice between writing programs and thinking about what programs should do. I have a hard time making that distinction in this example.

To find the missing row I need to think about a measurement. To find out what happened to it I may need to follow it through a piece of software. The program that reads the file could have replaced the blank with a zero before any of the five importers got to see it. If this is the only thing they disagree about, they will now agree on every file I give them. I can spend the afternoon comparing their answers and never discover the mistake.

One of the things I learn from writing a program like this is how many places there are to make a decision without being aware of having made one. A function gives me a value when it cannot find the one I asked for. I put it in a table of numbers. A few pages of code later there is very little to distinguish the value I got by default from a number someone went out of their way to measure. There is a reason an experienced programmer might ask to see the file before it was opened by anybody's program.

An AI agent could follow that value from one end of the program to the other. I would use it to do so. It could generate many more files than the one I gave the student and find disagreements much faster than I could. I am reluctant to make a prediction about a permanent division of labor in which the machine writes the program and a person has the much more interesting job of finding the missing information. Both of these activities can change.

What I do expect is that a company can reorganize a profession to a surprising extent without ever having to rename it. In January I might need permission to change a function. In December I might be able to replace an entire program in an afternoon and spend a month finding out who can change what goes into the file. Which kind of question occupies the meeting with the other department? Who has enough of an understanding of both programs to go to that meeting? Do we give a new programmer a chance to learn how to have that conversation?

## Where I would look for the change

If I could follow a team over the course of that year, I would be interested in a few of the assignments they expected a new employee to be able to handle on their own. How did those assignments end?

There is a difference between closing a task when a program runs, closing it when it agrees with the old one and closing it when the person who recorded the measurements can explain how we calculated the average. I would like to see what happens to the assignment the first time there is a good reason to believe the old program was wrong. The person who gets asked to do something about it has an interesting job regardless of who wrote the code.

I would also look at who got the first opportunity to see a mistake. In January a more experienced programmer might have handed a beginner a file that the old program couldn't read and asked them to fix it. By December the agent could be handling most of the work of making the file readable before anybody saw it. I would want to know how a person joining the company in December was going to learn that this instrument once produced files with a whole row missing.

One way to find out is to follow the bug reports. In the first assignment a difficult afternoon might be spent getting one strange file to open. In the second it might be spent finding the strange file that causes five plausible candidates to disagree. If that is where the work is moving, I would like our programming courses to let a student earn full credit for bringing in the file.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** O. Careers, institutions, and the economics of expertise | **Candidate tags:** career-advice, sociology-of-science

Reading leads: task-based occupational research, O*NET task definitions, sociology of professions. Verify current labor evidence before drawing conclusions about a named profession. Distinct from Domain / Specialty / Value: focus on how institutional titles lag changes in tasks.

</details>
