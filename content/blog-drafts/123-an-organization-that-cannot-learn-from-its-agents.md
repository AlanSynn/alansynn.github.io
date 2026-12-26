# An Organization That Cannot Learn From Its Agents

If I wanted to know how much a company had learned from its AI agents, I would give a second team of engineers the last program the agents improved. Then I would tell them that one of the original constraints had disappeared. Which line of code would they take out first?

Suppose an AI agent has made a drawing program faster. The company ships it. A year later a programmer discovers a surprising amount of code devoted to deciding which parts of a drawing to keep in memory. The new machine has twice as much memory as the old one. Does the company still need that code?

If I could leave the programmer one table from the original investigation, I think it would look something like this. These are hypothetical measurements for opening the same large drawing on a test machine. To ship a version, we had to keep the peak at or below 2 GB.

| What stays in memory | Time | Peak use |
| --- | ---: | ---: |
| Nothing between passes | 8 s | 1 GB |
| Selected parts | 3 s | 2 GB |
| Everything | 2 s | 3 GB |

I have now given the programmer a good reason to try deleting much of the code that made our improvement possible. I have also given them a drawing to look for. If the drawings have doubled in size too, I may still need every line.

It is easy to imagine a service that can answer my question by running a new set of experiments. In some cases it might be cheaper to do that than to maintain a useful record of the old ones. What worries me is how the programmer will know to ask. The current program has a complicated way of choosing what to keep. Why would anyone suspect that the most promising improvement had already been implemented and thrown away?

I would be willing to let an agent do the work all over again. I would still like the company to own a copy of the drawing on which the simplest version exceeded our budget, and of the version itself.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** O. Careers, institutions, and the economics of expertise | **Candidate tags:** computer-science, sociology-of-science

Reading leads: organizational learning (Argyris and Schön), knowledge management, institutional memory, and data governance. Use a hypothetical account unless access to a documented workflow is available. Distinct from 106: this concerns an organization retaining knowledge generated through delegated investigations.

</details>
