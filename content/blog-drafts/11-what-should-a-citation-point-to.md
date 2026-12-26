# What Should a Citation Point To?

Consider a flattering sentence to find in somebody else's paper.

> We use the method of Synn et al.

I get a citation. What did they use?

Say our team used a pretrained model, an existing evaluator, and a search procedure produced with an agent. We find a result that was previously unknown. One researcher recognizes a useful constraint, another develops the evaluation, and the agent examines many candidate methods. A later researcher might reproduce the result with a different model and implementation.

## Following a result backward

For simplicity, say the second group reimplemented the algorithm from our paper, used a model released by a third group, and borrowed the script we used to evaluate ours. They discover an error in that script.

| What I want to know | Where I would look |
| --- | --- |
| Who proposed the algorithm? | Our paper and its predecessors |
| Which result could change? | Runs that used that script |
| Who found the error? | The second group's report |
| Who fixed it for everyone? | The patch and its history |

The trouble is that the little phrase *we use* has elided almost every interesting relationship in the table. I would have a much easier time following the paper if its authors had written that they used our definition of the operation, implemented it independently, and evaluated it with our code. I can agree with how they interpreted the definition, disagree with the implementation, and have a fairly urgent reason to talk to them about the evaluation.

Give the error a familiar form. Our script reports the average time to complete a task. It reads a file containing the start and end of each trial. When a trial never finishes, there is no end time to read. We have carefully computed an average over the jobs that finished. Someone who thinks they have measured the time it will take to get their entire workload through the system may now have a rather serious problem.

![One job is still running when the stack of completed jobs goes into the average.](scenes/011-a.svg)

Knowing that the second group used our script is a good reason to write to them. It is a very poor reason to demand that they correct their paper. Maybe every one of their jobs finished. Maybe they were explicit about the population they averaged over and reported the fraction that finished in the next column. Maybe somebody who wrote quite different software has made exactly the same mistake about the average. We get two different lists of papers if we follow the code and if we follow the interpretation of what it computes.

## Sending a correction forward

Now try doing the second search using the first reference. Some groups who cited us wrote their own evaluators. Others took the script from a later repository and have no reason to know who we are. A very diligent author could have cited every work that influenced their thinking and left me unable to reach the people who have to rerun their experiments.

I think this is a useful way of designing an experiment on scientific search. Start with a correction. Take away the list of papers that cite the original article. Ask a system to find the particular sentences in the literature I might have a reason to change.

A surprisingly good starting point could be the sentence *before* the reference to the software. How do the authors describe the result to a reader? Then find me the experiment that produced the number, the version of the code that computed it, and whatever the authors told us about the experiments that never finished. Give me one place where the same number is interpreted more cautiously. I could learn quite a lot about how a field uses a result in the process of trying to fix it.

There is an appealing reason to make this possible at the time of writing. The authors usually know which of their tables depend on a particular program. A reader a few years later may have to acquire a working knowledge of the whole project to find out. If I am already using an agent to run the experiments, why should that knowledge be so difficult to carry a few more steps into the paper?

I expect this to become a bigger problem as agents build systems out of other systems. I also expect the technical part of keeping track of what actually ran to become much easier. An agent can leave a detailed record of dependencies. I would like it to.

## What I get credit for

I am considerably less comfortable with the next step somebody might be tempted to take. Once we have such a detailed account of which pieces of software and data contributed to producing a result, we can tell each contributor exactly how much their work is used. Could we allocate credit that way?

If our script is the only one that implements the operation everyone has agreed to report, it can become one of the most widely used pieces of software in the field. I would be very happy to acknowledge the person who has been keeping it working across years of changes to the underlying system. But consider the researcher who discovers that reporting that operation was a particularly bad idea. If they make a good enough case, they could save the rest of us the trouble of ever running the program again.

The successful version of their career leaves a fascinatingly small trace in the record of what people used to produce their results. An entire column disappears from our tables. It may be difficult for a new student to find out why we used to pull the numbers out of a file that way. The better we get at automating the ordinary operations of research, the more I worry about using a very accurate record of those operations to estimate the value of a person who thought of something else.

A conventional reference is useful precisely because it gives us a reasonably stable way to locate knowledge within a large literature. It need not describe every dependency or computation. But its simplicity becomes a problem when we interpret counts of references as though they were a complete representation of the people whose abilities made the work possible.

There is another reason for keeping these records separate. Suppose the second group first notices the problem because a student looks at two motions with identical scores and insists that one of them is obviously wrong. She convinces the group to spend a week finding out why. Her name can be absent from every file in the dependency chain.

![The same illustrative score accompanies two different reaches. One hand misses the cup.](scenes/011-b.svg)

If I want to give her credit, I have to explain the relationship between those motions and the mistake about time. Perhaps one of the figures never completed a movement. It had an astonishingly good average for the few movements it did complete. Somebody had to notice what was missing. A name on a list of contributors is useful. The part of the story that would make me seek her out to discuss another evaluation is what she knew enough to question.

For a student thinking about entering a field this may be the most useful citation I can provide. She has a way of looking at the work. It is possible to learn some of it from a sufficiently careful description of that afternoon, even if the software that made the mistake has long since disappeared.

I would find it strange to invite her to put her name on a patch in order to establish that she contributed something. In writing about the discovery I can tell you what she saw, why the rest of us missed it, and what she persuaded us to do. I wish we were as ambitious about the precision of that sentence as we are about identifying the exact version of the software.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** The institutions of knowledge | **Candidate tags:** academia, sociology-of-science

Reading leads: data and software citation principles, the CRediT contributor taxonomy, Robert Merton on scientific priority, and scholarly work on the Matthew effect. Verify the standards' current terms and actual deployment. Distinct from Reproduction After the Agent: this essay is about reference and credit, not independent corroboration.

</details>
