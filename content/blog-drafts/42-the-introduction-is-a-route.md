# The Introduction Is a Route

Try stopping the introduction a sentence before the name of the system appears. Ask a reader what they would try with a pencil. If their idea would work, we owe them an explanation of why we built a machine. If it almost works, their first difficulty may be exactly where the technical explanation belongs.

For a motion sketch the pencil does a very good job of showing me where a flower should go. Turn the sheet over. Where should I put the pivot? At this point I have a reason to read about mechanism synthesis that I did not have when I first picked up the pencil.

![A pencil can show the whole trip of the flower without telling us where to put a pivot.](scenes/042-a.svg)

I like this exercise because a reader can have a better solution than mine before I have had a chance to bias them toward it. That would be an excellent reason to discover that my introduction was missing something. It could also be a fairly serious problem with the rest of the paper.

## Beginning with the activity

In [MotionSmith](https://doi.org/10.1145/3772318.3791545), the activity we were investigating was automata making. An automaton is a mechanical object whose parts move in a coordinated way. A maker might turn a crank and produce a sequence of movements in a figure.

![Marc Horovitz’s tin robot, from the paths of its limbs to the crank behind the figure.](../../public/images/motionsmith/motionsmith-case-marc.webp)

*Marc Horovitz’s tin robot, from the paths of its limbs to the crank behind the figure. [MotionSmith](../projects/motionsmith.md).*

There is a problem involved in making such objects that is easy to understand without knowing much about mechanical engineering. A person wants to create a particular movement. They need to find a physical mechanism capable of producing it. They have to make and assemble parts that will operate together. Each of those activities can affect what they eventually want the figure to do.

Once we have this picture, we can begin to understand why computational tools are useful. A computer can help search for a mechanism with a desired behavior. It can simulate its movement before the parts are made. It can prepare drawings to help the maker fabricate the mechanism.

It is also possible to see where the conventional formulation of the problem becomes too restrictive. Suppose a maker draws an initial movement and asks the computer to find a mechanism that follows it. The computer may treat the drawing as a fixed target. The maker may be using the drawing to discover what kind of movement they want. When the computer shows a different movement, the maker may find it more interesting than the original one.

The published MotionSmith paper places the problem in the context of that creative activity. Its design is concerned with the relation between motion sketching, the exploration of mechanisms, and fabrication. I find this an important order in which to explain the work. A reader can understand why iteration across those activities matters before learning how any particular part of the system is implemented.

## What a contribution is a response to

Suppose we introduce a mechanism design tool by saying that existing methods offer limited support for creative intent. The reader may agree with the statement without knowing exactly what support is missing. We can make it more useful by showing a situation in which a person's intention develops through using the tool. A maker sees a candidate mechanism, notices that its movement has a desirable character, and wants to modify the earlier sketch while retaining some properties of the mechanism. We now have an idea of what the workflow should make possible.

The second description can also help us explain the scope of the research. We are investigating a particular relationship between the development of a motion idea and the search for a physical realization. The paper need not establish a complete account of creativity. It needs to tell us what we have learned about that relationship.

Here are three possible places to end the first paragraph of an imaginary paper on the same subject. Try to guess from each what I am going to show you in the results.

| Where I leave the reader | What I owe them later |
| --- | --- |
| No linkage follows the sketch closely enough | A closer fit |
| A beautiful motion can't be built | Parts that work together |
| A maker likes an accident in the simulation | A way to pursue the accident |

I can put the same figure of a mechanical flower under all three introductions. I might even describe exactly the same system. A table of path errors would be quite welcome in the first paper. In the third I have already given a reader a fairly compelling reason to question the importance of the smallest number in the table.

A broad motivation should not silently turn into a broad claim. A paper about one tool may be motivated by the difficulty of creative work and establish something much more specific about revising a motion. I would rather know precisely what the work helps us understand than arrive at the method expecting it to solve every difficulty named in its introduction.

## The technical explanation comes at a useful moment

When I explain a system to somebody, there is often a moment when the person becomes interested in a detail of the implementation. They may ask how the tool ensures that the pieces can move without interfering, or how a change to a joint affects the proposed mechanism. That question is valuable because the technical detail has acquired a purpose.

![The fixed piece is in the way. How far can the maker actually swing this arm?](scenes/042-b.svg)

I would like a research paper to create some of these moments deliberately. If a reader understands that a maker needs to explore several mechanisms while preserving feasibility, they have a reason to learn how the system organizes those alternatives. A description of the solver now answers a question rather than simply introducing another component.

There is an obvious limit to this approach. A paper cannot wait indefinitely to explain what its technical contribution is. A specialist may already understand the activity and want the central distinction from existing methods much earlier. A reader may also need a concise statement of the result before deciding whether to continue.

We can accommodate these needs without making the prose difficult. The opening can state the kind of problem and the nature of the contribution early. The following paragraphs can establish the relationships that make the contribution consequential. The technical account can become more detailed when the reader has the relevant vocabulary.

I have written [elsewhere](37-the-reader-has-no-context-window.md) about how much a short sentence can ask of a reader. I think there is a related temptation in writing a paper. By the time I sit down to write the introduction, I can explain how every component works. It takes a surprising amount of effort to reconstruct the state of mind in which I had a good reason to build one.

## A question that survives the introduction

For a tool such as MotionSmith, that question could concern how a person develops an idea for a movement while also finding a mechanism that can be fabricated. Someone from HCI might be interested in the person's opportunity to reconsider a design. Someone from graphics might want to know how the motion is represented and edited. Someone from mechanical engineering might be interested in which families of mechanisms the search can realize. The introduction gives these readers a common activity to which their more specialized questions belong.

A different paper may require a different arrangement. An algorithmic advance can be described through a small computational example. An empirical result may be best introduced by showing a surprising observation and explaining the accounts that could make sense of it. What matters is that the reader develops a reason for the next part of the argument.

One test I would use is to ask a reader who has only read the introduction to explain the work to someone else. They should be able to describe the activity, state the problem the researchers decided to investigate, and explain why the proposed change might matter. Their explanation need not reproduce the technical detail that belongs later in the paper.

I would ask one more question when they get to the results. Is there anything they were looking forward to seeing that I forgot to show them?

It would be rather embarrassing to get all the way through the paper and find that the person with the pencil still has a better way of making the flower. It would be considerably worse if they had given up looking for an answer before I got around to telling them why mine might work.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** Writing, explanation, and representation | **Candidate tags:** academia, education

Checked public MotionSmith CHI 2026 paper, Introduction, Sections 4.1–4.3 and 5.2.1, available [here](https://alansynn.com/motionsmith/static/pdfs/motionsmith-chi-2026.pdf); public [project](https://alansynn.com/projects/motionsmith/). Full-text extraction was available; PDF page-image calls failed due to file size/cache. Paraphrase the author's published work, not an invented account of drafting the paper. The route metaphor and reader exercise are editorial arguments; no experiment on introductions was conducted. Link to draft 37 as a companion, but avoid reproducing its linguistic findings.

Editorial status: source-checked at the level stated above; author approval, independent human reading, and publication conversion remain pending.

</details>
