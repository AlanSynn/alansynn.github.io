# Baselines Are Contracts

When I read a systems paper I am comfortable asking why the authors gave their method something they did not give the baseline. More memory, a better index, a chance to look at tomorrow's requests. I still ask versions of this question in graphics. Sometimes I have trouble deciding what a fair answer would even look like.

Consider a reconstruction program that asks me to draw the outline of the object in the first photograph. I can give the same outline to a competing program, only to discover that it has no place to put it. We can compare the two products as sold. We can also pay somebody to make an adapter and study how much of the gap survives. I would keep both rows.

The version of this problem that interests me most is one in which the new algorithm is identical to the old one. Someone discovers how to ask me a question about the image, incorporate my answer into the input, and run the old algorithm again. The difference in the resulting shapes is spectacular. How much of the new method do I have to give the old one before I can make a publishable comparison?

## The work of drawing a line

Here are three comparisons I could have meant when I asked the authors to be fair.

| Inputs to the two programs | What I can compare |
| --- | --- |
| The photographs alone | How well each program can work unaided |
| The photographs and a drawing for one | What I can get out of the two existing tools |
| The photographs and a drawing for both | What remains of the difference after I build the adapter |

The first row could take away the whole reason for inventing the new tool. The second gives us very little reason to claim that its underlying algorithm is better at inferring a shape from photographs. The third has a curious property. In order to be fair to the old method, I may have had to invent a new one.

Take a photograph of a thin wire sculpture on a cluttered desk. Some of the dark lines on the desk are shadows. Others belong to a second sculpture behind the first one. Perhaps I made the sculpture. It takes me very little effort to run my finger along the wire in the photograph. In doing so I may have supplied a considerable amount of information about what was in the room. I may even have indicated where the wire goes behind another object.

![A second wire sculpture stands behind the first. Try following just the nearer strand.](scenes/004-a.svg)

I can give both programs precisely the same file and still have a fairly serious problem if I report this as a method with which anybody can reconstruct a sculpture from a photograph. Where did the drawer of the line get to stand? Could they walk around the desk? Did they have a second photograph? Can a person who has only seen the picture I printed in the paper draw a comparably useful line?

I can also imagine the answer going the other way. A person preparing a catalog may already have spent the better part of a day cutting the sculpture out of the photograph. They have the outline. It would be ridiculous to tell them they have to pay for that day of work a second time to use my program. The same ten minutes of drawing can be a very expensive source of extra information in one comparison and cost almost nothing in another.

## Where did the improvement come from?

If my claim is that the drawing supplies useful information, I can try a fourth comparison within my own program. Take away the drawing, or deliberately make part of it inaccurate. Where does the reconstruction change? If a drawing of the wrong outline works just as well, I have a serious problem explaining the contribution even if I win every comparison in the table.

Even this test requires some care. The person drawing a line may be telling the program where to look, which of the two objects they want, or where the surface of the object ends. Move the line clear across the photograph and all three answers change. To test my more ambitious claim about the value of a precise contour, give the program an accurate indication of the region in both cases. In one case follow the bends in the wire. In the other smooth them out. I am especially interested in the parts of the reconstruction near those bends.

![Smooth away the little loop. The pencil still points to the same sculpture.](scenes/004-b.svg)

Say the coarse indication does just as well. I have lost a rather nice account of how my algorithm works and possibly gained a much better interface. Why have I been asking an artist to draw all those bends?

I think this is part of what I like about good experimental work in systems. In trying to assign credit to a particular component of a system, I occasionally arrive at an experiment whose most interesting outcome would be permission to take that component out. In an interactive system I can apply the same reasoning to work I have assigned to the user. It seems only fair that they should have an opportunity to be relieved of an unnecessary job too.

There is a measurement I would particularly like to see in the sculpture paper. Give the program an outline, let it reconstruct the object, and then tell the artist they have another minute to improve the result. Where do they spend it?

Perhaps they correct one small part of the outline where the wire crosses itself. Perhaps they walk around the table and take another photograph. The most useful baseline for the new drawing operation may turn out to be a second press of the shutter. We have deliberately given different kinds of information to the two programs. What we have kept the same is the amount of somebody's afternoon I am asking for.

Even then, I would be a little suspicious if the person taking the photograph was allowed to see the first reconstruction and the person drawing the outline had to do it from scratch before seeing anything. Information also went in the other direction. An imperfect reconstruction can tell me precisely where another minute of drawing would be useful. Getting that minute spent well could be the entire contribution.

## The machine somebody would actually replace

As AI systems become components of many methods, the contract becomes harder to see. One system might use a pretrained model, extra computation at inference time, or access to an external tool. Comparing at equal inference cost can answer a different question from comparing the best attainable result of each system. Both questions are reasonable. The choice should follow the contribution being evaluated.

There is a familiar disagreement about whether to compare against the version of an old system that people actually run or the one a very good engineer could produce given enough time. As a reader I have some sympathy for both parties. A small lab with an existing server may need to know what it will get by installing a piece of software this afternoon. As an author claiming to have discovered a better way of using memory, I should be concerned if an afternoon spent changing the buffer size in the previous system eliminates my entire advantage.

The difficult cases are the ones where the best version of the previous system becomes obvious only *after* I have explained the new idea. Someone reads my paper and discovers that with a few lines of code they can get the same effect in their old system. I would be willing to give up the claim that everybody should replace their system. I would feel considerably less inclined to withdraw the paper. I might even put those few lines on the first page.

The reader can reasonably ask what I contributed if a competitor can do it that easily. For the sculpture, I would answer by describing what used to be hard about making the outline useful, which part of that difficulty we have understood well enough to remove, and who had the information all along. That is a more demanding explanation than a percentage improvement in reconstruction error.

I think of a baseline as a contract between an author and a reader. If you can give me these inputs, and you care about this outcome, here is what you have reason to expect from changing methods. The reader gets to say that the contract is a very poor description of their situation.

There is a little experiment an author can do on a table of results. Exchange the names of the two programs. Am I willing to supply the drawing to the program I am now arguing against? If the answer has changed, it might be a good time to explain what I was asking the comparison to settle.

The cost of the adapter tells me something the adjusted scores cannot. An artist with a stack of carefully prepared outlines may be willing to buy the first program precisely because somebody has already done the work of admitting those drawings into the computation.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Evidence after the scoreboard | **Candidate tags:** computer-science, philosophy-of-science

Checked example: [RoSE4D, Section 6.2](https://arxiv.org/html/2412.05278v2), which compares shared renderings because the prior methods do not supply all the same intrinsics. Reading leads: ML benchmark contamination, compute-budget comparisons, and HCI comparisons with expert workflows. Avoid claiming every baseline must produce identical outputs.

</details>
