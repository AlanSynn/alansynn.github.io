#import "/content/blog.typ": *

// Unpublished draft. The English text was reconstructed from the complete
// Korean translation of the November 18 manuscript and recovered final English
// passages. Compare with the original English manuscript before publication.
#show: main.with(
  title: "When the Score Stops Mattering",
  desc: "A ten-year forecast about AI, the authority of a winning score, and the people who still have to earn a living after the score becomes cheap.",
  date: "2026-11-18",
  updatedDate: "2026-12-26",
  tags: ("sociology-of-science", "philosophy-of-science", "ai"),
  draft: true,
)

I have spent a good part of my life trying to make programs run faster. If I could show you that my program took half as long as yours to do the same work, I had an argument I liked very much. You could dislike my explanation, disagree with the way I wrote the code, and have a fairly low opinion of me. I could still ask you to run it.

Suppose tomorrow I give you the tool that helped me do it. By lunch your program is as fast as mine. I would be pleased to put that result in a paper about the tool. I would be considerably less pleased to take it into a conversation about my salary.

#scene("when-the-score-stops-mattering/race.svg")[We both have the tool now. Which of us would you hire on the evidence of this run?]

That is the difficulty I want to write about. The more successful I am at making my expertise available to other people, the less convincing my favorite argument about the value of my own work becomes.

I expect AI to dominate quantified competition. Wherever we can specify a result, evaluate attempts, and use those evaluations to improve the next attempt, I expect machines to take over the work of getting better. This includes difficult research, clever algorithms, and improvements that once required years of specialist judgment. Difficulty can delay the process. It offers a poor claim to permanent ownership.

My more controversial prediction is that the authority we give to a winning score will collapse. We use measured achievement to select people, assign credit and justify differences in how we treat them. I think that arrangement will break well before we run out of useful things to measure.

I first wrote this prediction in November 2026. I want to give it ten years. I am more confident in what will happen to my program than in what will happen to my salary.

== I kept trying to get away

I first encountered machine learning in 2013. Around 2015, I remember seeing systems that generated music and feeling that something fundamental had moved. I associate that memory with the early excitement around GANs, though I can no longer say with confidence which models I saw at the time. I was interested enough to approach professors about studying AI in graduate school. In the environment I encountered, people often did not take the idea seriously. I remember being called a fraud even in a class, and being treated as though I had lost my mind.

When AlphaGo defeated Lee Sedol in 2016, I was hardly surprised. #link("https://deepmind.google/research/alphago/")[\[22\]] I had already begun to worry about what would happen to work whose success could be checked. My understanding at the time was incomplete, and my career did not follow a single plan. The fear still shaped my choices. I kept looking for places where the next improvement depended on conditions that models could not yet reach.

For more than a decade, I worked close to the core of programming and systems. Understanding complicated systems, finding the mistakes that imposed large costs, and getting many parts to work together became part of my identity. Systems for AI seemed like a reasonable place to stand. More capable AI needed better infrastructure. The bottlenecks were real, the results could be measured, and expertise was hard to acquire.

When I used the GPT-3 API around 2021, I began to feel uncomfortable in that position too. I could imagine a model reading a performance trace, relating a bottleneck to the structure of my code, suggesting a change, and running the program again. I was a long way from demonstrating that it could do the whole thing. What worried me was that I knew exactly how to tell it when it was getting better.

Looking back, building systems for AI sometimes feels like eating my own flesh. I was helping to build the machines that would make my expertise less scarce. My attachment to the craft was real. So was the pain of recognizing that a technology could become more useful while the people who worked on it became less valuable in the market. My movement toward HCI, education, fabrication, graphics, and motion has included another attempt to get out of the way. I can now describe several bets within that movement. I cannot claim that I had the whole plan from the beginning.

Looking for a problem that requires more judgment sounds like good advice until I think about what I mean by judgment in my old job. I could see which part of a complicated system was worth changing. The reason anybody believed me was that I could make the change and show them what happened. I had a very good way of demonstrating precisely the ability I was hoping the machine would have trouble acquiring.

== A score gives a machine somewhere to go

