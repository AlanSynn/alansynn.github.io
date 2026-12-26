# Learning to Ask for Help

A robot that asks where the cups are may be borrowing my eyes. One that asks whether to bring out the good cups for a particular guest is offering me a decision I might enjoy making. I would gladly answer the second question more often if the machine would walk around the corner before asking the first.

How should I count these two interactions in an evaluation of an autonomous robot?

Imagine that I ask two robots to get the table ready. Each comes back with exactly one question. After I answer, both finish setting the table without any further assistance. On a number of the measures I would naturally think of using, they have done equally well.

| The robot asks | What happens on my side |
| --- | --- |
| Where are the cups? | I reconstruct where I put them |
| Which cups for our guest? | I decide how to set the table |
| May I use the borrowed set? | I accept responsibility for using it |

Add the third question and I can imagine preferring a robot that interrupts me twice. If I answered the second one without realizing that the set belonged to somebody else, I would be grateful for another chance to think about it.

A request for permission should not be evaluated as though it were a failure of perception. The robot may know exactly how to perform an action and need another person's authorization to perform it. Making that request brief and understandable can be an improvement even if the robot's physical capability remains unchanged.

## How much help fits in one question?

There is an easy way for me to get a good score if I am being evaluated on how often my robot asks for help. At the beginning of the job, get me to show it how I would set the table.

I find this almost absurd as a way of saving me trouble before dinner. I find it quite reasonable as a way of showing a new member of the household where things go. If we have somebody over for dinner every evening and I am fairly particular about the arrangement, I might be willing to spend a long time on the first table. What I would like to see at the end of the week is which of those things I have had to explain again.

Consider the work I do in answering a much smaller question. “Which cups?” takes a moment to say and I can answer “the white ones” almost without thinking. But if the robot is standing in the other room, I have to remember which cups we own, which ones are clean, whether there are enough of them for all the people coming and which colors the robot might be able to tell apart in that light. I can eliminate most of this work by going into the kitchen and looking. I can also pick up the cups while I am there.

I would try giving the robot a camera and a modest instruction. If it needs me to choose between two sets, let me see the two sets as it sees them. If it can count four cups on one shelf and it knows there will be six of us, it has a good reason to look at the next shelf before showing me a photograph. If the other shelf belongs to somebody else, it may have a good reason to leave the door shut and ask.

![Four cups on the first shelf. Open the cupboard below and there is a whole set for six.](scenes/072-a.svg)

There is also something a little presumptuous in my opening example. I have assumed that the robot can walk around the corner, that it is allowed in the room and that my guest is willing to wait for it to search every shelf. I might be holding the cupboard open.

## How long can an answer wait?

Suppose there are six plates to put out, six chairs to arrange and a decision to make about a teacup. The robot could come and find me as soon as it sees the cups. It could also leave a question on the kitchen counter, start carrying the plates and give me a chance to come across it on my way back from the oven.

![The question about the cup can wait on the counter while the robot gets on with the plates.](scenes/072-b.svg)

I would like the second robot to tell me how long I have. If I know that in two minutes the machine will run out of work and stand in the doorway waiting for an answer, I may choose to reply now. If I know it will set out the everyday cups unless I ask for the good ones, I might find it convenient to walk past. I have delegated a small decision by doing absolutely nothing.

It should matter what the decision is. I would be quite surprised to learn that by continuing to cook I gave the robot permission to borrow something. The same arrangement that makes one question pleasant to receive can make another difficult to ignore.

There is a systems problem here that I find beautiful. As the engineer I can examine which parts of the job depend on the answer and how much other work is ready to do. I can estimate the latest moment at which an answer would let us finish on time. If I can put that information at the disposal of the person receiving the question, I have given them a little of the freedom I had in arranging the computation.

There is a temptation to use the same information to ask the question at the last possible moment. I would take a rather dim view of a robot that waited until I had exactly ten seconds to make up my mind. It has spent all of the flexibility on its own schedule.

## Who got interrupted?

I would like to try an experiment at a table with two people. One invited the guests. The other knows where the cups are. Both are willing to help, and only one of them is standing near the robot when it decides to ask.

A surprisingly successful policy might be to ask the nearest person. They know how to find the other one. By the time the robot receives the answer, two people have stopped what they were doing and had a small conversation about cups. The robot has been helped once.

If the nearest person happens to enjoy organizing dinner, the conversation might be the most pleasant thing anybody has done in the last ten minutes. If the same person is always nearest because they are doing the cooking, I am less sure how welcome the arrangement will be the tenth time we use it. I would like to keep the path the question took to get answered in the account of how independently the robot worked.

Let the two people trade places. If I see the questions begin to travel in the other direction, I have learned something about the assumptions behind this rather effective way of getting help. I might have come away from the first dinner with the impression that the robot knew whom to ask. The second dinner could tell me a great deal about how much of that knowledge belonged to the person who always answered it.

Give the person receiving the request a pencil and a record of the conversation. Cross out the questions the robot could have answered itself. Underline the ones you would like to be asked even if the robot could have made a good guess. I am interested in how much of the conversation is left unmarked.

I would like to do this once while the person is watching a recording and once while they are cooking dinner. How much of what I am calling the robot's ability to ask a good question depends on its understanding of what I happen to be doing when it asks?

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, participatory-design, ai

Reading leads: HRI research on help-seeking, uncertainty-aware interaction, and human assistance costs. Study the burden of different requests rather than evaluating help-seeking by frequency alone. Distinct from 17: the initiative here belongs to the robot.

</details>
