# The Literature Nobody Can Read

If a machine offers to read five hundred papers for me, I have a small request before it begins to summarize them. Find two papers that a reader would be tempted to put in the same column. Write the footnote that would persuade an editor to separate them.

Consider two papers that report the position error of a moving point in centimeters. A dot follows the circumference of a circle, exactly as instructed, except that it is a quarter turn late. How good is it?

![The dot lies exactly on the path. At the requested instant it should be a quarter turn farther along.](figures/012.svg)

I can write a perfectly correct review in which both papers are about motion, both quantify accuracy, both measure distance in the plane, and both use the same units. I can even convert the results to millimeters for you. In one paper every point the dot visits is on the desired path. In the other, at every instant, it is an entire chord away from where it should be.

![The two feet follow the same path around the pedals. One is a quarter turn late.](scenes/012-a.svg)

## A footnote worth a second paper

There is an objection to my footnote which makes the example more interesting. In making the second comparison I have had to decide when the two motions began. Let the person evaluating the program turn the clock forward by a quarter turn before measuring anything. The error disappears again. I can now find a third paper whose method section explicitly says it measures the distance to the target at the same instant, and whose results are indistinguishable from those in the first paper.

In many applications I would be very grateful for this adjustment. If I have two recordings of somebody walking, the time at which I happened to press the record button may be a fairly inconsequential property of the walk. Let me slide one recording along the other until the feet are in the same part of the stride. I might be interested in whether the person spends more of the stride with a foot on the ground in one recording. I would be quite irritated if what I learned was how long the camera operator waited before pressing the button.

Now I have a better question to ask my literature agent. Which variations in the motion was the author willing to forgive in the process of putting the two recordings next to one another? In the first paper we could forgive a dot going the wrong way around the circle. In the third we can forgive starting late, but a dot going around at twice the speed would eventually get into trouble. I can learn something from each score because of the particular differences it allows me to ignore.

I care a great deal about that distinction when designing a mechanism. I may be delighted with the first result until I attach a second character whose hand is supposed to meet the first one's. A paper I had filed away as having solved my problem suddenly has very little to say about it. The drawing has acquired a second character. Nothing in either paper has changed.

In fact I might have to go back and read the part of the paper about collecting the data. If the two characters were recorded together, the common clock could be the most useful information available to me. If each movement was cut out of a different performance and made to start at zero, I may have to decide for myself how the characters should meet. Two identical equations for accuracy can have quite different consequences depending on what was done to the recordings several pages earlier.

## What I hope to find in a bad paper

A field can possess a result without being able to use it. Somewhere in its literature there may be an experiment that addresses a question researchers are currently asking. If nobody can find the relevant observation, recognize what it establishes, and connect it to the new question, the community may behave much as it did before the experiment was conducted.

Suppose a paper reports a small performance improvement. In an ablation, its authors discover that the improvement depends on a surprising relationship between two components. A literature search that prioritizes papers with the best scores might give relatively little attention to the paper. A summary that concentrates on the main comparison might omit the observation about the components. Yet that observation could be the useful starting point for another researcher.

Let one component be an operation that lines up the recordings and the other an algorithm for generating a new walk. The authors switch off the first operation and find that nearly all of the advantage of their algorithm goes away. They explain this as a limitation. They would reasonably prefer to have a method that worked well on an arbitrary pair of recordings. I could have passed over the paper several times because a plot on the first page showed another method working much better.

If I am trying to find out how sensitive a comparison of walks is to the choice of a starting instant, I have just been given a useful experiment. I may be able to use the same pairs of recordings to investigate which aspects of a walk are most affected. I would be particularly interested in the cases in which the order of two methods reverses. It is quite a lot to ask of an abstract to contain a good account of the paper I might write with this evidence.

The phrase *bad paper* is doing some unfair work here. I have allowed a judgment about how much I care for a particular contribution to determine whether I see an experiment whose authors had a good reason to interpret it differently. Multiply this decision by everyone who enters a field through the same short list of papers and a result can be known to quite a few people in one sense and be very difficult to rediscover in another.

## Giving the reader something to vary

I expect agents to be much better than I am at keeping up with a literature. It would be a pity to use that ability to produce a shorter literature in which the same things are difficult to find. For any particular summary, I can change my question tomorrow in a way that makes yesterday's most reasonable omission the only part worth reading.

So I want to be able to start my search with these two characters missing each other's hands. Give me a paper whose measure would detect the failure and another whose measure would miss it. Take me to the two definitions, and let me change how the characters move until I understand where the difference matters.

![Watch the hands. Each one reaches the middle, but the handshake never happens.](scenes/012-b.svg)

This seems to me a good use of the ability to write programs. Implement just enough of the two measures to let me try a late dot, a fast dot, and one that turns around. Show me the line in the paper that justified letting the recordings slide. If that line turns out to be ambiguous, give me both programs. I now know what to ask the authors.

A system might succeed at all of this and occasionally return an article that is a very poor answer to the query with which I began. I think that is a price I would be happy to pay. There is an upper bound on how useful a list of articles can be to me if I can ask for things only in the vocabulary I had before reading them.

A bibliography arranged around the smallest example that separates two methods would be worth reading even in a field with very few papers.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** The institutions of knowledge | **Candidate tags:** academia, sociology-of-science, computer-science

Reading leads: information overload in science, systematic review methodology, literature-based discovery, and retrieval evaluation. Related checked source: [Liang et al. on scalable feedback](https://arxiv.org/abs/2310.01783), used only to motivate the emerging capacity of research-facing agents. Do not claim a quantified growth rate without data.

</details>
