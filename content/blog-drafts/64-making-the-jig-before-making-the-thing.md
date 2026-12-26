# Making the Jig Before Making the Thing

Suppose I spend thirty minutes making a guide that saves two minutes per part. After fifteen parts I have earned back the time. Now suppose the guide lets a colleague do the work while I am away. For a workshop with a deadline on Tuesday, the first part made on Monday might be enough to justify the entire expense.

I find the first answer much easier to defend. I can write down the assumptions, change the time it takes to position the guide, and tell you precisely when it is worth making.

![With thirty minutes of setup and two minutes saved per part, the total extra effort falls from thirty minutes to zero at part fifteen. The first usable part can arrive much earlier.](figures/064.svg)

Look at the point near the left edge of the figure. I am twenty-eight minutes behind. If you saw me put the guide away after a single use, you might draw a fairly unflattering conclusion about my ability to estimate how much of something we were going to make.

There is a version of this little calculation in which I knew very well that we were making just one piece. On Friday afternoon I had the shop to myself, a scrap of wood and half an hour to spare. The actual piece will arrive on Monday. If it had arrived a day earlier I would have been happy to skip making the guide altogether.

To defend the expense of making the guide for just one piece, I need to know quite a bit about the workshop.

## What did I leave in the shop?

Suppose the holes in a row of wooden figures all need to be the same distance from the base. I know which edge to measure from because I know how the figures will sit on the stage. My colleague has the loose pieces and a drawing of the finished scene. The bodies are different heights and several of them stand on tiptoe.

![The guide seats on the tab below the stage. The three figures differ in height, but the drill opening lands at the same level.](scenes/064-a.svg)

If I cut a guide that locates against the same mounting tab on every figure, I can make a small part of what I know available to my colleague on Monday. If I make a guide that fits beautifully around the outline of the first figure, I will probably get a call on Monday morning.

It is instructive to think about what I could have done for my colleague in those thirty minutes. I could have written the distance from the hole to the base of the figure on each of the drawings. If we both knew which edge to use, this might have been an extremely generous amount of time to spend writing a number.

I could have drawn a line across a picture of the stage and shown where all the holes had to land in relation to that line. This would let my colleague deal with a figure I had never seen. If the director wanted the figures arranged on a staircase at the last minute, I suspect the drawing of the stage would be considerably more useful than the guide.

Or I could have cut the guide. If it fits the right way around and is difficult to put on the wrong way around, somebody who has never seen the stage may be able to use it. I have saved them the trouble of working out what I meant by the base of a figure standing on tiptoe. I have also made it possible for them to get through much of the job without discovering what all those holes were for.

There is a small irony in thinking about this as the problem of transmitting knowledge. In one case I have tried to make it as easy as possible for my colleague to understand a relationship. In another I have tried to make it as unnecessary as possible for them to understand it.

## Thirty very consistent mistakes

Here is one way I could regret choosing the guide. Suppose I misunderstood which side of the stage the audience was going to sit on. The holes have to be a little to the left of each mounting tab as seen from the audience. I have made a beautiful little piece of equipment for putting them on the right.

At what point will anybody find out?

If my colleague has to work out where the audience will be before putting a mark on the first piece, I have given them a fairly early opportunity to disagree with me. If they have a box of pieces, a guide and an hour, I may find myself on Tuesday morning with an almost perfect measurement of how repeatable my error was. It is particularly unfortunate if the figures were difficult to cut in the first place.

I think I would make a little piece of the stage too. Put one figure in it. The arm that is supposed to reach through a window can either reach it or it cannot. Let somebody try the operation once while all of the remaining pieces are still intact.

![Try the first figure in a scrap of scenery before drilling the rest. Does the hand reach the window?](scenes/064-b.svg)

This may sound extravagant. The extra piece of stage has just made a bad calculation about the first part even worse. But what I have bought with it is an opportunity to check one decision before it becomes thirty decisions. I could easily imagine spending more time on that check than I spent on the guide.

## What should a machine learn to make?

A machine that made one guide for each figure could save my colleague the trouble of measuring. Somebody would still have to match up the guides and the figures. If there are thirty figures on the bench, I would take considerable pleasure in being able to send just one guide.

Suppose I can build a machine that takes a drawing of a part and produces an excellent guide for it. How do I tell the machine that several drawings on my desk belong together? What can it infer about the dimension I went to some trouble to keep the same? What does it need to ask me while I am still in the shop?

There is a way of posing the research problem that I think would yield some interesting machines. Show the system three completed figures and give it access to the materials we used. Ask it to leave behind something that will let another person make the fourth. It may make a guide. It may draw the stage. It may cut a slot in a scrap of wood just large enough to test whether a figure will fit. I would like to see which of those gifts the next person keeps.

I would be careful about choosing the fourth figure. If I use a copy of the first, I could learn a great deal about repetition and little about the kind of help that would be useful next month. If I choose one with no relationship at all to anything the system saw, an excellent answer may be to leave the tools clean and the scrap wood untouched.

Perhaps we could let the maker choose. Here are the three characters they finished this morning. What do they have in mind for the fourth? I have a feeling the guide I would make for somebody who says they need another soldier would be different from the one I would make for somebody who says they have had quite enough of soldiers and would like to try a horse.

The calculation at the beginning assumes that we know which operations are repetitions of one another. For the person making the jig, working that out may be the most interesting part of the job.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** I. Craft, mechanisms, and fabrication | **Candidate tags:** computer-science, robotics

Reading leads: fixture design, design for manufacturing, toolmaking, and programmable fabrication. Develop a concrete example comparing repeated measurement to a reusable guide, including setup cost and variation.

</details>
