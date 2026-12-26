# The Fastest Program in the Museum

Put an old program in a museum. Beside it place the machine it ran on, the input that once made it famous and a stopwatch. A visitor presses a button and sees the original result.

Now let a second visitor use the program for an hour.

Suppose the expensive operation is making a preview of a drawing. The first visitor waits ten seconds. The second learns to edit several lines at once, press Preview, then go do something else. A later version makes a preview in a tenth of a second. With that version the visitor might check every stroke. The two versions have different users even when the same person sits in the chair.

![The finished square is the same. With a preview after each stroke the artist has already seen three possible places to change course.](figures/166.svg)

I find this a particularly difficult kind of progress to explain from the systems side of computer science. If I speed up a program by a factor of a hundred, I would like to say that someone gets a hundred times as much done. An artist who starts over after the third stroke has just used some of my speedup to produce fewer finished drawings. I can easily imagine being that artist.

## Two afternoons on four clocks

Imagine that we have an exceptionally considerate visitor who agrees to do exactly a hundred strokes, in the same order, in both versions. On the old program they make a preview after every ten. On the new one they look after every stroke. The first afternoon contains a hundred seconds of rendering. The second contains ten.

![Four edits accumulate before the machine will show a single line.](scenes/166-a.svg)

I have managed to turn a hundredfold improvement into a tenfold one, and I have been generous to the person making the measurement. I have not allowed the visitor to lift the pen and try a line again.

Take a copy of the command history from the second afternoon. Play it on the first machine. A thousand seconds. In a museum that charges by the minute I have an excellent reason to do the opposite experiment, replay the ten previews on the new machine and get my result in a second.

The four numbers all tell me something I would like to know. The trouble begins when I forget which afternoon it was possible for the person to have. If it takes ten seconds to see the result of a stroke, there is a good chance that after three or four strokes I have started making a different kind of drawing.

Consider the little square above. After the first two sides I can see how sharp the corner looks. I might start another square just beside it with a softer corner. If the first two drawings take a long time to arrive, I might do the comparison on a piece of paper next to the machine. A very important part of the work has a way of quietly moving off the computer I am measuring.

There are three exhibits I want. One runs both versions on the old sequence of commands. Another runs both on a sequence recorded with the new version. A third lets a visitor work toward the same drawing under each condition. On the new sequence the original program may spend most of its time rendering previews the artist would never have requested at that price.

I would give the visitor the paper in both sessions and take a fairly serious interest in what gets put on it. There is a way for my new program to acquire a considerable amount of additional work without there being any more work in the room. Something a person always did by hand has become convenient to do in the program. If I count commands I will be quite excited. If I ask the person whether they made any more comparisons than they usually do I might be disappointed.

It would be a pity to discard the thousand-second result. It measures something about the cost of trying to live a new way with an old machine. The reverse replay tells me how much of yesterday's afternoon I could save. The live sessions might reveal that the saved afternoon has been spent examining a corner of the drawing no one used to have time to see.

I would have to give some thought to who gets the first hour in the museum. A visitor who starts on the new program will have already seen a hundred versions of a drawing by the time I sit them down at the old one. They can take that knowledge along. It may take very few previews to draw the same thing again. A visitor who begins on the old machine will have a different advantage. They may have developed a good way of drawing on paper while they wait, and be in no hurry to give it up.

So I would like a second drawing, a new visitor who has used neither machine, and, if I am lucky, somebody who worked with the original program when there was no faster version in the museum. I would ask that last visitor to show me a way of spending the ten seconds that I had failed to preserve in my reconstruction of the old machine. A stopwatch can be quite faithful to a piece of hardware and remarkably unfaithful to an afternoon.

![The same square arrives a stroke at a time. At which corner would you stop?](scenes/166-b.svg)

## When does a new way of working become affordable?

One of the reasons I am interested in this problem is that it gives me a different way of deciding where to spend time on optimization.

Suppose I have a choice of two projects. One will save a minute every time the visitor makes a final print. The other will make a little preview appear while the visitor is still dragging the pen. On the old recording there are ten previews and a very reliable record of how often we print. There are no commands at all asking for the picture to be updated in the middle of a stroke. I can produce a fairly convincing argument in favor of the first project without having to estimate what the second one is worth.

Now imagine making the second change. Move the pen slowly toward the edge of the square. Watch the corner become round and stop when it looks right. Before, I needed a number for how round I wanted the corner to be, or a willingness to try a few. Now my ability to recognize the corner when I see it is enough to let me draw it.

I find that a surprisingly consequential thing for a systems engineer to have an opinion about. A decision about how frequently to update an image can change what I have to know before I am allowed to begin.

I would still want that minute back at the printer. It is possible to make a terrible case for expensive systems research by inventing a wonderfully creative person who will take advantage of every improvement I offer them. That is what I need the visitor for. I can implement a small version of the second project, even if it works only for squares, put the pen down and see whether anyone takes the opportunity to stop at a corner.

If I had room for one more object in the case beside the stopwatch, it would be a sheet of paper with all the intermediate drawings. There is a version of progress in which the finished drawing takes just as long, and the artist has seen a hundred times as many reasons to change it.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** T. What the evaluator learns | **Candidate tags:** computer-science, philosophy-of-science

Museum and times are illustrative. Counterfactual replay holds commands fixed. The live comparison allows demand to change and would need order controls. The final hundredfold variation is a possibility, not a throughput claim.

</details>
