# Reproduction After the Agent

Suppose two agents reproduce a result in my paper. The programs are written in different languages, on different machines, by groups that have never spoken to each other. Both agree with me to six decimal places.

I would be quite pleased. I would also want to know who drew the axes.

Consider a point at the right edge of a wheel. Turn it a quarter turn counterclockwise as seen by a person looking at the page. Where is the point now? If I start on the right and finish at the bottom, anyone looking at the page can tell me I have a problem.

![Both conventions report a positive vertical coordinate. The same quarter turn ends on opposite sides of the wheel.](figures/007.svg)

The numbers in the two files can both say that the final vertical coordinate is positive one. In a drawing program where the vertical coordinate increases as I go down the screen, that instruction will give me a different picture from the one I get on graph paper with the positive axis pointing up.

I chose an almost embarrassingly easy example because I want to make a fairly strong claim about the difficulty of reproduction. *The independence of two experiments depends partly on the mistake I am afraid I made.* I may have spent weeks implementing a complicated algorithm from scratch. If I check my answer using the original author's coordinate conversion program, I have done very little to investigate a mistake in that program. A student with a pencil may have a considerably more independent answer to that particular question.

An agent can make both activities easier. It may infer details from software libraries, related implementations, or information about the original experiment. Those additional resources can make the reconstruction remarkably successful. They also complicate our interpretation of the agreement. Two agents might recover the same undocumented choice from the same source rather than independently determine that the choice follows from the paper.

Shared resources do not automatically invalidate an experiment. A common dataset can be the appropriate instrument for a carefully specified comparison. A reference implementation can be useful for understanding whether an observation is reproducible. Independence matters in relation to the possible errors or assumptions we want to investigate.

There is a practical difference between recovering a missing software version and recovering a missing scientific assumption. An agent that repairs an environment can make the original experiment accessible. If it fills in an unspecified model choice with a common convention, however, the resulting success may tell us more about that convention than about what the authors' description establishes.

I would welcome a service that could run my old experiments every time a dependency changed. There are a great many tedious ways for an experiment to stop working. But if I got a letter tomorrow saying that another group had reproduced my result, the part I would be most interested in reading might be quite short. Where did they get a chance to make a different mistake?

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** The institutions of knowledge | **Candidate tags:** academia, philosophy-of-science, ai

Reading leads: ACM artifact review and badging terminology, National Academies' Reproducibility and Replicability in Science (2019), and case studies of artifact evaluation. Difference from the existing industry/academia essay: this one centers on epistemic independence in the presence of shared agents.

</details>
