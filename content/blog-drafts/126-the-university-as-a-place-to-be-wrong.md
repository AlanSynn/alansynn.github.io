# The University as a Place to Be Wrong

Imagine a student walking into a meeting with a clean argument that the machine in the grant proposal cannot work. The grant still has a year to run. Does the student spend it developing the argument, looking for a weaker assumption, or building a demonstration that works just well enough for a photograph?

Before answering, put yourself in the position of the student. Suppose the requirement for graduation is a working prototype. There is an excellent way to graduate on time. Change the problem a little, build a machine that solves the new problem and spend a paragraph in the dissertation explaining why the change was necessary.

Now consider what the university might have wanted the student to spend that year doing.

| If we give the student time to… | We might learn… |
| --- | --- |
| Prove the claim carefully | Which machines cannot work |
| Drop one assumption | How to build a different machine |
| Study why the requirement exists | Whether anyone needs it |

## The machine I would have asked for

Let me make the proposal more concrete. I want to build a mechanical toy. You turn a handle and a little figure raises a hand. I would like the hand to be at a particular height exactly one second after it starts moving. I would also like a child to be able to turn the handle as quickly or as slowly as they like.

The student points out a problem. We have decided to build a mechanism in which the position of the handle determines the entire pose of the figure. One child can finish a turn before the second is up. Another might stop halfway through. How can I specify where the hand will be after a second when I have no idea where the handle will be?

![One child finishes a turn. The other stops halfway. At the same instant one toy has its hand up and the other has its hand down.](scenes/126-a.svg)

There is an easy demonstration. Give me the toy and a little time to practice turning it for the camera. I can probably show you exactly the movement I had in mind. There is even a legitimate research question here about helping a performer learn to play this particular instrument. But I have changed what I promised the child would be able to do with it.

I can see the appeal of all three rows in the table. How much of a movement can I specify independently of the way the handle is turned? What changes if I am allowed to put a motor in the box? And where on earth did I get the idea that the hand should be at that height after a second?

I find the last possibility particularly interesting. Much of the attraction of moving from systems research into HCI for me is that I can go back and ask a person about a requirement that, as an engineer, I might have spent a year trying to satisfy. I can also be wrong about what I think that person needs. It takes some time to find that out too.

Perhaps the one second came from watching a person wave in a film. I wanted the movement to look like a greeting. The person I am making the toy for might be much more interested in getting the little hand to come up just as someone waves back. Giving them complete control over the timing may have been the most important part of my original idea. I spent the rest of the proposal trying to take it away.

![This time a person waves first. Letting the operator decide when to answer makes a useful greeting possible.](scenes/126-b.svg)

Now I can ask the student to go investigate that possibility. If I have already decided they will be evaluated on how closely they can reproduce the film, I have given them an excellent reason to hope that I am wrong.

## How expensive is it to change my mind?

I began my Ph.D. closer to computer systems. ChatGPT came out during my first semester. My research moved toward HCI and computer graphics. [I have written before](../blog/you-do-not-need-to-know-the-future.typ) about how different the experience of making those changes was from the way I can describe them looking back.

I am glad I had the opportunity to become a beginner again. I am more hesitant about telling another student to make a similar change. I need to know what they would have to give up.

If a student has a year of funding left, six months spent learning enough about another field to ask an interesting question is a different decision than it was at the beginning of the degree. The same advice to follow an idea wherever it leads can be generous or very cheap on the part of the person giving it. Am I going to be there when the student has to explain why they spent six months on a question that wasn't in the proposal?

I find it useful to distinguish two occasions on which a student needs time. The first is before anyone knows whether an idea will work. It is easy to make a case for supporting the student then. I can describe a machine that will do something we can't do today. I can show you an early result. I can tell you why it matters to find out whether the idea will scale.

The second is the afternoon on which we find out that the machine cannot work. Many of the reasons I gave for investing in the project have just disappeared. We have a new reason to spend time on it. The student now knows something surprising about the problem that we didn't know enough to ask about a year ago.

I suspect the second opportunity is the harder one to provide. The person who found the problem may have to compete for time with someone who can still give a beautiful account of what their machine is going to do.

I don't want a university in which every project that fails has a claim on another year. Sometimes there is very little left to learn. Sometimes the most useful thing I can do for a student is help them stop. I would want to be able to ask what we can now do to distinguish the explanations for the failure and what would change if we learned the answer. In the case of the toy, I would be willing to give up a lot of additional demonstrations to find out which parts of a greeting a child wants to be able to control.

## If an experiment takes an afternoon

As agents make particular forms of research much faster, I wonder what will happen to the time available for becoming a researcher. An institution could expect students to produce more results within the same period. It could also give them more room to explore questions and understand relationships that were previously difficult to investigate.

There is a version of the future in which I can try a hundred ideas in the time I used to have for one and have less freedom to be wrong. I only have to be expected to bring a hundred successful results to the next meeting.

Now imagine that I can use a group of agents to try a hundred variations on the mechanism. I can learn in an afternoon that the timing changes in all of them when I change the speed of the handle. I find this a wonderful prospect. I might have a reason to go back to the assumptions of the project in the first week instead of the last year.

I also know of a tempting thing to do with that capability. Put an error measure on the timing, find the hundredth variation that looks best under the particular set of speeds I tested and spend the next afternoon trying to beat it. By the end of the semester I may have an impressive set of results and be no closer to knowing where the second came from.

There is some value in having a person in the room whose job it is to ask why I am still running that experiment. There is more value in having someone who can help me figure out which assumption to question and give me time to learn how to investigate it.

This is one thing I would like to be able to count on from a university. If the student brings the argument to the meeting, the people who made the original proposal should have to reconsider it too. The decision to take a risk belonged to all of us. Why should the person who discovered the mistake have to bear the cost of changing direction alone?

A university's answer to that question lives in the next year's funding decision and in the student's degree requirements. I would trust the promise of intellectual freedom most in the place where the person who found the flaw gets the time to follow it.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** O. Careers, institutions, and the economics of expertise | **Candidate tags:** academia, education, sociology-of-science

Reading leads: research training, academic freedom, the organization of exploratory research, and doctoral education. Distinct from 03: focus on institutional provision of time and room for revision, rather than documenting a changed question.

</details>
