# The Explanation That Lets You Disagree

**Status:** English working draft | **Theme:** G. Writing, explanation, and representation | **Candidate tags:** philosophy-of-science, computer-science

An explanation of a slow program becomes useful to an engineer when it suggests something specific to investigate. Saying that the architecture does not scale leaves many possible causes open. A claim that workers contend for the same lock suggests an observable relationship between the number of workers and the time they spend waiting.

We can examine the proposed relationship through the behavior of the system. If workers wait on the same lock, increasing their number may increase waiting rather than throughput. We can inspect that possibility, change the locking behavior, and see what happens. The explanation gives us a way to discover that it was wrong.

If the worker's delay rises with the number of workers, contention remains a plausible explanation. If the delay is unchanged when the lock is removed in a controlled test, another account deserves attention. The observation becomes useful because the explanations lead us to expect different results from a particular intervention.

This is a useful property of scientific writing. A reader should be able to follow an account far enough to identify where they disagree. Perhaps they accept the observations but think the mechanism is different. Perhaps the mechanism seems plausible but they think an assumption will fail in another setting. These disagreements can lead somewhere because the explanation has made its dependencies visible.

Suppose the lock protects a count of jobs completed. Here is the sentence I would pay an agent to add to the diagnosis. “If I am right, giving each worker its own counter should make the delay much smaller even if we keep the total number of increments fixed.”

Suppose the delay remains. Perhaps the workers are still waiting on the same output file. Perhaps the separate counters sit on the same cache line. My new sentence can be wrong in several ways, which is precisely why it is useful. The next engineer can open the program at a particular line and begin to disagree with me.

## Editorial source notes

Reading leads: mechanistic explanation, interventionist accounts of causality, and performance diagnosis in systems. Expand with a concrete trace and two competing hypotheses; avoid claiming that all useful explanations must be causal.
