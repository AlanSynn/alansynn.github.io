# The Image Is Finished. The Artifact Is Not.

The first thing I want to do with a beautifully generated dining chair is make five copies. Now shorten the legs of just one. Then ask them to change the shape of the back on all six. The first request rewards the ability to separate a copy. The second rewards the ability to keep an old relationship alive through that separation.

![Six chairs. Only one gets shorter legs. All backs then become rounded, including the one on the shorter chair.](figures/025.svg)

A file that offers a choice between six independent objects and six identical instances can be maddening here. I want to know which relationships between the chairs I can still name after my first exception. That seems to me a more discriminating description of the artifact than the number of parameters in the file.

![One seat goes down. Now change every back. Did the short chair keep both edits?](scenes/025-a.svg)

I am interested in this problem partly because of how uninteresting it is to look at. If I show you the last frame of the figure in a graphics paper, you have very little reason to be impressed. I can draw it with almost anything. The interesting part is what I need to say to get from one row to the next.

## An image is an observation of something

Sometimes the image is exactly what we need. A person making a poster may only want a particular composition. If a generative system produces it, and the person has no intention of changing it, producing a more elaborate representation may have little value.

In another activity, the image is one observation of a working artifact. A person may need to turn an object around, change the material, move a part of it, or place it into a new environment. The artifact has value partly because of the observations and changes it makes available.

[Birth and Death of a Rose](https://arxiv.org/html/2412.05278v2) is a particularly interesting example. Geng and colleagues study the generation of dynamic object intrinsics, including geometry and appearance over time. The authors present evolving objects that can be examined under different views and lighting conditions. The time-dependent object supplies a representation for generating a family of observations rather than a single fixed animation.

The paper also evaluates visual results. Its comparison includes quantitative preference judgments and CLIP scores. These measurements give the authors evidence concerning the compared outputs. A separate part of the contribution is that the proposed representation supports operations that some comparison methods do not provide in the same form. A person can change the lighting in a scene while keeping the generated object at a particular point in its development.

I like the question “Can we see the same rose tomorrow?” It has at least two readings. Come back tomorrow and show me the flower exactly as it was when I left. Or let a day go by in the life of the flower and show me what happened to it. A representation of an evolving object gives me a particularly satisfying way of distinguishing those requests. Now I can ask for the two observations from the same viewpoint.

## What should remain the same?

Consider an animator who has designed a character and a small movement. They like the movement but want the character to be a different color. The change sounds simple. To understand what it means, we have to identify the properties that should remain unchanged.

![Change the plumage during a bow. The bird should keep the timing of the movement.](scenes/025-b.svg)

The character should probably retain its shape. Its motion should still have the same timing. The color of another object should perhaps remain the same. The appearance of the scene may need to change in some respects because light interacts with the new material differently. The desired operation involves a collection of relationships among properties.

A representation can help make those relationships available. If the geometry, material, and motion are separately manipulable, the animator has a way to specify the intended change. The representation may also make it possible to reproduce the change, examine its consequences, and return to an earlier decision.

The relevant invariants may include decisions made by another person. A colleague who has already prepared a part for fabrication may need its mounting holes to remain compatible while the surrounding object changes. A representation that preserves the relationship gives the group a way to continue the same project. Producing a plausible replacement object may instead create a new project.

This does not mean that all relevant relationships are simple to encode. A person can have a particular idea about a character's identity that is difficult to describe in terms of geometry and material. They may want a movement to feel similar even when the underlying trajectory changes. The useful notion of sameness depends on the activity.

A generative editor might become exceptionally good at inferring the properties the person wants to keep. It may produce a revised image or scene that satisfies the request more conveniently than a traditional authoring tool. In many cases that is precisely the form of assistance the person needs.

## Work that has to survive the next decision

Imagine that two designers are collaborating on a mechanism. One is interested in the motion of a figure, and the other is preparing parts that can be fabricated. The first designer decides to change the motion. The second has already made a number of decisions about the placement of components.

A system that produces a new, plausible mechanism after each change may be very good at solving the individual generation problem. But if each generation discards the fabrication decisions the second designer has made, it will create work for the group. They need to understand how the next result relates to the object on which they have already worked.

Here it is quite possible to agree to preserve something that makes the new motion impossible. I want the software to be able to tell me that. If I have to choose between lengthening a link and moving a shaft, a hole that my colleague drilled yesterday gives me a very good reason to prefer one solution. There is no way to infer that preference from the geometry of the two proposals.

There will be situations where maintaining those relationships is more expensive than making a new artifact. If the original decisions are no longer useful, starting over may be a very good choice. A designer should be able to decide whether to preserve an earlier design, revise it, or discard it.

What I would like to investigate is the cost of preserving something through change. It matters when a representation is passed between people, when a project extends over several days, or when an object is incorporated into a larger design. These are ordinary conditions of creative work that may not be visible in an evaluation of the first generated result.

## Evaluating what happens afterward

Suppose we are comparing two systems that generate a three-dimensional object. We can examine the quality of their renderings and the efficiency with which they produce them. If the intended use involves further authoring, I would like the evaluation to continue beyond that point.

Give someone an object and a meaningful next task. Ask them to change the lighting, modify a part, alter the timing of a movement, or fit the object into a surrounding design. Observe which properties survive the operation, what the person has to specify again, and whether they can recover from an unsuccessful change.

For some tasks, the evaluation can have a precise numerical definition. We can test whether a dimension or a constraint is preserved, or measure the deviation of a trajectory. For others, people may need to examine the revised artifact and decide whether it retains an expressive quality they care about. The result of that inspection can guide the next decision.

A useful evaluation would describe why the selected operations matter. There is no general reason to require every generated image to support arbitrary geometric editing. Nor is there a reason to reject regeneration when a person can reliably obtain the result they want through another request. The intended activity should determine the meaning of the comparison.

One final complication. I can produce all three rows in my picture using six completely unrelated chairs, if I know in advance what the requests are going to be. At the end of the demonstration, pick one of the backs and ask the designer how many other chairs will change when they change it again.

I would be very happy to see that question in the discussion of a beautiful rendering. I think it would give some exceptionally good graphics work a chance to be appreciated for what is missing from the picture.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** Graphics, fabrication, and making | **Candidate tags:** computer-science, philosophy-of-science, ai

- Geng et al., Birth and Death of a Rose, CVPR 2025, arXiv:2412.05278v2, §3 and §6.2; paper and public CVF figure checked. Use the stated time/view/illumination operations and the actual comparison scope. No claim of physically unique intrinsics, general geometry-editing support, or a completed authoring study is made.
- All chair, animator and mechanism collaboration examples are hypothetical. The evaluation procedures are proposed experiments, not completed evaluations.
- Separate this artifact-lifecycle argument from 01 (evidence for a phenomenon), 29 (authoring vocabulary), 53 (lighting/material decomposition), 56 (geometric structure), and 63 (representation transfer). Author approval and independent human reading remain pending.

</details>
