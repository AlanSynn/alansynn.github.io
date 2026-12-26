# The Literature Nobody Can Read

**Status:** editorial draft / argument development | **Theme:** The institutions of knowledge | **Candidate tags:** academia, sociology-of-science, computer-science

A field can possess a result without being able to use it. Somewhere in its literature there may be an experiment that addresses a question researchers are currently asking. If nobody can find the relevant observation, recognize what it establishes, and connect it to the new question, the community may behave much as it did before the experiment was conducted.

This is a concern about the growth of research that goes beyond the number of papers people need to read. A published result has a practical life in the collective understanding of a field. The way that result is retrieved, summarized, and connected to other results affects that life.

Suppose a paper reports a small performance improvement. In an ablation, its authors discover that the improvement depends on a surprising relationship between two components. A literature search that prioritizes papers with the best scores might give relatively little attention to the paper. A summary that concentrates on the main comparison might omit the observation about the components. Yet that observation could be the useful starting point for another researcher.

Agents could help enormously with this problem. They can search for relevant work, compare explanations, and identify relationships that a person reading papers individually might miss. I would like them to become better at recovering the conditions under which each result matters, rather than simply assigning relevance or importance to a whole paper.

The synthesis itself can also be mistaken. Suppose two studies use the same word for different properties of motion. A system that collects their findings under one heading may create an apparent disagreement where there was none. I would want to recover the definitions and the original observations before accepting the relation proposed by the summary.

A synthesis should let a reader investigate a disagreement. If two papers reach different conclusions, show which tasks, populations, or assumptions differ. If an important result appears only in a supplemental experiment, preserve the route to the experiment. The reader should be able to examine the basis of the summary and discover that a proposed connection is mistaken.

Here is a task I would give a literature agent. Find two papers that a reader would be tempted to put in the same column. Write the footnote that would persuade an editor to separate them.

For motion, one paper might measure the distance from a generated point to the nearest point on a target path. A second measures distance to the target at the same instant. A dancer who arrives a beat late can trace the entire first path perfectly. I want the agent to bring me that dancer, along with the two lines in the methods sections that explain why the scores would differ.

A bibliography arranged around the smallest example that separates two methods would be worth reading even in a field with very few papers.

## Source plan

Reading leads: information overload in science, systematic review methodology, literature-based discovery, and retrieval evaluation. Related checked source: [Liang et al. on scalable feedback](https://arxiv.org/abs/2310.01783), used only to motivate the emerging capacity of research-facing agents. Do not claim a quantified growth rate without data.