AlphaEvolve makes this concrete. Its developers report using an evolutionary coding agent to improve a selection rule inside Google's Borg scheduler, recovering an average of 0.7 percent of fleet-wide compute resources. They also report improvements to kernels used in Gemini training. These are developer-reported results for particular components, with the surrounding systems in place. For someone who has worked on Systems for AI, the implication is direct. The machinery used to train the models has itself entered the models' search space. #link("https://arxiv.org/html/2506.13131v1")[\[1\]]

I could concede the implementation and claim that somebody still has to design the reward. In robotics, Eureka used a language model to write reward code and revise it after training policies in simulation. The authors report outperforming expert-designed rewards on 83 percent of 29 simulated tasks. #link("https://arxiv.org/abs/2310.12931v2")[\[2\]] I could move back another step and propose to work on learning algorithms. DiscoRL used meta-learning to discover learning rules, some of which transferred beyond the environments used to find them. #link("https://www.nature.com/articles/s41586-025-09761-x")[\[3\]]

Checking an answer can itself be a research problem. In one application of AlphaEvolve the researchers searched for mathematical constructions and improved the code that verified them. They subsequently checked the final constructions independently. #link("https://arxiv.org/html/2509.18057v7")[\[4\]] If I make the check cheaper, every machine that can propose an answer gets another chance to improve.

There are plenty of reasons this can fail. A simulator can reward a robot for a movement the real machine cannot make. A month spent waiting for one physical experiment is still a month. I am betting that the set of problems on which we can afford to make and reliably check many attempts will grow much faster than the set of comparable places for specialists to move to.

== Who deserves a raise?

Let me go back to the two programs. This time I am the person who has to decide how much to pay the two engineers.

The specialist spent ten years learning to diagnose performance problems. The other engineer has just joined the company. I have given them both access to the same agent.

#blogimg(
  "/content/blog/when-the-score-stops-mattering/two-programs.svg",
  alt: "An imagined comparison. One program starts at 80 milliseconds and the other at 40. After both engineers get the tool, both take 40.",
  caption: [The specialist’s program is as fast as it ever was. What disappeared was the difference I could use to argue for a raise. The times are illustrative.],
  width: 330pt,
)

Now suppose the specialist made the tool. For a while the bottom half of the drawing is a rather good argument for paying that person more. Hire one specialist and ten other people do better work. I would make that argument myself. It becomes much harder to make the next time I change jobs, if every engineer at the new company already has a copy. A widely adopted research contribution can follow me on my CV and be waiting for me on my replacement's laptop.

We have some evidence for a small part of this story. In an experiment with 453 professionals doing short writing tasks, Noy and Zhang found that access to ChatGPT improved assessed quality and narrowed differences between participants. #link("https://doi.org/10.1126/science.adh2586")[\[5\]] It would take a considerable leap to get from a writing exercise to the distribution of jobs. Chess gives me a reason to hesitate before making it. People still compete for the right to challenge a human champion. We have rules about outside assistance. We can decide to keep a human contest alive. #link("https://handbook.fide.com/chapter/E012023")[\[6\]]

A data center has a fairly direct reason to use the best scheduler it can get. A chess tournament has a reason to exclude the best player it can get. I work at a university, where we try to do both. We want to discover something other people can use. We also want the discovery to tell us something about the person who submitted it.

When very few groups can afford the search, a winning result may still be exceptionally hard to obtain. It may tell us a great deal about who controls the machines. I can see no reason that losing the ability to sell my skill should give me any greater share in the ownership of the system that acquired it.

Why spend so much time defending a way of evaluating people I think we will lose? Because I am quite attached to the protection it gave me in the first paragraph of this essay. If you can decide against me without ever running my program, I would very much like to know what you are going to put in its place.

== What I had been asking the number to do

Consider Korea's College Scholastic Ability Test. Checking an answer and deciding what an answer should entitle a student to are two quite different achievements. A great deal of collective judgment has gone into choosing the tasks and the conditions under which the answers count. Work on measurement and fairness examines the distance between a concept and the procedure we use to measure it. #link("https://www.microsoft.com/en-us/research/publication/measurement-and-fairness/")[\[7\]]

