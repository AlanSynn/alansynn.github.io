# When the Reviewer Has an Agent

I can think of a fairly unpleasant outcome of introducing agents into peer review. Every objection is reasonable. I agree that each of the suggested experiments is worth doing. And I cannot think of a single paper, including my own, that I could recommend accepting.

The asymmetry could become severe. Writing a new question about a model may take seconds. Collecting new data, recruiting participants, or conducting a physical experiment can take weeks. An institution that permits unlimited demands because those demands are cheap to generate would transfer a large part of the reviewing cost to authors.

I am very much in favor of giving a reviewer an agent. There is an asymmetry I would like it to work on in the other direction. If I can afford to investigate a suspicion before sending it to the authors, I may find out that I am wrong.

## A criticism that can be inspected

Consider two ways to challenge a method. In the first, a reviewer writes that the method might be sensitive to the initial configuration. In the second, the reviewer provides two configurations that satisfy the stated conditions, describes the experiment, and shows that the result changes substantially between them.

![A reviewer can show the initial pose. Release the same little pendulum from two different heights.](scenes/010-a.svg)

The first criticism can be useful. It suggests a concern that the authors may not have considered. The second provides something with which both parties can work. The authors can inspect the configurations, determine whether they belong to the intended task, and try to explain the difference. The reviewer can reconsider the criticism if there is a mistake in the experiment. Other researchers can eventually learn something from the exchange.

Doing this kind of work has a cost. A reviewer needs to understand the method, find the materials, set up the environment, choose an intervention, and interpret the result. For many submissions, carrying out even a small part of the work would take a considerable amount of time. It is reasonable for a reviewing institution to limit how much it expects from a reviewer.

An agent may reduce some of those costs. It might locate the relevant code and help construct the configurations. It might inspect whether two implementations differ in their treatment of a variable, or help locate the evidence behind a claim about a previous paper. What it discovers could make the review more specific.

The result would still need interpretation. Suppose an agent finds a motion that the implementation cannot generate. Is the motion outside the method's stated domain? Was the implementation configured correctly? Is the behavior a failure of the proposed method or of a dependency? The existence of an executable criticism does not settle these questions. It makes them possible to discuss.

## What the available evidence tells us

There is already evidence that language models can play a role in reviewing. Liang and colleagues' [study of language-model feedback on research papers](https://arxiv.org/abs/2310.01783), for example, investigates whether feedback produced by GPT-4 overlaps with feedback provided by human reviewers and whether researchers find it helpful. The study concerns a useful form of feedback. It does not establish that a model can independently verify the scientific claims in the papers.

A more direct intervention in an actual review process was studied by Thakkar and colleagues in [A Large-Scale Randomized Study of Large Language Model Feedback in Peer Review](https://doi.org/10.1038/s42256-026-01188-x), published in 2026. The experiment involved over 20,000 reviews at ICLR 2025. A system provided feedback to reviewers about problems in their reviews, including vagueness and misunderstandings of the submission. The authors report that 27 percent of the reviewers who received feedback revised their reviews, and that revised reviews receiving the feedback were judged more informative in a blinded evaluation.

I find this result interesting partly because of the role assigned to the system. The intervention supported people who were already writing reviews. It did not give an autonomous system the authority to determine the scientific merit of the submission. Nor should an improvement in informativeness be read as proof that every additional criticism was correct.

## The experiment I left out of my review

Suppose the reviewer's agent has run forty variations and found one that reverses a ranking. The useful question for the reviewer is wonderfully old-fashioned. Would I have asked for that variation if it had made the authors look better?

Here is how much the wording of one sentence in the submission matters. Assume that the variation is valid, reproducible and within the stated range.

| What the authors wrote | What one reversal establishes |
| --- | --- |
| Wins for every initial pose | The sentence is false |
| Wins for most poses people use | We need to know who uses this pose |
| Wins on our test set | Check whether this pose was in it |

I would send the authors the other thirty-nine outcomes as well. A single reversal may settle a universal claim. For a claim about typical use, the choice of that particular case is itself an argument the reviewer owes the authors. It seems reasonable to apply the same suspicion of selective reporting on both sides of the review form.

![Pull out the run that changed the ranking. The rest of the pile belongs in the review too.](scenes/010-b.svg)

A reviewer may need the original data, the exact configuration of an experiment, or a record of a particular case. For a graphics contribution, they may need to examine a generated object from a different viewpoint. For a systems contribution, they may need to inspect the distribution of behavior that has been summarized in a table.

A convenient artifact is not necessarily an adequate one. An implementation that runs may still conceal assumptions shared with the data or evaluation. A demonstration that looks convincing may not establish the stated range of conditions. Authors should be able to describe the boundary of the evidence rather than make every possible use of the artifact a part of the contribution.

I would also distinguish a result that changes the assessment of a paper from an experiment that would merely extend it. A reviewer may establish a failure within the conditions promised by the authors. Another experiment might instead reveal how the method could be developed for a new task. The latter can be valuable without creating an obligation for the authors to carry out the next research project.

It bothers me that I might find it easier to explain an objection to a paper I can run than to a paper whose authors gave me very little to work with. If the first group receives forty requests and the second receives a mild complaint about reproducibility, I have taught the next group of authors something about how much to disclose.

There are other issues. Several agents may rely on similar training data, assumptions, or sources. Apparent agreement among their criticisms need not be independent corroboration. A reviewer may find a persuasive claim in an agent's response and repeat it without checking the original evidence. Confidential submissions cannot simply be transmitted to whichever external system seems convenient. Venues would need clear policies about authorized access, artifact execution, confidentiality, and the responsibility for resulting judgments.

## Making the reviewer spend a little time

There is a useful asymmetry in what the two parties know. The authors may be able to run an experiment easily and have very little idea why I would care about it. I know exactly which sentence in the introduction made me uneasy and which conclusion I would be unwilling to draw without the experiment. Even an excellent agent with full access to the artifact will have some difficulty telling them what I have decided to leave out of my review.

Here is a small change I would make to a review form. Under each experiment I ask the authors to perform, give me room to describe two plausible outcomes and how each would affect my recommendation. Allow me to leave it blank and list the experiment as a suggestion.

Some of the most interesting ideas I could offer another researcher would go in that second category. I would be very happy to receive them myself. I would be even happier to be able to write back after the deadline when I had something interesting to tell the reviewer.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** The institutions of knowledge | **Candidate tags:** academia, sociology-of-science, ai

- Liang et al., arXiv:2310.01783: abstract and study description support the bounded feedback claim. No artifact-verification result is attributed to it.
- Thakkar et al., Nature Machine Intelligence 8, 326–336 (2026), DOI 10.1038/s42256-026-01188-x: publisher abstract and study description checked. The 27 percent denominator is reviewers who received feedback; informativeness applies to the evaluated revised reviews. The paper does not demonstrate autonomous correctness or acceptance decisions.
- Motion and reviewer scenarios are hypothetical. Artifact inspection, institutional consequences, and governance recommendations are prospective reasoning.
- Keep this essay separate from 07 (independence of replication), 11 (citation), and 12 (literature synthesis). Author approval and independent human reading remain pending.

</details>
