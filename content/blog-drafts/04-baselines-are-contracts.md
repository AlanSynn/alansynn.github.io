# Baselines Are Contracts

When I read a systems paper I am quite comfortable asking why the authors gave their method something they did not give the baseline. More memory, a better index, a chance to look at tomorrow's requests. I still ask versions of this question in graphics. Sometimes I have trouble deciding what a fair answer would even look like.

Consider a reconstruction program that asks me to draw the outline of the object in the first photograph. I can give the same outline to a competing program, only to discover that it has no place to put it. We can compare the two products as sold. We can also pay somebody to make an adapter and study how much of the gap survives. I would keep both rows.

Here are three comparisons I could have meant when I asked the authors to be fair.

| Inputs to the two programs | What I can compare |
| --- | --- |
| The photographs alone | How well each program can work unaided |
| The photographs and a drawing for one | What I can get out of the two existing tools |
| The photographs and a drawing for both | What remains of the difference after I build the adapter |

The first row could take away the whole reason for inventing the new tool. The second gives us very little reason to claim that its underlying algorithm is better at inferring a shape from photographs. The third has a curious property. In order to be fair to the old method, I may have had to invent a new one.

If my claim is that the drawing supplies useful information, I can try a fourth comparison within my own program. Take away the drawing, or deliberately make part of it inaccurate. Where does the reconstruction change? If a drawing of the wrong outline works just as well, I have a serious problem explaining the contribution even if I win every comparison in the table.

As AI systems become components of many methods, the contract becomes harder to see. One system might use a pretrained model, extra computation at inference time, or access to an external tool. Comparing at equal inference cost can answer a different question from comparing the best attainable result of each system. Both questions are reasonable. The choice should follow the contribution being evaluated.

I think of a baseline as a contract between an author and a reader. If you can give me these inputs, and you care about this outcome, here is what you have reason to expect from changing methods. The reader gets to say that the contract is a very poor description of their situation.

The cost of the adapter tells me something the adjusted scores cannot. An artist with a stack of carefully prepared outlines may be willing to buy the first program precisely because somebody has already done the work of admitting those drawings into the computation.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Evidence after the scoreboard | **Candidate tags:** computer-science, philosophy-of-science

Checked example: [RoSE4D, Section 6.2](https://arxiv.org/html/2412.05278v2), which compares shared renderings because the prior methods do not supply all the same intrinsics. Reading leads: ML benchmark contamination, compute-budget comparisons, and HCI comparisons with expert workflows. Avoid claiming every baseline must produce identical outputs.

</details>
