# The Cost of Knowing Where to Look

Suppose a slow request waits a second at one service and a second at another. Two separate clocks tell me the same story whether those waits happened together or one after the other. The shortest useful addition to the record might be a line joining the beginning of the second wait to the end of the first.

Here are two ways I could have spent those two seconds. In both I ask services A and B for a result. In the second I also spend a second waiting in a queue before I ask either of them.

![Waiting for A then B takes two seconds. Queuing for one second then waiting for A and B together also takes two seconds.](figures/091.svg)

I could spend a week making the first service instantaneous. In one arrangement I have saved a second. In the other the second service still sets the finishing time. The missing relationship was worth a week of engineering.

I find it interesting that someone could give me the total time, the time spent in A and the time spent in B, and that in both cases the numbers would add up exactly. I might even feel some satisfaction at having accounted for every millisecond. In the second drawing I have missed half of the request.

If I have control over the program making the requests, there is a fairly modest addition I can make to the record. When did it ask each service for a result, and when could it use the answer? I can record all four events on the same clock. Before asking anyone to instrument the inside of either service, I can see which intervals overlap.

## A line I drew too confidently

Look at the first drawing. B begins just as A finishes. When I said I could save a second by making A instantaneous, I was assuming that B began *because* A finished.

Suppose A looks up a picture and B resizes the picture it gets from A. That is a reasonable assumption. Suppose instead the program sends a request to B one second after the user clicks, to give them a chance to change their mind. When the lookup happens to take a second I can draw exactly the same picture. Give me the four times I just asked for, to as many decimal places as you like, and I will have a fairly difficult time distinguishing these two programs on the strength of this one request.

![A resizing service has to have the picture before it can make a smaller copy.](scenes/091-a.svg)

I can go looking for other requests in which A finished sooner. Did B move with it? If it did, I have a useful lead. If it did not, I have saved myself quite a bit of work. If A takes almost exactly a second every time, I could have a large collection of requests and very little help with this particular problem.

I can also go and read the program. I find this answer worth dwelling on. As soon as I describe the problem in terms of what to record it becomes surprisingly easy to forget what a privileged position I am in as a systems researcher. I may have access to the instructions that say when B is to start. It would be a peculiar use of a very large machine to estimate the effect of a line of code I could go upstairs and ask somebody to show me.

Of course, they may show me a call to a library that puts a message in a queue owned by another service. Somebody decides when to pick that message up. If B starts when it does because the person responsible for that service has given us one turn a second, I am going to have a great deal of trouble seeing the reason from my side of the arrangement.

## The drawing for the next request

There is a second assumption in my original answer. In the bottom picture A and B take the same amount of time. If I take away A, B will still keep us waiting. Why am I so sure that B will take a second without A?

Let the two services be doing computation on the same machine. Give them enough work to keep the machine occupied and have them take equal turns doing it. In a particularly simple version of the example each needs half a second of the machine to itself. Together they take a second. I make the work of A go away and am pleasantly surprised to discover that B has become twice as fast.

There can be a benefit even if B stays exactly as it was. Go back to the queue in the bottom row. What was the machine doing in the second for which our request had to wait? Perhaps it was finishing the previous request, including a great deal of work for A. If I make that work cheaper, I could make a difference to the next person in line without making any difference to the time between the two marks I had been looking at.

![Here the jobs share a printer. Finishing the first sheet earlier can make room for another job.](scenes/091-b.svg)

Now I would like a little different information. How much time was the machine actually working on behalf of A, and what else was waiting for a turn? If I improve A on a quiet afternoon when there is nobody else in the queue, I might have an excellent demonstration of the first effect and miss the second one altogether.

## Which record is worth keeping?

In a small program I might record every one of these events and spend a pleasant afternoon looking through them. I can also imagine trying to do this in a system where the work of preparing the record is capable of changing the way the requests interfere with each other.

There is an uncomfortable version of the problem in which the thing I want to examine is a queue and the thing every request now has to wait for is a turn to write to my log. I can keep the time I spend writing the log short and still give the system an order it had no reason to observe before I arrived. I would be interested in what happens if I collect a small part of the information separately at each worker and put the record together afterward.

I have to make a choice here. A record of the total work done by each service may be adequate to find the machine that is running out of time. I can throw away the names of individual requests early. To find out whether a request I am working on today is waiting on an operation I started for somebody else yesterday, I might have an excellent use for a name that both sides recognize.

As an engineer I like being able to justify an instrument by showing somebody a picture of the problem it revealed. A question I find more interesting now is what I knew before I put it there. Did I have a reason to ask which two events belonged to the same request? Was it possible to get the answer cheaply from something we already kept? Which mistake was I likely to make without it?

An agent can automate much of this work when the relevant information is available. It can read traces, form hypotheses, and test changes. It may also help decide what additional measurements to collect. The bottleneck can then move to the system's ability to produce observations that make those hypotheses testable.

This is one place where I would be happy to see an agent return an unfinished diagnosis. Draw me two histories that would have produced the numbers I have, show me a change I would make in one and regret making in the other, and tell me how to distinguish them next time. If the request is expensive to reproduce, deciding what I need to see on the next attempt is already a substantial part of the work.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, ai

Reading leads: distributed tracing, observability, performance profiling, and instrumentation overhead. Compare a specific aggregate metric with an end-to-end trace. Distinct from 09: focus on information available within a system, not ownership of experimental infrastructure.

</details>
