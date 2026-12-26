# The Cost of a Perfect Default

How good would a recommendation system have to be before I would stop being interested in my friends' recommendations?

For the sake of argument, let it be perfect. Every time I ask for a short story, it recommends my favorite of all the stories available to me. Now let everybody who writes a story consult the same system about what I am going to like. I am considerably less sure that I want to live with the result.

## A good story among similar stories

In 2024, Anil Doshi and Oliver Hauser published [Generative AI Enhances Individual Creativity but Reduces the Collective Diversity of Novel Content](https://doi.org/10.1126/sciadv.adn5290). Participants in an online experiment wrote short stories. Some were offered ideas from a language model. Others wrote without that assistance. The researchers collected 293 stories and had other participants evaluate them.

Access to the generated ideas improved evaluations of individual stories, including evaluations of creativity and writing quality. The researchers also found greater similarity among stories written under the conditions that provided AI ideas, according to their embedding-based comparison. They investigated the relation between the stories and the generated ideas and found evidence consistent with writers being influenced by the suggestions they encountered.

There is an interesting distinction between the two results. A person can benefit from a suggestion and produce a better story. If many people encounter related suggestions, the collection of stories can become more similar at the same time.

The experiment concerns a particular short-story task and a particular kind of assistance. I would not use it to conclude that AI necessarily reduces the diversity of every kind of creative work. An AI system can produce many different ideas, and a person can use it specifically to investigate unfamiliar forms. It is possible to design a system that broadens the alternatives people encounter.

## What people accept is partly a record of what they were offered

Imagine a tool for generating an animation. It produces a character making a particular kind of gesture. Most people find the result satisfactory. The gesture becomes common among the animations created with the tool.

![Both figures can greet you. Start one with a wave and let the other nod instead.](scenes/020-a.svg)

Let the gesture be a wave. Here are two imaginary logs for the same number of sessions. In each, nine people in ten keep the wave when they see it first.

| Starting gesture | One possible outcome | Another |
| --- | --- | --- |
| Wave | 9 keep the wave | 9 keep the wave |
| Nod | 9 switch to a wave | 9 keep the nod |

In a product that always starts with a wave, I can collect another million observations in the first row. I will feel confident about an estimate of 90 percent and still have very little idea which column I am in.

The problem becomes more consequential if that record is used to determine what the system will offer in the future. Consider a hypothetical sequence in which a generated output is more likely to be accepted because it is convenient, and acceptance makes that kind of output more likely to be generated again. The system can become increasingly successful at producing the kinds of things its earlier choices made common.

To distinguish a popular default from a self-reinforcing one, we would need to observe how alternatives are presented and what happens to the feedback afterward. Comparing tools that offer different starting points but permit the same later edits could help isolate the effect of the starting point. Establishing a training feedback loop would require separate evidence about the training process.

What interests me is the difficulty of discovering a lost possibility through the ordinary signals of use. A possibility that was never offered may produce neither a complaint nor a request. The tool can appear to be doing a wonderful job.

## The default that gives someone a place to begin

I would not like to remove defaults from creative tools. A person who is learning to make something often benefits from having a reasonable starting point. Consider a beginner who wants to design a moving mechanical figure. They may know very little about the mechanisms available to them. Showing a few familiar mechanisms and letting them inspect the movement can make the entire activity much easier to enter.

We can imagine alternative arrangements. A tool could provide a complete initial design and allow the user to expose the choices that produced it. It could offer several realizations that differ along a meaningful dimension, such as the timing of a motion or the structure of a mechanism. It could make one choice easy to change without requiring the person to regenerate everything around it.

Each arrangement has a cost. Offering many alternatives may make a straightforward task unnecessarily difficult. Someone who only wants a serviceable website does not necessarily want a lesson in visual design. Another person might find the opportunity to examine those choices valuable.

An alternative I particularly like is to experiment with what happens *after* somebody has finished.

Imagine two identical editions of a drawing program. The first starts everyone with a beautifully balanced page. The second starts each person with one of several equally finished compositions. After a week, let everyone start from an empty page. I am much more interested in that empty page than in the first week's gallery.

![Take the suggested compositions away. Where will the pencil go on a blank page?](scenes/020-b.svg)

If the two groups keep composing differently, the effect has traveled beyond the default file. It might have traveled as a motor habit, a belief about the assignment, or a change in taste. Let people draw on paper and tell us which of their own pages they would take home. I would be wary of choosing among those explanations from the gallery alone.

## What would I miss?

Suppose the drawing program is a success. A few years later most of the pages a new student encounters on the first day of a design class have been made by people who learned from the same starting composition. I have a hard time deciding what the control condition for my experiment ought to be now. I can give the student a blank page and be perfectly sure they have never used the software. They may nevertheless arrive with a well developed idea of what a finished page looks like. The default has acquired an audience well beyond the people who pressed the button.

This is not necessarily a bad outcome. Shared forms make it easier for people to understand one another, exchange knowledge, and participate in established practices. A common vocabulary is itself a useful part of culture.

The question is whether the available tools also make room for unfamiliar forms to develop. Someone interested in a particular kind of motion may need an opportunity to show it to other people. A small community may need a way to describe what it cares about in a vocabulary that a general-purpose system does not initially provide. A tool can give people a way to encounter differences without requiring those differences to become popular first.

I have a selfish reason for caring about the author of a gesture so peculiar that I wouldn't think of asking for it. If she makes it and it finds its way into an animation, I might discover that I am very fond of it. In the process I have given my very good recommendation system a chance to recommend it.

Evaluating this part of a system will require more than a measure of the quality of its individual outputs. We could investigate what people explore, which alternatives become easy to discover, whether they can retain a deliberately unusual choice, and what kinds of work become possible for communities using the tool. A measure of output diversity could be useful, but it would not decide on its own which differences matter.

I still want the best story anybody has written for me. I am quite dependent on there being people who can afford to write something else.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** HCI, institutions, and value | **Candidate tags:** participatory-design, ethics, ai

- Doshi and Hauser, Science Advances 10(28), eadn5290 (2024), DOI 10.1126/sciadv.adn5290: publisher abstract, experimental design (Figure 1), and similarity analysis inspected. The 293 stories, improvement in ratings, and greater within-condition similarity apply to the study's short-fiction task and embedding metric. Do not generalize to all artistic media.
- The proposed acceptance/training loop is a conditional mechanism, not an empirical assertion about a specific service. The interface examples are hypothetical. The hidden technical debt paper remains a lead for a later verified technical example rather than a source of an asserted finding here.
- Distinct from 19 (formation of preference), 30 (deliberate constraint), and 44 (rhetorical variation). Author approval and independent human reading remain pending.

</details>
