# The Explanation That Lets You Disagree

The program is slow because the workers are waiting for one another.

I find this a particularly irritating explanation to receive from an intelligent assistant. I am likely to agree with it. I may even have given the assistant a trace showing exactly how long each worker waits. What do either of us know now that we didn't know when I sent the question?

Let the program have a hundred photographs to process. Several workers can pick up different photographs at the same time, and I would be pleased if giving the program a second worker let me go home considerably earlier. Instead, each spends an impressive amount of time waiting to acquire a lock. Think of the lock as permission to enter a part of the program one worker at a time. I need an account of why the work inside that part takes so long and what would happen if fewer of us had to go there.

![The next photo is ready. The shared lock lets only one worker advance the count.](scenes/043-a.svg)

The first account I am offered is very precise. A record of the movements of the workers contains a line number, the name of a lock, and a particularly alarming number of seconds. I can put my finger exactly where the workers spend the afternoon. The question I was trying to ask the assistant was where I should spend mine.

## Two accounts of a very slow program

For a very simple model, let each worker take a photograph, perform an expensive computation and then enter that part of the program to report that it is done. The computation can happen independently on every photograph. I have good reason to expect more people to be able to do more of it. I have considerably less reason to expect more people to be able to sign the same sheet of paper at once.

Let the lock protect a count of completed jobs. Each worker has to add one to the count before picking up another photograph. Here is the sentence I would pay an agent to add to the diagnosis. “If I am right, giving each worker its own counter should make the delay much smaller even if we keep the total number of increments fixed.”

Here is a complication. At the end of every job a worker also writes a line to a shared file. For a small experiment I can keep a separate log for each worker and combine the logs afterward. I can do the same with the counts. Assume all we need is the final count and a record of each job. Which change should I try first?

| If the delay comes from | Private counters | Private logs |
| --- | --- | --- |
| Updating the count | Expect relief | Little change |
| Waiting on the file | Little change | Expect relief |

Read down the column for private counters. I have a reason to do an experiment about counters even if I think the person who blamed the log file is right. I want the two explanations to have to make different predictions about the *same* change. Otherwise I might do an extraordinary amount of work implementing two improvements and have very little idea what I learned if they both worked.

I have made rather strong assumptions for the privilege of drawing this table. I am assuming I can change one source of delay without substantially affecting the other. Remove the wait for the counter and I may deliver a great many workers to the file at the same time. Two very good diagnoses might each be followed by a pretty disappointing speedup.

So try both changes together too. Keep an eye on the time spent waiting at each place, and include the time to put the records back together before announcing a victory.

## Where the time went

Here is a more serious objection to the diagnosis. Let the worker holding the lock on the count go on to write the number of the completed job in the file before releasing that lock. Now the next worker cannot even get to the file before the first one is done. I could make the file system as slow as I please, and the extra waiting time of the second worker would be attributed to the line where it asked for permission to update the count.

![Keep the lock until the entry is written. The next hand stays put for the entire stroke.](scenes/043-b.svg)

In the extreme case, I can get a beautiful account of the cost of my file system by studying a line of code that adds one to an integer.

The objection is quite pleasing to me as an engineer. I have acquired a much better idea of what to do next. Watch the worker *holding* the lock. Figure out whether it has to hold on to the count while writing. If the number in the log is supposed to say something about the order in which jobs completed, am I going to lose that information when I put the operation somewhere else? Could I assign the number while holding the lock and let the records arrive out of order? How often does anybody actually read the file?

I am also a little suspicious of my instruction to include the time to put the records back together. If we read the log only on the rare occasions when something goes wrong, it may be sensible to leave it in pieces most of the time. Somebody willing to sit with me while I look at the program can do more for me than tell me which of my suggestions will make the original number smaller. They can ask me why I was insisting on paying for a particular operation on every run.

## A prediction I can make before you change my program

I find this a useful test of a proposed explanation in a paper. Take me just far enough into the example that I can see the two workers in trouble. Let me propose a modification. You have the advantage of knowing how the rest of your system works. What do you think I will find out when I try it?

If we are having this conversation in person, I may have quite a bit of trouble proposing anything you haven't already tried. You can show me a measurement, tell me why you were initially surprised by it, and help me understand a mistake you made in thinking about the system. I have very good reasons for wanting to work with an agent that can do this for a piece of software nobody has touched in five years.

For such a system I would be interested in the record *before* we let it make a change. Give it the trace of the workers waiting. Let it tell me one suggestion it thinks is going to do very little, and what observation persuaded it to leave that part of the program alone. Then, on a copy of the program, make the change anyway. An assistant that consistently helps me avoid the expensive experiments will be difficult to appreciate if the only record we keep is the code it wrote.

I might forgive it a particularly embarrassing error in that prediction if it tells me enough to figure out where it came from. Perhaps it thought every worker wrote to one file because the log it saw had a single heading. Perhaps it had a perfectly good reason to expect a cost to go down and I have just given it a file system in which different files still have to wait for one another. There are experiments I now want to do on the file system, the worker, and the explanation.

I like the fact that I can have a substantive disagreement with the table before running a single experiment. The original sentence might be true in every case I have described. Its author has bought my agreement at the expense of giving me almost nothing to argue with.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** G. Writing, explanation, and representation | **Candidate tags:** philosophy-of-science, computer-science

Reading leads: mechanistic explanation, interventionist accounts of causality, and performance diagnosis in systems. Expand with a concrete trace and two competing hypotheses; avoid claiming that all useful explanations must be causal.

</details>
