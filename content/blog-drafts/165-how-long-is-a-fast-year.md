# How Long Is a Fast Year?

A laboratory runs one experiment a week. A second laboratory runs fifty on Monday morning. Both discover on Friday that the instrument has been reading from the wrong channel.

The fast lab has fifty bad experiments and four days left over. I still want to work there. I do want to know what it did on Tuesday.

When we describe a research agent by counting completed trials per hour, we take an implicit position on how experiments relate to one another. If the trials are independent samples from a setup we trust, fifty at once can be excellent. If the first trial is supposed to teach us whether the setup makes sense, launching the other forty-nine at the same time spends the value of that information before it arrives.

## Which clock got faster?

There are at least three ways I could be very happy about the speed of my new research system. I can finish a project in a week that I thought would take a year. I can finish a year with considerably more confidence in a result because I had time to repeat the experiment. I can also end the year working on a question that would never have occurred to me at the beginning of it.

![The first check that changes the next experiment is the one that moves the plug.](scenes/165-a.svg)

I know something about how to ask a machine for the second of these. I find the third much more difficult even to recognize in a log of what the machine did.

Consider the promise that fifty experiments can now be done at once. For the moment let me put aside the year and see what I should do with Monday morning.

Suppose each run costs one machine-hour. In this little example exactly one setup in five is bad and inspecting the first run always reveals it. I am counting work up to the point where we throw the bad setup away. The replacement batch will cost us the same either way.

| Five batches | Launch all | Inspect the first |
| --- | --- | --- |
| Four good setups | 200 hours | 200 hours |
| One bad setup | 50 hours | 1 hour |
| Total machine time | 250 hours | 201 hours |

That gives me 49 machine-hours to spend on five inspections, or 9.8 each on average. If the inspection means waiting for a person in another time zone to wake up, the saving can be expensive. I have to decide what I would have been able to do with the answer eight hours earlier.

Look again at the first row of the table. Suppose I have fifty machines. I can finish any of the four good batches in an hour. If I insist on finishing one run before I launch the others, even a miraculous inspection that takes no time at all makes a good batch take two hours. I have saved machine time across the five proposals by making the ordinary successful experiment take twice as long.

Give me one machine instead and the inspection is much easier to recommend. I have to run the jobs in some order anyway. I would put a great deal of thought into which one to do first, and I could probably afford to look at its output while the second one ran. A policy I might have been tempted to describe as a property of good scientific practice has a concrete relationship to the number of computers I was able to buy.

## The result worth waking someone up for

What I find difficult to price is the kind of mistake I have no automatic check for yet. In an animation experiment, someone may look at the first two generated clips and notice that the character is walking backward. By the third project we might have a test for it. On the first project I want the clips on somebody's desk while there is still a decision left to make.

Change the animation example a little. The character faces the right direction, takes a few good steps and begins to walk backward as it reaches a doorway. The laboratory has a good measure of whether a foot is sliding when it touches the ground. The backward walk scores very well.

Now what should I cancel? The other trials could tell me whether it happens in every doorway. They might even tell me that it happens only when the door swings toward the character. If I cancel the whole batch the moment I see backward motion, I could be throwing away the cheapest opportunity I have to understand a very peculiar result.

The piece of software I would quite like to have at this point would let me change the *question* I am putting to the remaining jobs. Give me the clips just before the door opens. Sort them by which side of the character the hinge is on. If nobody recorded that information, start saving it now. I might lose the first few examples. The other forty may be worth considerably more to me than the table of fifty numbers I was going to wake up to.

There is a useful distinction here between letting a machine run while I am asleep and giving it the authority to decide which observation I will be allowed to make in the morning. If the images are expensive to keep and the only things I recover from the run are fifty excellent scores for foot contact, the oddest event of the evening may already be gone.

![Follow the actual cable back to the socket before launching the rest of the batch.](scenes/165-b.svg)

The day an agent can recognize the backward walk, I will want to launch all fifty again. That is precisely when I expect to be trying something sufficiently unfamiliar that I have no idea what the next equivalent of walking backward will look like. I find this a more persuasive argument for keeping a person close to a research system than a permanent list of tasks that only a person can do.

There is an inexpensive question I would put in the submission form for a batch. If you had room to save only one minute of film, which minute would you want? I could learn something from a person who chooses the instant the door begins to open. I could learn even more from a person who asks instead for the minute before the robot ever saw the door.

## Friday, a year later

Imagine I have a year of records from both laboratories. One has produced several thousand clips and an impressive figure showing how quickly the system improved. The other has a few dozen. I would like to open a notebook at the point where somebody first mentioned the doorway. Find me the first experiment that could only have been specified after somebody saw that clip. How long did it take to get an answer?

The question is deliberately unfair to a project whose whole purpose was to estimate a number very carefully. It is meant for the project that promised me an acceleration in discovery. There I would like to see a succession of experiments in which it becomes possible to ask the next question. If the first dependency in the whole year was the need to finish the results section before the deadline, I have a fairly good idea of which part of research got faster.

Perhaps the slowest thing anybody did that year was walk across campus to find a person who could explain what the character was doing at the door. There is an excellent reason for a machine to save us the other four days of the week.

There is a useful piece of scheduling work for a research agent. Identify the next experiment whose result could make a large fraction of the queue unnecessary. Then make sure the person who can recognize that result gets to see it before lunch.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** T. What the evaluator learns | **Candidate tags:** computer-science, ai

Toy budget excludes reruns after repair. A perfect early check saves 0.2×49 = 9.8 machine-hours on average at one machine-hour per run. No lab measurements are implied.

</details>
