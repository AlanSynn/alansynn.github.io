# A Machine That Leaves Marks

Suppose I show you two drawings for the face of a wooden figure and ask which expression you prefer. You put one over the other and, quite reasonably, ask whether I sent the same file twice.

I did. What I meant to send you were the instructions for cutting it.

Imagine a wooden face whose cheek carries fine parallel lines. The maker wants them to follow the smile. Rotating the entire drawing on a sheet might change the relationship to the grain. Rotating only the direction of the finishing passes might change how the cheek catches the light.

![Two cheeks have the same outline, eyes and smile. The lines made by the tool run across one cheek and turn with the smile on the other.](figures/061.svg)

In the drawing I have exaggerated the marks so that I can see them. I might like the one on the right less once I cut it. A line that looks like a continuation of the smile from one position might look like a wrinkle when I turn the face toward the light.

## How deep is a line in a drawing?

There is a fairly simple way to give an artist this freedom. Let them draw the lines they want on the cheek and turn each line into a shallow groove. If one of the lines needs to continue the curve of the mouth, the program already knows where the mouth is. Why would I want to give the artist any more trouble than that?

Consider how I might decide on the depth of the groove. If I want to fill it with paint I can try a sample, see how much color stays in the cut after I wipe the surface and make a fairly sensible choice. If I want to catch the light for an instant as the head turns, I am interested in the orientation of a little patch of wood on the side of the groove. A narrow cut and a wide cut to exactly the same depth might give me different patches.

![The cutter leaves a groove below the eye. The path of the tool has become part of the face.](scenes/061-a.svg)

Now imagine making the whole cheek by moving the end of a round cutter across it many times, leaving a little ridge between one pass and the next. I can try to make the ridges inconspicuous by putting the passes very close together. Or I can decide that I like them. In the latter case I have found a way to make a large number of small grooves without ever specifying the depth of a single one.

There is something appealing to me about the second possibility as a computer scientist. I might have spent a considerable amount of effort finding a way to reproduce the cheek with as few passes as possible while keeping the ridges below some height. I now have a customer who is specific about the side of the ridge they hope to see. It would take a fairly substantial change in my understanding of their problem to recognize that some of the work I did to estimate the error could become useful in designing the surface.

It also works in the other direction. If the artist asks me for a smooth surface, it might help enormously to know which way the figure will face when somebody looks at it. I may have a choice of places to leave the small ridges I cannot afford to remove. A place where the artist would have liked to draw a line is a fairly promising one.

## Where the lines run out

Look at the little fan of lines on the right. Try to extend it toward the eye and down to the chin while keeping the spacing constant. At some point I have to decide how to end a line, how to introduce another one, or where to let the spacing change. I have left a convenient white space around my three strokes.

I would like to be able to draw just the middle line and let the computer tell me how far we can carry the other two alongside it. When the lines start getting crowded, show me the place. I might choose to let the marks disappear into the corner of the mouth. I might discover that a change of direction just below the eye gives me a much more interesting face. I might decide to sand that part of the cheek smooth by hand.

It makes a difference to me whether the artist has to know in advance what a cutting machine can do in order to try this. If the designer of the tool has already decided that visible ridges are always an error, the person drawing the face may never have occasion to find out how much they like them.

That uncertainty is part of what I find interesting about developing software for making physical things. If I leave the choice of finishing passes to the machine, I can give it a fairly well defined problem. How quickly can it cover the surface at a given spacing? In returning just the best answer, I may have made it difficult for the artist to discover that there was a choice here worth making.

I would like to be able to select the cheek and ask for three small samples on an offcut from the same board. Keep the grain in the same direction in all three. Let me turn the pieces in my hand. On the inside, where the face fits against a moving part, I am content to let the program choose a finish that meets the needs of the joint.

![Three offcuts from one board. The curved passes get closer together as you move to the right.](scenes/061-b.svg)

## Which sample did I choose?

Suppose the second sample looks wonderful. I tell the program to use it for the face. If the sample is a flat piece of wood and the cheek bulges out toward the viewer, what did I ask the program to transfer?

I could keep the distance between passes measured on the table. As the cheek gets steeper, the distance measured along the surface will grow. I could instead ask for equal spacing along the cheek and get a different drawing of the path from above. If the appearance I liked had to do with how a particular kind of wood split at the edge of the cut, I might have difficulty getting either one to look like the sample.

This is a good reason to show me the three samples on a little curved surface. An even better sample might be one cheek of the figure itself, particularly if I am already planning to cut a spare head. I can give the head a turn under the lamp I plan to use and discover whether the line reads as part of the smile from the other end of the room. A small saving in wood can make a sample uninformative.

I think I would keep the rejected sample too. The next time I am looking for a way of making the figure seem a little older, the wrinkle I spent so much effort trying to take out of the face might be exactly what I want. I would like to be able to turn the sample over and find enough of a description of what I did to try it again.

Now imagine another artist opens my file, improves the way I laid out the pieces to save wood, and sends it back to me. What do I need to check before I cut another face? At some point in making the first one, the angle between the grain and the path of the cutter became part of the expression. I would like to be able to save that angle as carefully as I save the curve of the smile.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** I. Craft, mechanisms, and fabrication | **Candidate tags:** computer-science, participatory-design

Reading leads: computational craft, expressive fabrication, toolpath design, and studies of visible fabrication traces. Choose a published project in which the process itself is an expressive variable; keep the woodworking scene hypothetical.

</details>
