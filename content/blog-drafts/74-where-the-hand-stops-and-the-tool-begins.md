# Where the Hand Stops and the Tool Begins

Put a short pointer in the robot's hand and ask it to follow a circle with the tip. Double the length of the pointer and replay exactly the same wrist movement. As soon as the direction of the pointer changes during the stroke, the offset between the tips changes too. A single translation cannot repair the whole path.

![At two wrist positions a pointer aims right and then up. Doubling its length adds the same distance along two different directions.](figures/074.svg)

Take the two instants in the drawing. The extra length is five centimeters. At the first instant I can move the wrist five centimeters to the left to bring the tip back to its old position. At the second I need to move it down. If all I had recorded was the path of the wrist, I would have lost the information I need to choose between those two corrections.

Of course, if I can see the tip, why go to all this trouble? Let the robot watch the error in the circle and correct it as it draws. I find that answer quite attractive. It also leaves me curious about the first few millimeters of the next drawing.

Suppose I let the robot practice with the long pointer, change the location of the circle and briefly hide the tip at the beginning of the stroke. Compare where the wrist starts with each pointer at that same new circle. Has it already made the five-centimeter adjustment before the tip comes into view? If it has, I would like to know how much of the adjustment it can make before I let it practice. It might have learned the dimensions of the tool. It might have memorized how to begin a circle. I would want to change the direction of the first stroke before getting too excited about either explanation.

A rigid extension can let the robot reach farther. It can also make a small error in the angle of the hand expensive at the tip. Give the robot a flexible brush and the location of the tip may depend on how hard it is pressing and which way it traveled across the surface. The wrist alone has become a poor place to look for an account of the stroke.

Whether I am working with a pointer or a brush, I would keep the film of the wrist as well as the film of the tip. The more faithfully the robot preserves the drawing on the page, the more different its own movement may have to become.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, computer-science

Reading leads: robot tool-use surveys, end-effector calibration, tool dynamics, and human body-schema research. Use concrete comparisons of familiar and novel tools; do not infer human-like body representations solely from successful manipulation.

</details>
