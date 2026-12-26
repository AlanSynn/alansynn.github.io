# The Cost of Knowing Where to Look

Suppose a slow request waits a second at one service and a second at another. Two separate clocks tell me the same story whether those waits happened together or one after the other. The shortest useful addition to the record might be a line joining the beginning of the second wait to the end of the first.

Here are two ways I could have spent those two seconds. In both I ask services A and B for a result. In the second I also spend a second waiting in a queue before I ask either of them.

![Waiting for A then B takes two seconds. Queuing for one second then waiting for A and B together also takes two seconds.](figures/091.svg)

I could spend a week making the first service instantaneous. In one arrangement I have saved a second. In the other the second service still sets the finishing time. The missing relationship was worth a week of engineering.

I find it interesting that someone could give me the total time, the time spent in A and the time spent in B, and that in both cases the numbers would add up exactly. I might even feel some satisfaction at having accounted for every millisecond. In the second drawing I have missed half of the request.

If I have control over the program making the requests, there is a fairly modest addition I can make to the record. When did it ask each service for a result, and when could it use the answer? I can record all four events on the same clock. Before asking anyone to instrument the inside of either service, I can see which intervals overlap.

An agent can automate much of this work when the relevant information is available. It can read traces, form hypotheses, and test changes. It may also help decide what additional measurements to collect. The bottleneck can then move to the system's ability to produce observations that make those hypotheses testable.

This is one place where I would be happy to see an agent return an unfinished diagnosis. Draw me two histories that would have produced the numbers I have, show me a change I would make in one and regret making in the other, and tell me how to distinguish them next time. If the request is expensive to reproduce, deciding what I need to see on the next attempt is already a substantial part of the work.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, ai

Reading leads: distributed tracing, observability, performance profiling, and instrumentation overhead. Compare a specific aggregate metric with an end-to-end trace. Distinct from 09: focus on information available within a system, not ownership of experimental infrastructure.

</details>
