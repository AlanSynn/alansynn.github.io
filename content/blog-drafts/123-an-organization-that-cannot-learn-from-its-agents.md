# An Organization That Cannot Learn From Its Agents

If I wanted to know how much a company had learned from its AI agents, I would give a second team of engineers the last program the agents improved. Then I would tell them that one of the original constraints had disappeared. Which line of code would they take out first?

Suppose an AI agent has made a drawing program faster. The company ships it. A year later a programmer discovers a surprising amount of code devoted to deciding which parts of a drawing to keep in memory. The new machine has twice as much memory as the old one. Does the company still need that code?

![Give the next engineer more memory and the original forest drawing. Which parts can stay in memory the next time the file opens?](scenes/123-a.svg)

If I could leave the programmer one table from the original investigation, I think it would look something like this. These are hypothetical measurements for opening the same large drawing on a test machine. To ship a version, we had to keep the peak at or below 2 GB.

| What stays in memory | Time | Peak use |
| --- | ---: | ---: |
| Nothing between passes | 8 s | 1 GB |
| Selected parts | 3 s | 2 GB |
| Everything | 2 s | 3 GB |

I have now given the programmer a good reason to try deleting much of the code that made our improvement possible. I have also given them a drawing to look for. If the drawings have doubled in size too, I may still need every line.

## How a project can lose information by succeeding

Consider the history of the three rows. We start with the first version. Nobody is happy about the eight seconds. The obvious way to make it faster is to keep some of the work we have already done so we don't have to do it a second time. We try keeping everything. We get the time down to two seconds in the test environment and discover that we cannot ship what we just built.

At this point someone has to do some interesting work. Which parts will we need again? How much would it cost to produce each one? Can we tell early enough which ones to keep? The agent tries a number of strategies, finds one that works and gives us the second row of the table.

What do I want to see when I examine the proposed change?

I want to see the original eight seconds come down to three. I want to know that we can still open all the drawings we could open before. I want to check the memory use. I will probably spend some time trying to understand the strategy the agent chose, especially if it made the program much more complicated. I have little reason to insist on seeing the version that used too much memory.

The least interesting result on the day I made the decision may be the one with the most to tell my colleague a year later.

This problem is familiar to me even if I replace the agent with a programmer. There is one difference I worry about. If the programmer is still around, I can show them the code and ask why they didn't try keeping everything. The answer could be a single sentence. The agent I can ask a year from now may be good at giving me reasons someone *might* have decided to write the program this way. Which one of those reasons actually mattered on the day we tried it?

It is easy to imagine a service that can answer my question by running a new set of experiments. In some cases it might be cheaper to do that than to maintain a useful record of the old ones. What worries me is how the programmer will know to ask. The current program has a complicated way of choosing what to keep. Why would anyone suspect that the most promising improvement had already been implemented and thrown away?

## How much of the investigation should we keep?

I have very little desire to read a transcript of a week of somebody else's programming. If we give a group of agents the ability to run a large number of experiments in parallel, it may become impractical even for the person who asked the question to examine the record of how it was answered.

There is one intermediate result I would like to be able to ask for. Give me a change we would have made for a slightly different customer.

The drawing program has a customer with more memory. There may also be one with less memory, one who opens a thousand small drawings in a row and one who opens a single enormous drawing at the beginning of the day and keeps it open. I can think of different uses for all three rows of my table. If I find a fourth version that is slower on this test, uses more memory and produces exactly the same image as the second, I am less concerned about keeping it for this purpose.

Even here it matters which of the properties I remembered to compare. What if that fourth version fits on a page and I could explain it to a new programmer in five minutes? I might choose to keep it for the day we discover how much work it takes to fix a mistake in the second version.

A useful account of the investigation would let me see how close each of these possibilities came to being chosen and what observation made us turn it down. In the example, I would like to be able to open the drawing, run the old command and see whether the difference still appears. The answer may have changed even if the memory budget hasn't. Somebody may have made it much cheaper to repeat one of the steps the old program went to a lot of trouble to avoid.

This is a modest request for three versions of a small program. I would be interested in how to do it when the agent has considered a million versions and I know about three constraints today that the next programmer may find unimportant.

## What would I pay for twice?

I don't think it makes sense for every company to keep a working copy of every experiment it pays for. Consider a problem I can describe in a sentence. If I can reproduce the conditions of the original test and run the whole investigation again in a few minutes, preserving a year's worth of old code might be an expensive way to avoid doing it.

The drawing is different. Perhaps it came from a customer whose file takes an unusually long time to open. Perhaps they have since stopped using our software. If we have no permission to keep the original, I want to know which property of the drawing made it difficult. Can we construct a small example of our own that exhibits the same problem? This is a decision to make while we can still compare the two.

![Can the engineer make a tiny file that still causes the slowdown? Try carrying one difficult tree into an otherwise empty document.](scenes/123-b.svg)

I can imagine two organizations paying for exactly the same service and shipping exactly the same improvement. One has access to the program and the report of how much faster it became. The other can show a new programmer a particular kind of drawing that defeats an otherwise good idea. I expect the difference to become apparent the next time someone proposes that idea in another part of the company.

I would be willing to let an agent do the work all over again. I would still like the company to own two things I would have difficulty asking the agent to reconstruct. Keep the simplest version we turned down. Keep an example of what made us turn it down.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** O. Careers, institutions, and the economics of expertise | **Candidate tags:** computer-science, sociology-of-science

Reading leads: organizational learning (Argyris and Schön), knowledge management, institutional memory, and data governance. Use a hypothetical account unless access to a documented workflow is available. Distinct from 106: this concerns an organization retaining knowledge generated through delegated investigations.

</details>
