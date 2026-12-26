# When Evaluation Becomes an Algorithm

AI will dominate quantified competition. I expect much of the work through which researchers have demonstrated their expertise to become an automated search for better results. The numbers will continue to be useful. Their authority as evidence of a person's distinctive contribution will collapse.

I have some sympathy for the person who finds the second sentence quite reasonable and the third one very difficult to accept. If I spent years learning to make a program faster, and the program is faster because of something I did, why should anybody have trouble recognizing my contribution?

Part of my answer has to do with what we ask a benchmark to do for us. We ask it to tell us whether we have made progress. We also use it to decide whom to hire, which papers to accept, and whose judgment we should trust the next time something goes wrong. I expect AI to make the first use of a benchmark extraordinarily productive. That is one reason I am so pessimistic about the second.

## The test moves inside the research process

Take a researcher trying to make a program faster. She changes a part of the implementation, runs the program, and measures the result. The measurement helps her decide which change to try next. An agent can use the same information to generate candidates, evaluate them, and revise both the implementation and its way of searching. A benchmark that once stood outside the research process has become part of the process that produces the next result.

| What happens to a proposed change? | What reaches the next attempt? |
| --- | --- |
| I run it on the benchmark. | I learn where to look next. |
| I give an agent the result. | It can suggest another change. |
| I let the agent run the benchmark. | It can discard its own suggestion and try again while I am away. |

I find the last step much more consequential than the first impressive program a model writes. Think about how often the first explanation of a performance problem is wrong. A good systems researcher can be wrong many times precisely because the system gives them a way to find out. We have given the agent access to one of the conditions under which we became good at the work ourselves.

![Run the program, watch the clock, change a line. Now who gets to make the next edit?](scenes/002-a.svg)

