# Where the Hand Stops and the Tool Begins

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, computer-science

When someone uses a screwdriver, the intended action occurs at the tip of the tool. Movement of the wrist is useful because it produces a corresponding movement there. A robot that acquires a new tool may therefore need a different account of how its own movement affects the world.

A rigid extension can let the robot reach farther. It can also make a small error in the angle of the hand expensive at the tip. Give the robot a flexible brush and the location of the tip may depend on how hard it is pressing and which way it traveled across the surface. The wrist alone has become a poor place to look for an account of the stroke.

A sufficiently capable model could learn those relations through experience. Other systems might estimate tool geometry and dynamics explicitly. The practical question is how well the resulting behavior travels to unfamiliar tools, and whether the robot can recognize when its previous understanding no longer applies.

Put a short pointer in the robot's hand and ask it to follow a circle with the tip. Double the length of the pointer and replay exactly the same wrist movement. As soon as the direction of the pointer changes during the stroke, the offset between the tips changes too. A single translation cannot repair the whole path.

Now ask for the original circle with the longer pointer. I would keep the film of the wrist as well as the film of the tip. The more faithfully the robot preserves the drawing on the page, the more different its own movement may have to become.

## Editorial source notes

Reading leads: robot tool-use surveys, end-effector calibration, tool dynamics, and human body-schema research. Use concrete comparisons of familiar and novel tools; do not infer human-like body representations solely from successful manipulation.
