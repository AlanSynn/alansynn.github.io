# How Long Is a Fast Year?

A laboratory runs one experiment a week. A second laboratory runs fifty on Monday morning. Both discover on Friday that the instrument has been reading from the wrong channel.

The fast lab has fifty bad experiments and four days left over. I still want to work there. I do want to know what it did on Tuesday.

When we describe a research agent by counting completed trials per hour, we take an implicit position on how experiments relate to one another. If the trials are independent samples from a setup we trust, fifty at once can be excellent. If the first trial is supposed to teach us whether the setup makes sense, launching the other forty-nine at the same time spends the value of that information before it arrives.

Suppose each run costs one machine-hour. In this little example exactly one setup in five is bad and inspecting the first run always reveals it. I am counting work up to the point where we throw the bad setup away. The replacement batch will cost us the same either way.

| Five batches | Launch all | Inspect the first |
| --- | --- | --- |
| Four good setups | 200 hours | 200 hours |
| One bad setup | 50 hours | 1 hour |
| Total machine time | 250 hours | 201 hours |

That gives me 49 machine-hours to spend on five inspections, or 9.8 each on average. If the inspection means waiting for a person in another time zone to wake up, the saving can be very expensive. I have to decide what I would have been able to do with the answer eight hours earlier.

What I find difficult to price is the kind of mistake I have no automatic check for yet. In an animation experiment, someone may look at the first two generated clips and notice that the character is walking backward. By the third project we might have a test for it. On the first project I want the clips on somebody's desk while there is still a decision left to make.

The day an agent can recognize the backward walk, I will want to launch all fifty again. That is precisely when I expect to be trying something sufficiently unfamiliar that I have no idea what the next equivalent of walking backward will look like. I find this a more persuasive argument for keeping a person close to a research system than a permanent list of tasks that only a person can do.

There is a useful piece of scheduling work for a research agent. Identify the next experiment whose result could make a large fraction of the queue unnecessary. Then make sure the person who can recognize that result gets to see it before lunch.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** T. What the evaluator learns | **Candidate tags:** computer-science, ai

Toy budget excludes reruns after repair. A perfect early check saves 0.2×49 = 9.8 machine-hours on average at one machine-hour per run. No lab measurements are implied.

</details>
