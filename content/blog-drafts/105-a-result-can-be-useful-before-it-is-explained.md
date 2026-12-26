# A Result Can Be Useful Before It Is Explained

How many examples of something working do you need before you can stop trying to understand why it works?

My answer as an engineer depends on what I have to do next. Suppose I have written a program that locates the edges of a piece of paper in a photograph. It works beautifully in my workshop and poorly in yours. You have a different camera and a much nicer light.

| | My camera | Yours |
| --- | --- | --- |
| My light | Works | ? |
| Your light | ? | Fails |

You offer to lend me your camera for the afternoon. If all I need is a replacement for mine, I can take a few pictures of the objects I work with under my own light. If the program works well enough, I am happy to buy the camera. I would much rather spend the rest of the afternoon making something.

But I just gave up an inexpensive opportunity to learn something. What would have happened if I had brought my camera over to your workshop?

Suppose both cameras work in my workshop and both fail in yours. I am now tempted to tell you to buy a cheaper light. You might reasonably point out that I have yet to try moving a light. Your table might be almost exactly the color of the paper.

![Moving the camera to another workbench also changes what surrounds the paper, including the light from a window.](scenes/105-a.svg)

## Changing one thing at a time

I have been a little dishonest in the way I drew the table. The labels on the left say *my light* and *your light*. What I actually varied was the workshop. Look at the four photographs without the labels. Would I have thought to blame the light?

I could make an almost identical table with a different choice of rows. White table and dark table. Sun coming through the window and the blinds closed. Your hand holding the paper down and mine. I might have a good reason to suspect one of these explanations. The two observations that made it into the table have not done very much to distinguish them.

Let's take the inconvenience of moving a light seriously and change something easier. Leave the paper, light and camera where they are and slide a dark sheet underneath the paper. Half of it is now on the dark sheet and half is on your table. My program finds the edges where they pass over the dark sheet and loses them at about the place where they cross back onto the table.

![Slide a dark sheet under the left half of the paper. In this imagined camera view, only that half gets a blue outline.](scenes/105-b.svg)

I can give you the rest of the sheet. For my own work I now have a single photograph in which I can see both the success and the failure. It becomes harder to explain the difference by saying the entire camera was out of focus. I can look at the actual values on either side of the edge.

I could still be wrong about what the sheet did. Perhaps it lifted the paper just enough to cast a shadow, and what the program has been finding is the shadow. I would want to move the light after all.

At what point am I allowed to go home?

I think this is also a good reason to do research on problems we have already solved. I can be entirely satisfied with my decision to buy a camera and have very little to offer the next hundred people who want to use my program. If I learn that the important property is the difference in brightness between the paper and the background, I can tell them what to look for in a photograph they already have. I may even be able to fix the problem for some of them with a sheet of black paper.

## How far should I trust the explanation?

That last sentence contains an assumption of its own. If the program needs a difference in brightness, the useful property of the sheet is that it looks different from the object on top. The next person who wants to photograph a piece of black paper should probably try a white sheet.

I could tell this person something true about my program and leave them unable to make that prediction. I could point to the instruction that discards a candidate edge when a number falls below a particular value. I could reproduce the calculation for every pixel in their photograph. If I have nothing to tell them about how the photograph is likely to change when they move something in the room, my explanation of why the program gave up ends just before the part they needed help with.

In contrast, my poor theory that you bought the wrong light has at least given me a test I can perform. If I move the light and the program still fails, I have lost a reason to ask you to spend money. If I move it and the program works, I want to leave it there long enough for you to finish your project. I can come back to the shadow tomorrow.

The important condition for taking the camera home is that I can examine the result independently. I know what a sheet of paper looks like. Put the line the program found on top of the photograph and I can see whether it ran off the edge. If I were relying on the program to find a defect in a part of the image that I couldn't interpret myself, I would have a different problem. What gave me the confidence to stop early was a cheap way of recognizing a mistake.

This is part of what I value about engineering. There are occasions when I can make someone's afternoon considerably better with an idea whose limitations I am going to spend a long time trying to understand. The part I would be uncomfortable with is telling the next person that buying this light will solve their problem on the basis of that afternoon.

## Which questions are worth carrying to the next project?

In computer science we sometimes have the luxury of making another observation at very little cost. If I am choosing between two ways of processing an image I can try both on the exact photograph I have to process. I might be able to make that decision over and over again for less than it would cost me to understand why one method does better on a subset of the images.

Now imagine that my job is to decide where to put a camera in a machine we are going to make a thousand copies of. The next observation I need is a photograph from inside a machine nobody has built. Some of the properties of the photographs can still change. This is when I want to understand the shadow. Did I leave enough room for the light to come in from the side? Can the paper move toward the camera? How far away is the surface underneath it?

I expect that AI will give us many more occasions to find something that works before we have a satisfying account of why it works. I welcome that possibility. It makes an old question about research more interesting to me. Of the many things I could spend time explaining about a successful result, which one will let someone make a decision they cannot afford to try both ways?

I am happy to be the engineer who borrows the camera and goes home. If you are going to build a thousand of these machines, I hope you also have someone whose job it is to stay a little longer and move the light.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** M. Research as a practice | **Candidate tags:** philosophy-of-science, computer-science

Reading leads: explanatory versus predictive modeling, empirical regularities, and scientific mechanisms. Use a verified historical case where utility preceded a satisfactory explanation; distinguish practical success from validated causal understanding.

</details>