My own way of thinking about objectivity is as a kind of collective subjectivity that we have learned to stabilize. I am making a philosophical claim here. A robot can hit a wall despite a unanimous vote that it will miss. The world places real constraints on what I can measure. It leaves me a great deal of freedom to decide which measurements to combine and whose interests will be represented by the result.

A robotic guide gives us a concrete view of this problem. In a study with 18 blind and low-vision participants, most preferred quieter walking, while some wanted audible cues to understand the robot's location or operating state. Participants also experienced the robot's resistance to their movement differently. A firmer gait could inspire confidence, and greater compliance could give a sense of control. The study used a Wizard-of-Oz setup, with people supplying some of the apparent autonomy, and combined numerical ratings with qualitative feedback. #link("https://arxiv.org/html/2501.04594v1")[\[13\]]

I can make the robot quieter, get a higher average rating and take away the sound somebody was using to locate it. I can repeat the study with more people and estimate the improvement in the average more precisely. What would I have learned that gives me the authority to take away that person's sound?

I have a stronger belief about experience. Even if I could predict your rating every time, there is something about what it feels like to be guided by that particular movement that I do not think I can transmit to another person completely in a sentence. I think of language as a minimal representation we use to make some of our experience available to one another. How much of the experience I need to share depends a great deal on what we are trying to do together.

That belief can be a reason for studying a body in motion. I would be making a serious mistake if I used it as a guarantee of employment.

== What I hoped to find in motion

The reach of the systems that followed the Transformer surprised even some of the people who had worked on it. #link("https://arxiv.org/abs/1706.03762")[\[8\]] #link("https://blogs.nvidia.com/blog/what-is-a-transformer-model/")[\[9\]] One response is to look at the things a fluent model still has trouble seeing. Another is to ask how long I would be willing to bet my career on a particular failure.

The paper “Vision language models are blind” showed striking difficulties with simple visual tasks. In some cases the visual features already contained information the system failed to use. #link("https://arxiv.org/abs/2407.06581")[\[10\]] A later evaluation reported considerable improvement alongside failures on altered familiar images. #link("https://vlmsarebiased.github.io/")[\[11\]] The observation I find most useful has a date attached to it.

Suppose I put a cup in a drawer. Following it across successive frames, generating a plausible video in which it stays the same cup, and finding it after I shut the drawer require different evidence. SAM 3 uses memory in tracking objects, and VBench-2.0 evaluates object consistency and physical behavior in generated video. #link("https://arxiv.org/html/2511.16719v2")[\[23\]] #link("https://arxiv.org/html/2503.21755v2")[\[24\]] In a four-drawer retrieval task, Physical Intelligence reports improvements using a combination of recent visual history and longer-term language memory. #link("https://www.pi.website/research/memory")[\[12\]] A sentence that leaves out almost everything about an afternoon can preserve exactly the fact a robot needs about a cup.

#scene("when-the-score-stops-mattering/drawer.svg")[Stop the film after the drawer closes. How much of it did you have to keep to find the cup?]

I am much more interested now in what happens when somebody has a chance to work with the result. A flower opening and withering in RoSE4D is an object I can examine from a different direction. #link("https://arxiv.org/html/2412.05278v2")[\[16\]] In fabrication, a person who has spent a week explaining how a handle should feel can pick up the first one and discover a different way of holding it. In an encounter with a robot, a small change in the way it pulls can give me my first reason to think about how much control I want to retain.

This is why I expect more work in HCI, graphics, fabrication and motion to begin with differences we used to put aside as personal. Soma design offers one example of using bodily experience to develop the question itself. #link("https://doi.org/10.1145/3462448")[\[14\]] I would like to spend my time making things that give people the opportunity to discover these differences, including ones I had no idea how to ask them about.

A system can learn from comparisons between behaviors. #link("https://proceedings.neurips.cc/paper/2017/hash/d5e2c0adad503c91f91df240d0cd4e49-Abstract.html")[\[15\]] It might become much better than I am at discovering what someone likes, revising a prototype and finding a new group of people who would like to try it. Or a few widely used systems could steer people toward similar results. In one experiment, AI assistance improved ratings of individual short stories while making the collection more alike. #link("https://pmc.ncbi.nlm.nih.gov/articles/PMC11244532/")[\[21\]] I can imagine the number of things we make increasing enormously in either world.

