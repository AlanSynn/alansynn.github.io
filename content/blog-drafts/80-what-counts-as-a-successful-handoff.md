# What Counts as a Successful Handoff?

Ask the departing engineer to make a list of three changes they expect the next person to attempt. Seal it. Ask the new engineer to open the project and tell you which change they are afraid to make. Then compare the lists.

I have a particular pair of lists in mind. Imagine a lab that has been running a shared collection of robots for several years.

| What I expect my successor to do | What my successor hesitates to do |
| --- | --- |
| Install a new controller | Interrupt an experiment |
| Retire the old controller | Invalidate an earlier comparison |
| Change the reservation system | Take away somebody's regular slot |

As the departing engineer I could make a thorough recording of how to do each of the three things on the left. Looking at the other column, I wonder how much of the explanation would come from somebody who had never touched the code.

Take the old controller. Perhaps it is there because we promised another group we would reproduce a result using exactly the same setup. A record of the promise would be helpful. It would be even more helpful to know who could tell us whether the other group still needed it.

![A replacement controller is ready to install. The student may still need the one the robot ran yesterday.](scenes/080-a.svg)

An agent could assemble an excellent history of every use of that controller in the lab, even collect the code I need to run the comparison again. I suspect the most useful thing it could find me would be the name of a graduate student at another university.

## The experiment nobody wants to interrupt

Let me take the first item on my list seriously. Suppose my successor has the new controller ready. They have read the instructions, run it on a spare machine and arranged a time at which the reservation calendar says that all the robots will be free. It seems like an excellent time to make the change.

A student has been collecting data for a comparison that will take six weeks. They go home every evening and make a new reservation when they come in the next morning. From the point of view of the calendar there are fourteen perfectly good hours to do an installation tonight. From the point of view of the comparison there may be no good time for another three weeks.

How would I have known?

Perhaps I saw a talk by the student at a lab meeting. I was interested in one of the results and asked how much more data they needed. When I asked the question I was thinking about the result. It would have been an extraordinary act of foresight for me to open the instructions for installing a controller and add a little note about the answer.

I can imagine several practical responses. Let people register an experiment that depends on a particular version of the controller. Give them a way of reserving a stable configuration of one robot while leaving the rest free to change. Save enough of the configuration that the student can get it back tomorrow morning. It would be helpful to know how many people have this problem before choosing among those possibilities.

What I would have a difficult time doing is reconstructing this particular obligation from a record of my installations. If I waited three weeks before every change, there might be no incident in the history of the lab to suggest that the two activities had anything to do with each other.

## The people who knew whom to ask

I am also interested in what happens on the student's side of this handoff. For a long time I have been the person they would tell about a new experiment. I leave on Friday. On Monday a person they may have met once has the ability to interrupt it.

Suppose the student has noticed that one of the robots behaves a little differently from the others. It is an uncertain observation, something they might have mentioned to me over lunch to see whether I had noticed anything similar. I have a nice form on which to report a problem with a machine. It asks for instructions for reproducing the behavior and the number of a robot that can be taken out of service for inspection.

![Watch the middle robot on a second pass. What would you want to know before taking it out of service?](scenes/080-b.svg)

I would have some sympathy for the student who decides to wait a few days before filling in that form. I would also understand my successor looking at an empty list of problems and deciding this was a good week to install a new controller.

The practical consequence is that handing over a project may require introducing somebody to the people who used to bring me incomplete pieces of information. An introduction can sound like a courtesy at the end of a technical job. In a small research group it may be the only way a person learns where they can take an observation before they know whether there is anything to report.

I would like to try a small change to our arrangement. For a week before I leave, ask the students to take their questions to my successor first. I will be around when we need something that has gone missing in the transfer. This seems to me considerably more informative than having my successor watch me answer questions for a week.

In the second arrangement I have a great many opportunities to fill in what a student left out. I know which machine they call the slow one. They know that when I ask about the controller I mean the one we changed last Tuesday. Two people with a long history can give a beautiful demonstration of how efficiently they work together, leaving a third person with remarkably little idea what either of them was talking about.

## The authority I cannot put in a folder

Look at the last line of the two lists. I had the password that allowed me to change the reservation system. I could also go into the lab meeting and ask whether we should keep Friday afternoon free for people trying a robot for the first time. Perhaps we arrived at that arrangement after a long conversation with the students who used to rely on having the whole afternoon for their experiments.

It would be easy to give my successor the password. I could probably find a record of the conversation and a copy of the calendar from the week before we made the change. I would still like somebody at the lab meeting to say whether the new engineer can invite us to have the conversation again.

I think about this when I see demonstrations of an agent taking over a long-running project. There is a considerable achievement in finding the right files, recovering the environment and making a useful change on the first day. I would be even more interested in the first occasion on which the new person responsible for the project wants to depart from a perfectly good precedent. Where do they take the question? What would they have to bring with them in order to get an answer?

If the answer is always to ask the previous engineer, I have a fairly good idea what the first month of their new job is going to look like.

I would like to try a different last day at work. Let my successor propose one change while I am still there and ask me to sit quietly beside them. Every time I feel an irresistible urge to say, “Before you do that, you should talk to somebody,” I have a little more work to do.

I would like the student to get a turn as well. Let them ask to keep a robot in its current state for another month, when doing so will interfere with an experiment I had promised somebody else could start on Monday. When they look across the room for an answer, who do they look at?

What I owe my successor might be a paragraph of missing instructions. It could also be a decision nobody has authorized the successor to revisit. A handoff can leave a person in possession of the code, the history and the responsibility for a system whose most consequential choice still belongs to someone who has left.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** K. Interaction, delegation, and responsibility | **Candidate tags:** participatory-design, sociology-of-science

Reading leads: CSCW, articulation work (Anselm Strauss), cooperative work and handover studies, and software incident handoffs. Study an actual transfer between roles. Distinct from 63: focus on the recipient's understanding and responsibility rather than format conversion.

</details>
