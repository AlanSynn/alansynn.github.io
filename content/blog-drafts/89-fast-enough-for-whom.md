# Fast Enough for Whom?

One of the first things I would do to find out whether I had made a drawing program faster is to take the pen away from the person drawing.

Record a few minutes of somebody drawing, keep the positions and times of the pen, and play them back against two versions of the program. This is a comparison I would be happy to make as an engineer. I know that the two implementations have been asked to draw exactly the same lines. If the new one takes less time, I can start looking for the part of the implementation that made the difference.

![Replay a recorded stroke. The ink reaches the tip of the pen throughout the movement.](scenes/089-a.svg)

What if the part of the improvement I care most about is that the person no longer has to draw one of those lines?

I find this distinction useful when thinking about the relationship between systems research and HCI. We can learn a great deal from a latency distribution. A claim that a system has improved someone's experience also requires us to understand where the measured operations occur within that experience.

## A slow request in a large system

Systems researchers have long been concerned with the tail of latency distributions. Suppose we measure the time it takes a service to respond to a large collection of requests. The median describes a typical position in that distribution. A high percentile gives us a response time that only a small fraction of requests exceed. The difference between those measurements becomes important when the performance of one operation depends on many smaller operations.

In [The Tail at Scale](https://research.google/pubs/the-tail-at-scale/), Jeffrey Dean and Luiz André Barroso describe how occasional slow components can become a substantial problem for large online services. They discuss techniques for constructing a predictably responsive service out of components whose individual performance can vary.

A small hypothetical example makes the problem visible. Suppose a service receives a request that requires results from 100 workers. Assume that each worker independently has a one percent chance of taking longer than a chosen deadline. How often does the service miss the deadline if it needs every result?

It is easier to ask what has to happen for it to finish on time. The first worker has to finish, with probability 0.99, and so does the second, independently, with the same probability. Continue for all 100 workers. The chance that somebody keeps the service waiting is about 63.4 percent.

`1 - 0.99^100 ≈ 0.634`

The independence assumption is doing quite a lot of work here. Suppose the workers always miss the deadline together. Every worker still has the same one percent chance of being late. Now the chance of the service having to wait is also one percent. Under the first arrangement a late result was enough to spoil many otherwise successful requests. Under the second we managed to fit all of our bad luck into a very small fraction of them.

The useful object of evaluation in this case is the service that needs to assemble the results. Improving the typical worker's response time might have relatively little effect if the service often waits for one slow worker. A different technique may address the part of the distribution that determines when the larger operation can finish.

There is a similar question about how much bad luck we can fit into one person's day.

## Whose requests are slow?

Consider a hypothetical editor with two operations. One is used frequently and normally takes 20 milliseconds. Another is used less often and takes one second. If the second operation accounts for one percent of all requests, the arithmetic mean of the two response times is 29.8 milliseconds.

That average can be useful for a particular purpose. It tells us something about a request selected from the observed collection. It tells us little about a person whose work requires the second operation repeatedly.

The distribution across requests and the distribution across people are different things. The first gives a great deal of weight to the activities that generate many requests. Someone who performs a less common activity can experience poor performance almost every time they use the feature, while having little effect on the reported mean.

Suppose our log contains 10,000 requests, divided equally among 100 people. Exactly 100 requests were slow. I can give you two accounts of the afternoon, each of which agrees with the log down to the last percentile.

![Each ten by ten grid represents a hundred people. In one afternoon each person waits once. In another, one person experiences all one hundred slow requests.](figures/089.svg)

In the first account everyone runs into the problem once. In the second a single person encounters it on every request. I can tell that a particular operation is painfully slow by recording the name of the operation. To distinguish the two afternoons I also need some way, with the consent of the people involved, to associate requests made by the same person.

This is especially relevant when we report an improvement for a system used by several kinds of people. Suppose an optimization improves the frequent operation from 20 to 10 milliseconds but leaves the less frequent operation unchanged. The mean improves substantially. A person using the slow feature may experience exactly the same system as before.

The arithmetic mean has fallen from 29.8 to 19.9 milliseconds. I find it plausible that this would be the improvement I would choose to work on. If the frequent operation happens in the middle of a pen stroke, I might be willing to give up a great deal to take ten milliseconds out of it. If it happens while the application is sitting idle in the background, I would like another look at the one person who spent all afternoon waiting.

## Where the delay occurs in an activity

A pause of half a second before I put the pen down gives me time to wonder whether the application is ready. The same pause after I begin drawing gives me a different problem. The line under my hand is missing. I may already be correcting a stroke the computer has yet to show me.

![The pen repeats its path. Halfway across, a finger points to where ink is missing. How much of the line would you try to draw again?](scenes/089-b.svg)

Run the same recorded stroke through both systems and any difference in how people would correct it disappears from the experiment. That is a fine way to measure the renderer. It is an unfortunate way to investigate how often a person has to draw a line twice.

Suppose the person selects a control point, moves it, and sees a new curve. The display is part of a process through which the person decides how to move the point next. If a particular update arrives late, the person may be making their next movement on the basis of an earlier state of the drawing. They might stop, make a corrective movement, or alter the way they work.

Here the record we play back has a peculiar property. A good version of the program could be instructed to reproduce a correction that only made sense in a bad version of it. If I trace the pen, at some point I am tracing the behavior of my own software.

Imagine I improve the renderer and repeat the original experiment with the artist. This time I see far fewer corrections. Can I conclude that the person benefited from the faster feedback? They have drawn the same thing twice. They may have learned something about the shape they were trying to draw or about how to move the pen. If I always show them the faster version second, I have made these accounts unnecessarily difficult to separate.

I would vary the order, let people draw things they had chosen themselves and look carefully at a few of the corrections in each version. Were they trying to repair a line that had gone somewhere unexpected? Had they decided on a different line? I would quite like a drawing program in which I made *more* corrections because trying a slightly different stroke had become so easy.

## What I would ask an optimization agent to improve

An agent could be extraordinarily useful in addressing latency. Given a sufficiently reliable benchmark, it could investigate implementations, choose among caching strategies, examine a trace, and test whether a change improves the reported behavior.

The difficult part of the example is that there are several reasonable things to improve. We may want to reduce the total compute used by the service. We may want to reduce the slowest responses. We may want a particular interactive operation to remain available under load. We may want to ensure that people using a less common feature are not repeatedly exposed to a condition the aggregate benchmark barely represents.

All of these goals can admit technical evaluation. Some may require a different experimental workload or a more specific instrument for examining performance. They can also conflict. Reserving resources for a rare operation can affect throughput elsewhere. Predictable response times may require a trade-off involving cost or utilization.

For the editor, I would like to give the agent a recording of the pen and a recording of when each piece of the line became visible. It could start by looking for places where an especially long stretch of movement was still missing from the display. How much could it shorten those stretches? What would we have to give up in the quality of the line while the hand was moving? Could we restore that quality once the pen was lifted?

Suppose we do all of this and the system is considerably faster. I would keep the original recording. It lets me return to a problem that may have become difficult to reproduce now that the program responds so well. That is a good reason to keep a benchmark after it has ceased to describe the way anybody works.

I would also like to sit down beside the person with the pen again. In the comparison I began with, the highest compliment I could pay the two experiments was that the input was identical. Here I am hoping we have made enough of a difference to change it.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, philosophy-of-science

- Dean and Barroso, The Tail at Scale, Communications of the ACM 56 (2013), pp. 74–80: [author/institution publication page and abstract](https://research.google/pubs/the-tail-at-scale/) inspected. Use for tail-tolerant service design and the effect of variable component latency at scale; no universal human latency threshold is asserted.
- Probability and average calculations are explicitly hypothetical. The first assumes independent workers, equal deadline-miss probability, and waiting for every worker; the second assumes 99% at 20 ms and 1% at 1000 ms. The arithmetic is 19.8 + 10 = 29.8 ms. No user-study outcome is claimed.
- Interaction examples are proposed analyses. A future empirical version could collect consented operation-level timings and task observations, but this manuscript does not report such a study.
- Distinct from 15 (control latency), 90 (workload change), and 91 (instrumentation). Author approval and independent human reading remain pending.

</details>
