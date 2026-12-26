# The Last Millimeter

**Status:** English working draft | **Theme:** I. Craft, mechanisms, and fabrication | **Candidate tags:** computer-science, robotics

Two parts can meet perfectly in a digital model and fail to move together after fabrication. The shaft may be slightly larger than expected or the hole smaller. When the operation depends on the clearance between the parts, small differences from the ideal geometry can change whether the mechanism works.

A drawing can say two things about the shaft. The nominal dimension tells me what to aim for. The tolerance tells me how far the actual piece may depart from it and still be accepted. If the maker sands every joint until it runs freely, the unfinished parts may have a different agreement from the parts that finally go in the box.

For a simple shaft and hole, the smallest possible clearance depends on the largest shaft and smallest hole permitted by their dimensional ranges. A model containing only nominal dimensions cannot establish that clearance. The calculation can guide the design, but the relevant ranges need evidence about the actual material and fabrication process.

Work through a small example in millimeters. The hole has a nominal diameter of 5.2 and the shaft a diameter of 5.0. Allow each diameter to vary by up to 0.1 in either direction. In the least favorable combination each is 5.1. All of the apparent margin has disappeared. And the original 0.2 difference in diameters was only 0.1 on each side of a centered shaft.

If the drawing shows the two nominal circles, a maker looking at an enlarged view can admire a gap no one has promised to deliver. I would put a second pair of circles beside them, drawn from the limits the shop actually agreed to meet.

## Editorial source notes

Reading leads: geometric dimensioning and tolerancing, tolerance stack-up, design for additive manufacturing, and practical linkage fabrication. No universal clearance value is implied; test actual material and process conditions.
