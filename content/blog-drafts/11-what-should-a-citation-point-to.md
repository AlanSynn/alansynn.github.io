# What Should a Citation Point To?

Consider a flattering sentence to find in somebody else's paper.

> We use the method of Synn et al.

I get a citation. What did they use?

Say our team used a pretrained model, an existing evaluator, and a search procedure produced with an agent. We find a result that was previously unknown. One researcher recognizes a useful constraint, another develops the evaluation, and the agent examines many candidate methods. A later researcher might reproduce the result with a different model and implementation.

For simplicity, say the second group reimplemented the algorithm from our paper, used a model released by a third group, and borrowed the script we used to evaluate ours. They discover an error in that script.

| What I want to know | Where I would look |
| --- | --- |
| Who proposed the algorithm? | Our paper and its predecessors |
| Which result could change? | Runs that used that script |
| Who found the error? | The second group's report |
| Who fixed it for everyone? | The patch and its history |

Now try doing the second search using the first reference. Some groups who cited us wrote their own evaluators. Others took the script from a later repository and have no reason to know who we are. A very diligent author could have cited every work that influenced their thinking and left me unable to reach the people who have to rerun their experiments.

I expect this to become a bigger problem as agents build systems out of other systems. I also expect the technical part of keeping track of what actually ran to become much easier. An agent can leave a remarkably detailed record of dependencies. I would like it to.

A conventional reference is useful precisely because it gives us a reasonably stable way to locate knowledge within a large literature. It need not describe every dependency or computation. But its simplicity becomes a problem when we interpret counts of references as though they were a complete representation of the people whose abilities made the work possible.

There is another reason for keeping these records separate. Suppose the second group first notices the problem because a student looks at two motions with identical scores and insists that one of them is obviously wrong. She convinces the group to spend a week finding out why. Her name can be absent from every file in the dependency chain.

I would find it rather strange to invite her to put her name on a patch in order to establish that she contributed something. In writing about the discovery I can tell you what she saw, why the rest of us missed it, and what she persuaded us to do. I wish we were as ambitious about the precision of that sentence as we are about identifying the exact version of the software.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** The institutions of knowledge | **Candidate tags:** academia, sociology-of-science

Reading leads: data and software citation principles, the CRediT contributor taxonomy, Robert Merton on scientific priority, and scholarly work on the Matthew effect. Verify the standards' current terms and actual deployment. Distinct from Reproduction After the Agent: this essay is about reference and credit, not independent corroboration.

</details>