[AlphaEvolve](https://arxiv.org/html/2506.13131v1) gives a concrete example. Language models propose programs. Evaluators assess them. The search uses information from earlier attempts to develop later ones. The authors describe applications ranging from mathematical problems to the optimization of computing infrastructure. One particularly interesting example concerns a scheduling heuristic used in Google's data centers. They report that the new heuristic recovers about 0.7 percent of fleet-wide computational resources on average after deployment. A small change can matter a great deal at that scale.

An evaluation does not automatically make the underlying problem tractable. It can be expensive to carry out a test, and a particular evaluator can be a poor measure of the intended behavior. There may be few useful solutions and an enormous space of possibilities. In physical systems, a failed attempt may change the conditions for the next one. The speed with which different activities enter the loop will depend on such conditions.

Nevertheless, I would not place much confidence in the difficulty of a problem as a source of professional protection. An automated method does not need to solve the problem optimally. It needs to find useful results more reliably or economically than the people who would otherwise do the work. My forecast concerns the gradual satisfaction of the conditions that make that comparison favorable.

## What a better score tells us about its producer

Suppose the implementation now comes from an agent that many researchers can use. Under comparable conditions, they can obtain a similar improvement. The improvement may continue to have exactly the same practical value. Its significance as evidence of a particular person's exceptional ability changes.

Research has always involved shared tools and the contributions of many people. A new automated method can also be a remarkable scientific contribution in its own right. A researcher may still discover a problem, develop a new way to investigate it, or create a system that others cannot reproduce. The social change I expect occurs as more parts of those activities become available as repeatable capabilities.

A conference may continue to ask for better scores after that change. But I expect increasing difficulty in justifying a system of professional recognition that depends on the ability to obtain them. If the same tools can continually produce better methods, the number can become a record of what a field's infrastructure can do. The result is useful to the field without necessarily offering the distinction the author once expected to receive from it.

It is possible for the opposite institutional effect to occur. The most powerful models, expensive experiments, and deployment environments may remain concentrated. Competition for a better result could grow more intense because it is a competition among organizations with different resources. Even in that case, a higher score may tell us increasingly more about the arrangement of resources than about a person's individual ability. Whether institutions change their interpretation of such results is an important part of the forecast.

Here is a sign that would make me revise my social forecast. Take a field where almost everyone can use the same search agent. Give a hiring committee the winning program and a faithful record of how it was produced. Then let the committee watch its author work on an unfamiliar objective. If the authors of the fastest programs keep finding better ways to express new problems, the old score may still carry information about a person I had expected it to lose.

I would take that possibility seriously. A common tool can make a rare skill more visible by taking away a dozen other reasons for losing. The question is whether the advantage follows the researcher when the research question changes.

## The movement that looked human

There is a second consequence I care about, and it leads me rather far from the systems work in which I first worried about this. A common evaluation gives a field a reason to work on a common problem. If the best available answer becomes something many of us can use, how much reason will all of us have to go on asking the same question?

Consider research on gestures produced alongside speech. Someone makes a movement with their hand. The movement can look quite natural by itself. Whether it fits the sentence being spoken is another question.

The [GENEA Challenge 2022](https://doi.org/10.1145/3656374) investigated this distinction through controlled comparisons of generated gestures. The study separated ratings of human likeness from judgments of how well the gestures matched the accompanying speech. Some synthetic movements received higher human-likeness ratings than the recorded human movements used for comparison. The natural recordings retained a substantial advantage in appropriateness for the speech. Most of the automatic metrics investigated did not correlate reliably with the human-likeness judgments. One distributional metric performed better.

This was a quantitative study of perception. It did not establish that motion is impossible to evaluate numerically. The researchers made two aspects of the experience separately available for examination, and the results showed why the distinction mattered.

I am particularly interested in what happens when we carry the question into different activities. A gesture that looks appropriate in a formal presentation may feel excessive in a conversation between friends. An animator may deliberately produce an unnatural movement because of the character's personality. A person receiving physical assistance from a robot may care about qualities of movement that are difficult to appreciate from a video.

We can develop automated evaluations of many such properties. We can learn to predict an observer's preferences. I expect considerable progress here. What I doubt is the usefulness of treating the resulting evaluations as a universal order of motion quality. When the experiences and purposes differ, a better common number can conceal precisely the differences we want to understand.

## The person who wants to hear the robot

In [Understanding Expectations for a Robotic Guide Dog for Visually Impaired People](https://arxiv.org/html/2501.04594v1), Kim and colleagues studied how 18 blind and low-vision participants experienced several aspects of a quadrupedal guide robot. The researchers investigated its movement, communication, and explanations through interactions and feedback.

The study used a Wizard-of-Oz arrangement. People supplied some of the behavior a participant experienced as the robot's. This matters if I want to know what the robot could do autonomously. Here I am interested in something I could easily have overlooked even with a fully autonomous robot.

One part of the study compared two styles of walking. Most participants wanted a quieter robot. Some wanted to hear it, because the sound could help them locate the robot or recognize what it was doing. The desirable level of noise could also change with the surrounding environment. Participants differed in their preferences concerning resistance to their movements.

![Watch the foot nearest the handle. Each step could also give a listener a clue to the robot’s position.](scenes/002-b.svg)

It is easy to imagine how a single preference score could be used to improve the robot. It is also easy to imagine a quieter robot becoming less useful to someone who was using sound as information. The difference belongs to the way that person experiences and interacts with the robot. A larger sample may help estimate how common the preference is. That estimate will not make the preference disappear.

There are qualities of a person's experience that I do not think a shared description can fully convey. I can explain that a movement felt reassuring or intrusive. The explanation gives another person a reason to attend to particular parts of the experience. It does not give that person the experience itself. This is my philosophical position, and it is separate from any result about the present limits of a preference model.

## Qualitative inquiry after common performance

Qualitative inquiry can give us access to distinctions that have not been part of a common evaluation. Researchers can observe what people do, explore their accounts of a situation, and introduce new possibilities through which their understanding can develop. In [Unpacking Non-Dualistic Design: The Soma Design Case](https://doi.org/10.1145/3462448), Höök and colleagues describe how bodily experience and the perspectives of other people enter a design process. The act of experiencing something can be part of the inquiry rather than merely a way to rate its final result.

We should not turn qualitative inquiry into another form of protected human labor. [Learning from human preferences](https://proceedings.neurips.cc/paper/2017/hash/d5e2c0adad503c91f91df240d0cd4e49-Abstract.html) already demonstrates that systems can learn objectives from people's comparative judgments. More capable systems may also assist with qualitative observations and interpretations. Much of what currently requires a researcher could become easier to automate.

My prediction concerns the structure of the field. As common performance becomes available, there will be less reason to force research about different experiences into a universal competition. More particular activities and preferences can become independent reasons to make and investigate something. A study may reveal why a particular group values a way of moving, or help someone develop an experience they had never been able to articulate.

This prediction can fail. The institutions of research may continue to allocate recognition through common rankings, even when the rankings primarily describe access to powerful infrastructure. Distribution platforms may favor a few standardized experiences over many smaller ones. A proliferation of qualitative work does not guarantee that its practitioners will have a livelihood.

For instance, I can imagine doing an excellent study of what makes sound informative to a person walking with a particular robot. I can also imagine distributing the resulting behavior in a software update. The number of people who benefit from the work could grow every year while the number of people paid to study it falls to zero. I am quite capable of wanting the first outcome and worrying about the second in my own life.

For much of computer science, progress has meant getting closer to a common answer. I expect a growing part of research to move in the opposite direction. As machines become better at reaching that answer, we may discover how many different questions we had placed underneath it.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** Evidence after the scoreboard | **Candidate tags:** philosophy-of-science, ai, sociology-of-science

Primary sources checked: [AlphaEvolve](https://arxiv.org/html/2506.13131v1), Sections 2 and 3.3.1 (developer-reported post-deployment resource recovery, not universal speedup); [GENEA Challenge 2022](https://doi.org/10.1145/3656374), Sections 6, 7 and conclusion (crowdsourced quantitative perception study; do not call it qualitative); [Kim et al.](https://arxiv.org/html/2501.04594v1), Sections III–IV (18 participants, contrasting gait preferences, context-dependent noise); [Höök et al.](https://doi.org/10.1145%2F3462448), abstract and indexed approach/conclusion (first-, second-, third-person perspectives); [Christiano et al.](https://proceedings.neurips.cc/paper/2017/hash/d5e2c0adad503c91f91df240d0cd4e49-Abstract.html), abstract (pairwise preferences over trajectory segments). The prediction of research restructuring is the essay's inference, not a finding of those papers. No claim that machines cannot learn qualitative judgments.

Editorial status: source-checked at the level stated above; author approval, independent human reading, and publication conversion remain pending.

</details>