== One bet I am willing to make about people

I expect human teachers to remain the principal figures responsible for sustained classroom relationships and educational judgment in primary and secondary schools. I am prepared to make this prediction even if AI becomes extraordinarily good at tutoring.

A randomized crossover study of 194 undergraduate physics students found better immediate learning outcomes in less time with a carefully designed AI tutor than in the comparison lessons. #link("https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/")[\[18\]] I would be very happy for a child to have that kind of help. I also want to know who notices when the child has spent three weeks doing very well on individual assignments and has stopped being invited to work with anybody else.

Biesta writes about qualification, socialization and subjectification as purposes of education. #link("https://dspace.stir.ac.uk/handle/1893/1612")[\[17\]] A school gives children a place among other people and a chance to influence what happens there. I think families will continue to want an adult who knows a child over time, can make decisions about that shared life and can be asked to account for them.

UNESCO's framework for teachers gives human agency an important place. #link("https://www.unesco.org/en/articles/ai-competency-framework-teachers")[\[19\]] The cost and shortage of teachers give schools powerful reasons to change that arrangement. #link("https://www.unesco.org/en/articles/global-report-teachers-addressing-teacher-shortages-and-transforming-profession")[\[20\]] If the person who knows a child becomes a luxury only wealthy families can afford, or one adult signs off on decisions made elsewhere for hundreds of children, I will have lost this bet even if the job title survives.

== What I will be looking for by 2036

By 2029 I expect automated search to be an ordinary baseline for kernel optimization, scheduling heuristics and reward design in simulation. If human specialists continue to win consistently across these tasks given comparable tools, compute and opportunities to evaluate their work, I have underestimated them.

By 2032 I expect software hiring and research evaluation in settings that permit these tools to give much less weight to a submitted performance score as evidence of exceptional individual merit. I want to see who gets the offer and which paper is accepted.

I can imagine fooling myself about this second prediction quite easily. A hiring committee might stop asking for scores because every applicant now submits a perfect one. The committee could buy a harder test the following year. The old score would have disappeared and the old bargain would be doing beautifully.

So I want to follow the people who lose a decision. Consider two applicants with access to the same tools. One has the faster program on the announced workload. The other has found a class of requests the workload leaves out, shown that the ordering reverses there, and made a persuasive case that the missing requests matter. What happens to the second applicant? Does the committee hire them, add their requests to next year's test, or do both? The second response alone would be a victory for measurement. It would leave the power of a leaderboard to allocate jobs largely intact.

#blogimg(
  "/content/blog/when-the-score-stops-mattering/two-workloads.svg",
  alt: "A finishes first on the announced workload. B finishes first on omitted requests. The choice of workload changes the result.",
  caption: [An imagined hiring decision. Even if B wins the job, was it for discovering the missing requests or for having the faster program on them?],
  width: 330pt,
)

Even hiring the second applicant once would tell me little. They might simply have won an unannounced contest on a workload the employer already cared about. A stronger sign would be a repeated willingness to give people authority over which comparisons deserve to exist, including when their own entries lose on the accepted measure. This is where the social part of my forecast takes a risk that a prediction about faster code can avoid.

By 2036 I expect more research and production organized around particular bodies, materials, places and shared practices. Some of the work of discovering these differences will itself become cheap. The unresolved question for my own career is who will get paid to pursue a difference once it has been discovered.

If we keep organizing this work around a few common rankings and people continue to accept them as adequate accounts of value, my prediction about the loss of their authority will have failed. If we discover an extraordinary diversity of things people want and automate most of the work of making them, I could be right about the future of research and quite wrong about my chances of making a living in it.

There is something I would miss about being able to say, “Run my program.” It was an invitation I could extend to somebody who had no particular reason to listen to me. I still expect the machine to win that contest. I still expect the score to lose much of its authority as a certificate of human worth.

