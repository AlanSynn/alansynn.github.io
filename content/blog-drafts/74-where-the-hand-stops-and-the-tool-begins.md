# Where the Hand Stops and the Tool Begins

Put a short pointer in the robot's hand and ask it to follow a circle with the tip. Double the length of the pointer and replay exactly the same wrist movement. As soon as the direction of the pointer changes during the stroke, the offset between the tips changes too. A single translation cannot repair the whole path.

![At two wrist positions a pointer aims right and then up. Doubling its length adds the same distance along two different directions.](figures/074.svg)

Take the two instants in the drawing. The extra length is five centimeters. At the first instant I can move the wrist five centimeters to the left to bring the tip back to its old position. At the second I need to move it down. If all I had recorded was the path of the wrist, I would have lost the information I need to choose between those two corrections.

## A circle without a moving wrist

There is a lovely special case in which I would throw almost everything away except the direction of the pointer. Hold the wrist still, put one end of the pointer there and turn the other end in a plane. The tip describes a circle whose radius is the length of the pointer.

![The wrist centers stay fixed. Follow the two tips through a complete turn.](scenes/074-a.svg)

Give me a movie of the *position* of the wrist and there is almost nothing to see. Give me the angle as a function of time and the length of the pointer and I can tell you where the drawing is going at every instant. Double the length, as in the figure, and you have doubled the radius of a drawing made by a hand that stayed in the same place.

Now ask the longer pointer to make the smaller circle while keeping it in the plane. If I keep it pointing away from the center, the wrist has to go around a circle of its own on the opposite side. When the tip is at the top of the drawing the wrist is at the bottom. A robot that was doing a good job of this might look as though it had completely misunderstood which side of the page I asked it to reach for.

I have quietly given myself a freedom I might have difficulty using with a real arm. Can the wrist turn all the way around while making that trip? Can I keep the pointer in the plane without putting the hand through the paper? If the palm has to go around an obstacle, would it be easier to let the tool point in a different direction for part of the stroke? As soon as I allow the direction to change independently, a perfectly specified drawing at the tip leaves a great deal for the rest of the body to decide.

Of course, if I can see the tip, why go to all this trouble? Let the robot watch the error in the circle and correct it as it draws. I find that answer attractive. It also leaves me curious about the first few millimeters of the next drawing.

## How much of the tool did it learn?

Suppose I let the robot practice with the long pointer, change the location of the circle and briefly hide the tip at the beginning of the stroke. Compare where the wrist starts with each pointer at that same new circle. Has it already made the five-centimeter adjustment before the tip comes into view? If it has, I would like to know how much of the adjustment it can make before I let it practice. It might have learned the dimensions of the tool. It might have memorized how to begin a circle. I would want to change the direction of the first stroke before getting too excited about either explanation.

There is an alternative experiment I like because it looks almost identical to the first one in a photograph of the completed drawing. Give the robot the short pointer back and ask it to draw the circle twice as large. The movement of the wrist that was appropriate with the long pointer and the small circle is now almost comically unhelpful. Can the robot use the practice we gave it to make the next task easier?

I would compare this with the performance of a robot that had spent the same amount of time drawing with the short pointer alone. If both are learning how to follow circles more accurately, I want to know which part of the improvement I can reasonably attribute to experience with a change of tool. I might even want to try a pointer of intermediate length. The first movement with that pointer could tell me something about how the robot has organized the two experiences it already has.

A rigid extension can let the robot reach farther. It can also make a small error in the angle of the hand expensive at the tip. Give the robot a flexible brush and the location of the tip may depend on how hard it is pressing and which way it traveled across the surface. The wrist alone has become a poor place to look for an account of the stroke.

Here is a comparison I would particularly like to see. Leave the brush in the same place on the page for a moment, with the handle inclined to the right. Lift the brush and come back to that spot from the other side of the page. Stop with the handle in the same position and at the same angle. The directions in which the bristles were dragged are different. Are the marks in the same place?

![The handles stop at the same angle. Look at the two points where the bristles meet the paper.](scenes/074-b.svg)

At the instant we take the two pictures of the handle we have been careful to give the machine the same problem. Somebody who has seen the few seconds leading up to those pictures might insist we have given it two. I would like to see how far an estimate of the tool based on the last movement can take us, and at what point the robot benefits from looking at the bristles or measuring the contact itself.

Then I would ask the artist a slightly unfair question. Where is the tip of the brush?

There might be one especially long hair that touches the page first. There might be a broad patch in contact with the paper. In the middle of a stroke I could use the center of the patch as a convenient point to follow. An artist drawing the very sharp edge of a letter might have a much stronger opinion about where one side of the patch goes than about what happens at its center.

I find it interesting that the work I am doing with a tool can reach all the way back into the apparently simple engineering decision of which point on it I should calibrate. If I change from writing a narrow line to filling in a large area, an accurate description of the motion of a single hair will be of remarkably little use to me.

## Who made the same movement?

People building systems that learn from demonstrations have a great deal of freedom in deciding what to show a learner. I could record the movement of the person holding the brush, track a little mark on the handle, film the contact or keep just the page. I can see a good reason for wanting each one. I would be uneasy if the only reason we chose a particular point to follow was that it was the easiest point on which to put a marker.

An artist trying to teach somebody to make the last stroke of a letter may want to start with the wrist. Watch how the weight comes off the brush just before it leaves the page. In the finished character there may be almost no ink at the point where the most interesting part of the instruction begins.

Whether I am working with a pointer or a brush, I would keep the film of the wrist as well as the film of the tip. The more faithfully the robot preserves the drawing on the page, the more different its own movement may have to become.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, computer-science

Reading leads: robot tool-use surveys, end-effector calibration, tool dynamics, and human body-schema research. Use concrete comparisons of familiar and novel tools; do not infer human-like body representations solely from successful manipulation.

</details>
