# A Field with Too Many Founders

Founding a research project is a wonderful way to avoid reading somebody else's code.

This is a little unfair. A new implementation can reveal assumptions the first group never noticed. Competing approaches can keep a field honest. I worry about a more specific situation. Two groups independently produce beautiful first demonstrations. Each publishes. Neither learns what it would take for another person to extend its work.

As AI makes a first implementation cheaper, I expect more occasions when it is privately sensible to begin again. A student can describe the experiment they want and get a small program they understand. Learning an existing system costs a week and involves a conversation with a stranger. The choice of the small program may be impeccable. Repeat it across a field and we may accumulate remarkably little experience of taking over one another's ideas.

![A two-footed figure crosses the floor in the first demonstration.](scenes/175-a.svg)

## The unusually difficult second example

When I write a small program to see whether an idea works, I have a fairly high tolerance for peculiarities. Let the character have exactly two feet. Put the ground at zero. Assume the first frame is a good place to begin a step. I can always come back to those decisions if the idea turns out to be worth pursuing.

In fact I am inclined to recommend this to somebody starting a research project. A substantial amount of work goes into making a program general, and until I see the idea work once I am very likely to be wrong about what I will need to change. If you ask me on the first day whether a character needs to be able to walk on the ceiling, I am going to ask you to let me get it across the floor.

On the day the first movie looks good, though, there is an awkward change in who has a reason to come back to those decisions. I have a great many things to do to finish the paper. Somebody else is beginning to plan the next one.

Take a tool that animates a walking character. A second lab would like to make a bird walk on the same stage. Before writing any code I can already think of three different things the second lab might have to do.

![Give the new team a bird. Its feet slide if all they do is move the body across the stage.](scenes/175-b.svg)

| Second team tries a new figure | What the attempt reveals |
| --- | --- |
| Change a setting | A working control |
| Edit the solver | An assumption about the figure |
| Call the first author | A decision nobody wrote down |

What knowledge does a second contributor produce? A line called “floor height” may turn out to mean the height of the first character's ankle. A bird is a quick way of finding out. Once I know which it was, I can make a judgment about how much of the original idea I can use in my own work. A sufficiently good machine might do much of this investigation. Somebody still has to decide that finding out is worth a week.

Look at the last row. I have made it sound a little embarrassing to put in a telephone call. Imagine the conversation.

The second group asks where in the model the foot touches the floor. The author draws a little dot near the heel and explains that during a step the dot stays still for a few frames. The bird walks with its heel well off the ground. We could move the dot toward the front of the foot. Now the second group asks what the author would do for a foot that rolls from one contact to the next.

I would be willing to spend a week to have this conversation if somebody could show me at the end of it which parts of the method depend on having one stationary dot. Perhaps the dot was a convenience for drawing the first figure. Perhaps the entire argument about how to separate the motion of the body from that of the foot requires it. I can make both versions of the method look wonderful with a character who walks the way I expected.

## What does it cost to start over?

Suppose the second group has an excellent agent and writes a new system for the bird before either author has time to answer the phone. The new system works. The agent has chosen a different representation of contact, and I can give a good seminar on why it was a reasonable choice for a bird.

There is one question from the conversation I can no longer answer quite so easily. Would the first idea have worked? The question matters to a third group wondering whether to use it for a figure with wheels. If the new system required a different representation, there is a promising research problem here. If the new system happened to use a different representation because that is the code the agent knew how to write, we have rather little evidence of a limitation of the first one.

I could discover the answer without reusing a single line of the old implementation. Ask the agent to reproduce the argument using the old representation, show me the first step that fails, and let the authors of the original system tell us whether we have understood it. This might be a much better use of everybody's time than spending a week getting old dependencies to work.

What I want to preserve is the opportunity for a decision made in the first project to be questioned by somebody who needs something from it. The old code is one of the few places where I have a reasonable chance of finding the decision.

I would be quite disappointed if we rewarded the second lab simply for the number of lines it kept. Somebody who takes a ten-thousand-line program apart and shows me the thirty lines on which the result depends has done an extraordinary service to the next reader. The willingness to put those thirty lines to work somewhere else is what makes their account of the first program so interesting to me.

## A contribution with two addresses

I would fund a small number of projects on the condition that the principal investigator joins a stranger's project halfway through. Let the two groups publish an account of what the second group was forced to replace. If starting over really is cheaper and loses nothing, that would be an extremely useful result.

I would like the resulting paper to contain a change small enough to send back. Perhaps it is an example of the foot rolling over a curved surface and a drawing of why the single point slipped. It could be a two-line correction to the description of what kinds of feet the original method supports. There is a reader of the old paper, quite uninterested in birds, who needs to see that drawing. I would like them to be able to find it where they went to get the old code.

If an agent makes generating the first example cheap, I expect there will be a great many more of those addresses. I would be very sorry if the only answer we could find at each of them was an invitation to go and start our own project.

There is a selfish reason I would like to see these papers. It is difficult to know which of my own ideas were peculiar to the first example. I was there when the names were chosen. They all make sense to me.

A research area can have a great many people capable of inventing its first tool. I would like to know how many tools in it have acquired a second author who was free to walk away.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** U. Who gets the next turn | **Candidate tags:** academia, ai, sociology-of-science

Conditional prediction about incentives and a funding proposal. No trend in software reuse or claim about current AI productivity is asserted.

</details>
