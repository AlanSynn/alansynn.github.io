# The Explanation That Lets You Disagree

The program is slow because the workers are waiting for one another.

I find this a particularly irritating explanation to receive from an intelligent assistant. I am quite likely to agree with it. I may even have given the assistant a trace showing exactly how long each worker waits. What do either of us know now that we didn't know when I sent the question?

Suppose the lock protects a count of jobs completed. Here is the sentence I would pay an agent to add to the diagnosis. “If I am right, giving each worker its own counter should make the delay much smaller even if we keep the total number of increments fixed.”

Here is a complication. At the end of every job a worker also writes a line to a shared file. For a small experiment I can keep a separate log for each worker and combine the logs afterward. I can do the same with the counts. Assume all we need is the final count and a record of each job. Which change should I try first?

| If the delay comes from | Private counters | Private logs |
| --- | --- | --- |
| Updating the count | Expect relief | Little change |
| Waiting on the file | Little change | Expect relief |

I have made rather strong assumptions for the privilege of drawing this table. I am assuming I can change one source of delay without substantially affecting the other. Remove the wait for the counter and I may deliver a great many workers to the file at the same time. Two very good diagnoses might each be followed by a pretty disappointing speedup.

So try both changes together too. Keep an eye on the time spent waiting at each place, and include the time to put the records back together before announcing a victory.

I like the fact that I can have a substantive disagreement with the table before running a single experiment. The original sentence might be true in every case I have described. Its author has bought my agreement at the expense of giving me almost nothing to argue with.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** G. Writing, explanation, and representation | **Candidate tags:** philosophy-of-science, computer-science

Reading leads: mechanistic explanation, interventionist accounts of causality, and performance diagnosis in systems. Expand with a concrete trace and two competing hypotheses; avoid claiming that all useful explanations must be causal.

</details>