What I cannot tell the next person in my position is how to get a hearing. It would be a peculiar outcome if, by making it possible for almost anybody to produce an excellent answer, we made it necessary to know somebody before anyone would look at it.

== References

+ #link("https://arxiv.org/html/2506.13131v1")[Novikov et al. (2025). AlphaEvolve: A coding agent for scientific and algorithmic discovery.]
+ #link("https://arxiv.org/abs/2310.12931v2")[Ma et al. (2024). Eureka: Human-Level Reward Design via Coding Large Language Models.] #link("https://eureka-research.github.io/")[Project.]
+ #link("https://www.nature.com/articles/s41586-025-09761-x")[Oh et al. (2025). Discovering state-of-the-art reinforcement learning algorithms.]
+ #link("https://arxiv.org/html/2509.18057v7")[Nagda, Raghavan, and Thakurta (2026). Reinforced Generation of Combinatorial Structures: Hardness of Approximation.]
+ #link("https://doi.org/10.1126/science.adh2586")[Noy and Zhang (2023). Experimental evidence on the productivity effects of generative artificial intelligence.]
+ #link("https://handbook.fide.com/chapter/E012023")[FIDE. Laws of Chess, effective January 2023; Candidates Tournament, 2026.] #link("https://candidates2026.fide.com/about")[Candidates Tournament information.]
+ #link("https://www.microsoft.com/en-us/research/publication/measurement-and-fairness/")[Jacobs and Wallach (2021). Measurement and Fairness.]
+ #link("https://arxiv.org/abs/1706.03762")[Vaswani et al. (2017). Attention Is All You Need.]
+ #link("https://blogs.nvidia.com/blog/what-is-a-transformer-model/")[NVIDIA. What Is a Transformer Model?]
+ #link("https://arxiv.org/abs/2407.06581")[Rahmanzadehgervi et al. (2024). Vision language models are blind.]
+ #link("https://vlmsarebiased.github.io/")[Vision Language Models Are Biased. Project and subsequent model evaluations.]
+ #link("https://www.pi.website/research/memory")[Physical Intelligence. Embodied memory research.]
+ #link("https://arxiv.org/html/2501.04594v1")[Understanding Expectations for a Robotic Guide Dog for Visually Impaired People (2025).]
+ #link("https://doi.org/10.1145/3462448")[Unpacking Non-Dualistic Design: The Soma Design Case.]
+ #link("https://proceedings.neurips.cc/paper/2017/hash/d5e2c0adad503c91f91df240d0cd4e49-Abstract.html")[Christiano et al. (2017). Deep Reinforcement Learning from Human Preferences.]
+ #link("https://arxiv.org/html/2412.05278v2")[Birth and Death of a Rose (RoSE4D).] #link("https://chen-geng.com/rose4d")[Project.]
+ #link("https://dspace.stir.ac.uk/handle/1893/1612")[Biesta. Good education in an age of measurement: on the need to reconnect with the question of purpose in education.]
+ #link("https://pmc.ncbi.nlm.nih.gov/articles/PMC12179260/")[Kestin et al. (2025). AI tutoring outperforms in-class active learning: an RCT introducing a novel research-based design in an authentic educational setting.]
+ #link("https://www.unesco.org/en/articles/ai-competency-framework-teachers")[UNESCO. AI competency framework for teachers.]
+ #link("https://www.unesco.org/en/articles/global-report-teachers-addressing-teacher-shortages-and-transforming-profession")[UNESCO (2024). Global report on teachers: Addressing teacher shortages and transforming the profession.]
+ #link("https://pmc.ncbi.nlm.nih.gov/articles/PMC11244532/")[Doshi and Hauser (2024). Generative AI enhances individual creativity but reduces the collective diversity of novel content.]
+ #link("https://deepmind.google/research/alphago/")[Google DeepMind. AlphaGo.]
+ #link("https://arxiv.org/html/2511.16719v2")[Carion et al. SAM 3: Segment Anything with Concepts.]
+ #link("https://arxiv.org/html/2503.21755v2")[Zheng, Huang et al. VBench-2.0: Advancing Video Generation Benchmark Suite for Intrinsic Faithfulness.]
