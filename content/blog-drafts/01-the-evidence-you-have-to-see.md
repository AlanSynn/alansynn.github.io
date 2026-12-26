# The Evidence You Have to See

One thing I like about [Birth and Death of a Rose](https://openaccess.thecvf.com/content/CVPR2025/html/Geng_Birth_and_Death_of_a_Rose_CVPR_2025_paper.html), a paper by Chen Geng and colleagues at CVPR 2025, is the kind of object it gives us to examine. A rose opens and withers. I can inspect its shape at different moments, look at it from another direction, and change the lighting. Those operations let me investigate the changes in the flower rather than simply watch a particular recording of them.

Coming from systems, I have a fairly strong attachment to a particular way of evaluating research. If I tell you my program is faster, you can ask me to run yours. We have to agree on the workload, the hardware, and many other details. But at least we can start an argument about the difference between two answers to the same question.

What bothers me about the rose is that I can imagine doing a very careful version of that comparison and leaving out much of what made me want to read the paper.

## What exactly did the paper make?

RoSE4D addresses the generation of evolving object geometry and material properties. It uses pretrained two-dimensional image generation models to guide the construction of a four-dimensional representation. Here the fourth dimension is time. The representation supports rendering at different times and from different viewpoints and lighting conditions. The [project page](https://chen-geng.com/rose4d/) contains examples of the resulting visual assets.

It is worth taking the time to understand what kind of asset this is before looking at the comparison table. Suppose I am making a scene in which a candle melts beside a window. A video generator could provide a convincing clip of a melting candle. The clip might be entirely sufficient for my purpose. But if I need to move the window, change the position of the candle, or coordinate its melting with another event, I would benefit from having an object whose shape and appearance I can render under those new conditions.

![Move the window. Which side of the candle should be in shadow now?](scenes/001-a.svg)

The authors do report quantitative results. In Section 6.2 of the [paper](https://arxiv.org/html/2412.05278v2), they compare rendered results with competing dynamic generation methods. They report a study with 95 participants who chose preferred results according to three criteria, and they include CLIP scores. Because the dynamic comparison methods do not supply the complete set of evolving intrinsics, comparison on common renderings addresses only part of the new task.

That last detail interests me. A common evaluation requires the methods to share something that can be compared. A new representation may make something available that the previous methods did not provide. The common part of the evaluation can tell us whether the results have become more convincing on familiar terms. Another part of the contribution concerns what we can now do with the result.

## What I would do with one more rendering

Suppose I have two pictures of a rose. In one the petals have begun to open. In the other I can see the inside of the flower. Did the rose open, or did the camera move? I might be able to make a good guess from the pictures. But the representation gives me a much more interesting way to answer.

| In this thought experiment | Earlier | Later |
| --- | --- | --- |
| Looking from the side | First picture | **Keep the camera here** |
| Looking down | **Look down earlier** | Second picture |

Read the diagonal first. Those are the two pictures I had. Either empty position in my original collection gives me a comparison across time and a comparison across viewpoints. I can render the later flower from the side, or go back to the earlier flower and look down. Having a third picture matters a great deal. Having a way to ask for *that particular picture* matters even more.

I have spent a good part of my time in graphics and HCI thinking about how people can change a movement. The first time someone shows me a movement I like, I rarely know very much about how I want to change it. Something about the result gives me an idea. I want to keep one part and see what happens if I change another. In that sense the third picture is a surprisingly good description of what I want from an authoring tool.

A carefully presented example can answer some of those questions. It can establish that an operation is possible in a specified setting, or reveal an important distinction in the behavior of an artifact. That is a narrower claim than establishing that an operation works reliably across a population of users and inputs. The narrower claim can still be consequential.

I sometimes find that a newly introduced capability is treated as though the field already knew what all its important properties were. We ask for a large comparison before we have spent enough time looking at the new thing. This can be particularly limiting in graphics, where the work often produces a representation through which people can begin to ask questions that were previously difficult to formulate.

There is a parallel in research through design. In his [2012 essay](https://researchportal.northumbria.ac.uk/en/publications/what-should-we-expect-from-research-through-design/), William Gaver considers the diversity of design research a natural feature of an activity that generates new possibilities. He proposes that realized artifacts and accounts of them can play a central role in the development of design knowledge. The connection I see with graphics is the way a new artifact can give us something concrete through which to investigate an idea.

## Why a video can be evidence

Suppose a generated character looks convincing in a still image. When it moves, a viewer notices that its shoulder seems to detach from the rest of the body. The defect is understandable as a relation that appears over time. A number summarizing the quality of individual frames may capture some effects of the defect, but it may not help the viewer understand what actually went wrong.

A video gives the viewer access to the sequence. It lets them inspect how the parts move together and develop an account of the problem. Another viewer may notice something different. Someone who works with rigging might recognize a problem in the way the character deforms. An animator may be more concerned with the timing of the gesture.

The video does not give us an unmediated view of the system. Someone chose the inputs, the camera path, the playback speed, and the examples. The rendering itself is produced by a particular representation and renderer. A video can conceal a defect as easily as it can reveal one.

An interactive demonstration can provide another kind of evidence. A viewer can choose a position or a time that the authors did not choose for them. That gives the viewer a different opportunity to challenge the claim. It does not eliminate selection bias in the examples supplied, and it tells us little about instances that were never generated. But it makes some of the author's decisions about presentation less restrictive.

We should also distinguish the evidence a viewer obtains by examining a video from the evidence obtained through a study of people using a system. A study can investigate how people interpret a movement, how they develop a design, or how their activities change over time. These questions require observations of people in an appropriate setting. A rendered result cannot stand in for such a study.

Imagine sending the authors a peculiar request for a supplementary video. Start with the wilted flower, hold the camera still, and wind the flower back to the bud. Now move the camera to the other side and wind it forward. Stop at the same intermediate instant in both films. Pick one bent petal and ask a colleague to find it again.

![Hold the camera in place. The outer petals turn away from the bud as it opens.](scenes/001-b.svg)

If the same petal appears attached to a different part of the stem when I change the view, I have something quite specific to show the authors. If its attachment and its neighbors agree across views, I have learned a little about the consistency of this representation. I still know almost nothing about whether a living rose could have grown that way. I like this request because it gives the skeptical reader a job a more beautiful trailer cannot do for them.

## What a comparison leaves out

I expect machines to dominate much of the research organized around repeatable, executable comparisons. Once a test can guide a search, an agent can propose a change, run the test, and use the result to choose the next change. More capable systems can repeat the process and improve the search procedure. This is a powerful mechanism for improving methods. It will also change what it means for a researcher to present a better number.

Many visual problems will enter that process. An agent can learn to judge artifacts, generate them, and search for representations with desirable properties. There is no reason to assume that a quality visible to a human must remain inaccessible to a machine. A new visual capability may eventually become easy to reproduce.

That possibility makes me want to be a little more precise about my objection to the comparison. If tomorrow somebody gives me a test for whether a petal remains attached as the camera moves, I will happily use it. I can imagine many cases where an automated test would catch things I missed. I would also want to know how we came to care about that particular error.

At the beginning of this essay I was comparing two programs. By the middle I was comparing two moments in the life of the same flower. I think we sometimes underestimate how much research it takes to make that second comparison possible.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** Evidence after the scoreboard | **Candidate tags:** philosophy-of-science, computer-science

Primary source checked: Geng et al., CVPR 2025, [paper](https://arxiv.org/html/2412.05278v2), Sections 3 and 6.2; [CVF record and PDF](https://openaccess.thecvf.com/content/CVPR2025/html/Geng_Birth_and_Death_of_a_Rose_CVPR_2025_paper.html), including first-page figure. Section 6.2 reports 95 participants, three preference criteria and CLIP scores. Comparisons concern shared renderings; no claim of biological accuracy or a qualitative ethnographic study is made. Gaver's institutional abstract was inspected; used for his methodological argument, not an empirical finding. Project page was inspected, but supplemental animations were not independently played or evaluated. All additional scenes are hypothetical. The prediction about automated evaluation is developed separately in draft 02.

Editorial status: source-checked at the level stated above; author approval, independent human reading, and publication conversion remain pending.

</details>
