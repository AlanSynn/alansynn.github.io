# A Diagram Can Change the Question

Two points run around a circle. How big a circle does the point halfway between them draw?

I have left out a piece of information. Here are two possible answers.

![Two points on opposite sides of a circle have a fixed midpoint. At a 120° separation it traces the smaller blue circle.](figures/038.svg)

Two points travel around the same circle in the same direction at the same constant speed. Draw a segment between them at each instant. I am interested in the path of its midpoint. If I only draw the paths of the two points I get exactly the same picture on both sides.

The picture on the left is almost disappointing. Put the points half a turn apart and the middle of the segment goes nowhere. On the right I have moved one of them forward by a sixth of a turn. The segment is now a chord, and its midpoint goes around a circle exactly half as large as the original.

## The point I forgot to mark

Try to draw the picture on the right before you know the answer. You can put the tip of a pencil in the middle of the chord. Now move both ends a little way around the circle and find the middle again. Three or four marks into the exercise I think you will have a fairly good idea where to put the next one. How do you know?

It helps to change what you regard as moving. Draw the endpoints and the chord on a piece of transparent paper. Pin the paper down at the center of the large circle and turn it. The whole picture moves with the paper. I can put a dot anywhere on it and be sure that the dot will make a circle of its own. The question I began with, which involved keeping track of two moving points and computing an average at every instant, has become a question about a distance I can measure while everything is standing still.

I like this example because the second picture gives me a fairly pleasant way to do some mathematics. Draw a line from the center to either end of the chord. Cut the resulting triangle in half. The radius of my new circle is just the adjacent side of a right triangle whose hypotenuse I already know. I can turn the problem around and choose the angular separation to give me a circle of a particular size.

If the two points are 120 degrees apart, either half of the triangle has an angle of 60 degrees at the center. Its short side from the center to the midpoint is half the radius. For points very nearly opposite one another, that side becomes very short indeed. For points nearly on top of one another I get almost the whole radius back.

For a wheel with a radius of ten centimeters, the difference is appreciable. The midpoint in the right hand picture travels a full ten centimeters from one extreme of its motion to the other. A maker who wants a very small movement might think of putting both pins near the center of the wheel. Our little triangle offers another possibility. Put the pins as far apart as you can, then bring them just a little closer. I think I would have had a harder time coming up with the second idea from a beautiful drawing of either circular path.

I have also acquired a wonderfully easy way of being wrong. Change the speed of one of the points. The two original paths are still identical. I can still use the triangle to tell you where the midpoint is at any given instant. But if I want to follow it with my pencil I have to be prepared to draw something quite different from a circle. I have lost my piece of transparent paper.

## An unfortunate property of the face

There is a small mechanical project hiding in this drawing. I would like to put a face in the middle and make a great show of turning the two ends while the face stays remarkably still. How accurately do I have to put the ends opposite one another before you stop noticing the wobble? A very short chord and a diameter would require different lengths of material, something I have happily ignored in my drawing.

There is a more serious omission. I have made a very good argument for why a point in the middle will remain still when the ends are exactly opposite one another. What happens to the face?

![Bolt the face to the turning bar. Its nose stays put while its smile turns upside down.](scenes/038-a.svg)

Draw two eyes and a mouth on the transparent paper, with the nose at the pin. Half a turn later the face is upside down. I can have two very different opinions about the success of my little invention depending on whether I am watching the nose or looking at the expression. The drawing has been extremely generous to me about what it means for a face to stay still.

One way to repair it is to put the face on a separate piece with a joint at the midpoint. I can arrange for the ends to turn and for the face to stay upright. If I attach it to the fixed frame while I am at it, there is a rather embarrassing question about why I am going to so much trouble to manufacture a stationary point in the first place. Screw the face to the box. Let the two ends move behind it.

![Fasten the face to the box. The bar now turns behind it without moving a single feature.](scenes/038-b.svg)

What I was interested in, it turns out, was the opportunity to move the face a *little*. Change the separation of the endpoints and give the character a very slight circular motion while the two arms are flailing about. I have a reason to keep the moving midpoint. I now need a way of controlling the orientation of a part whose position changes. This is quite a bit more of a mechanism than I had on the transparent paper.

## When the explanation is finished

I could have started the essay by writing the coordinates of two points in terms of an angle, adding them, dividing by two and simplifying the expression. It would be very difficult for the algebra to forget about the requirement that the angular velocities be equal if I used the same angle in both expressions. It would be easy for me to forget about the upside down face.

It would also be fairly easy to teach somebody to reproduce the equation without giving them an occasion to wonder about the movement of the midpoint. In the other direction, the person with the transparent paper can give me a perfectly convincing reason to expect a circular path and be unable to tell me how far apart to drill two holes in order to get it. I like moving back and forth between these descriptions of the same object. I am a little suspicious of how much of that activity disappears by the time we put the diagram in a paper.

There is a particular use for a diagram that I would like authoring systems to become much better at supporting. Let me construct something on top of the thing I am working on without making it part of the design yet. Trace a location, measure a distance, or attach an imaginary face to a moving line. When I change the design, let the observation change with it. I could have very little idea which observation I will want to keep when I begin. I might end up wanting to build the entire mechanism around one of them.

I began with two identical traces. Had I been asked to make them easier to read I would probably have given them different colors. The entire project appeared when I gave up drawing both of them and started tracing a point that wasn't there.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** G. Writing, explanation, and representation | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: Larkin and Simon, Why a Diagram Is (Sometimes) Worth Ten Thousand Words (1987); Edwin Hutchins, Cognition in the Wild (1995). Develop a concrete diagram and trace the change in question; do not infer discovery from task time alone.

</details>
