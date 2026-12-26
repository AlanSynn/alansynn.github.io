# Reproduction After the Agent

Suppose two agents reproduce a result in my paper. The programs are written in different languages, on different machines, by groups that have never spoken to each other. Both agree with me to six decimal places.

I would be quite pleased. I would also want to know who drew the axes.

Consider a point at the right edge of a wheel. Turn it a quarter turn counterclockwise as seen by a person looking at the page. Where is the point now? If I start on the right and finish at the bottom, anyone looking at the page can tell me I have a problem.

![Both conventions report a positive vertical coordinate. The same quarter turn ends on opposite sides of the wheel.](figures/007.svg)

The numbers in the two files can both say that the final vertical coordinate is positive one. In a drawing program where the vertical coordinate increases as I go down the screen, that instruction will give me a different picture from the one I get on graph paper with the positive axis pointing up.

![Stand in front of the wheel and turn the marked spoke counterclockwise by a quarter turn.](scenes/007-a.svg)

Now consider how I am likely to evaluate the accuracy of my reproduction. I have a file of target positions and a file containing the positions of the point on my wheel. I measure the distances between corresponding pairs of points. My agent reports that it obtained exactly the error in the paper, over the entire motion. Could the wheel be turning the wrong way?

It could. Reflect both sets of points about the horizontal axis. The vertical difference changes sign. By the time I square it to compute a distance, I have disposed of the only information in the calculation that could have told me something was wrong. Even if I am careful about comparing all the errors, frame by frame, I can reproduce a beautiful plot that would be equally good evidence for the wheel on the right.

I have a particular affection for errors of this kind. There is no reason to suspect a bug in the program that computes the error. It is doing an impeccable job of ignoring a difference I have a reason to care about.

## What did the second group do on its own?

I chose an almost embarrassingly easy example because I want to make a fairly strong claim about the difficulty of reproduction. *The independence of two experiments depends partly on the mistake I am afraid I made.* I may have spent weeks implementing a complicated algorithm from scratch. If I check my answer using the original author's coordinate conversion program, I have done very little to investigate a mistake in that program. A student with a pencil may have a considerably more independent answer to that particular question.

An agent can make both activities easier. It may infer details from software libraries, related implementations, or information about the original experiment. Those additional resources can make the reconstruction remarkably successful. They also complicate our interpretation of the agreement. Two agents might recover the same undocumented choice from the same source rather than independently determine that the choice follows from the paper.

I could be unfair to the second group here. Suppose they never saw my program and wrote their own conversion, which gets the direction right. The error plot still agrees. They have acquired the independence I was asking for, and I have given them an agreement test incapable of taking advantage of it.

Give them a different question. Put a little flag on the wheel and a horizontal bar just above it, adjusted so that the flag will strike it at the top of its travel. Does it ring the bell before the first quarter of the motion is over? A single yes or no can contain a piece of information missing from a very large floating point array of distances. If the experiment is in hardware, I can ask someone to listen without showing them a coordinate system at all.

![Only one flag catches the bar. No coordinate convention can make the other flag touch it.](scenes/007-b.svg)

This also explains why withholding my source code from people attempting to reproduce the work strikes me as a fairly blunt instrument. Let them read the whole thing, including the part where I made the mistake. I care about whether they can arrive at a prediction about the bell by a route that would survive that mistake. Often the easiest way to design such a test is to know a great deal about the first experiment.

Shared resources do not automatically invalidate an experiment. A common dataset can be the appropriate instrument for a carefully specified comparison. A reference implementation can be useful for understanding whether an observation is reproducible. Independence matters in relation to the possible errors or assumptions we want to investigate.

## Reading the paper before looking at the answer

I can construct a particularly awkward version of this experiment for a language model. The paper describes a well known procedure with an equally well known implementation. Give the agent the name of the procedure and it may be able to tell me, with considerable accuracy, which convention the implementation uses. Keep the name out of the description and it may have a perfectly good reason to ask. I might learn something about my paper by doing the experiment twice.

There is no reason to assume that a human reader would fare very differently. If I know a library well, its conventions become part of what I hear when somebody describes an operation it performs. One of the pleasures of trying to explain my own work to a person in another field is the opportunity to find out which parts of the explanation they didn't get for free.

There is one task for which I would very much like to get an agent's answer before showing it the code. Give it a methods section and ask what it would have to decide in order to run the experiment. In particular, let it tell me where two reasonable decisions could give different results.

I would do this while I was still writing the paper. I might have been conscientious about describing the clock rate, the number of steps in the simulation and the accuracy of the solver and have forgotten to say which side of the wheel the camera was on. Having the agent implement both readings is an effective way of making me understand why a reader would care. If I give it my working example up front, it may never have an occasion to tell me about the other one.

There is a practical difference between recovering a missing software version and recovering a missing scientific assumption. An agent that repairs an environment can make the original experiment accessible. If it fills in an unspecified model choice with a common convention, however, the resulting success may tell us more about that convention than about what the authors' description establishes.

In fact I would be happy to receive two reports months apart. In the first, a group tells me they can recover every number in the paper, starting from the materials I gave them. In the second, somebody interested in building a different machine asks what my account of the original one would imply for theirs. Their wheel has to turn a latch that opens a door. They have to know which way the wheel turns.

The first report ought to save the second group an enormous amount of work. A result I cannot get to run at all is difficult to examine critically. What I would resist is counting the first report a hundred times, once for each agent capable of following my instructions, and taking the number as a good indication of how surprised I should be if the door remains shut.

I would make a point of citing the second result even if the answer is an embarrassing one. A reader who thinks I have a mistaken understanding of the geometry now has two descriptions of an experiment and one event in the world on which we disagree. There is a good chance that they can find a simpler way of settling it than either of us thought of.

I would welcome a service that could run my old experiments every time a dependency changed. There are a great many tedious ways for an experiment to stop working. But if I got a letter tomorrow saying that another group had reproduced my result, the part I would be most interested in reading might be quite short. Where did they get a chance to make a different mistake?

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** The institutions of knowledge | **Candidate tags:** academia, philosophy-of-science, ai

Reading leads: ACM artifact review and badging terminology, National Academies' Reproducibility and Replicability in Science (2019), and case studies of artifact evaluation. Difference from the existing industry/academia essay: this one centers on epistemic independence in the presence of shared agents.

</details>
