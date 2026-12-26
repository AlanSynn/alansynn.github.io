# The Last Millimeter

If I draw a hole a little larger than a shaft, I can zoom in until I see a comfortable distance between them. What would it take for me to promise somebody who is about to make those two parts that the distance will still be there?

Work through a small example in millimeters. The hole has a nominal diameter of 5.2 and the shaft a diameter of 5.0. Allow each diameter to vary by up to 0.1 in either direction. In the least favorable combination each is 5.1. All of the apparent margin has disappeared. And the original 0.2 difference in diameters was only 0.1 on each side of a centered shaft.

![Both diameters can reach 5.1 mm. The shaft range from 4.9 to 5.1 touches the hole range from 5.1 to 5.3 at a single value.](figures/060.svg)

There is something a little peculiar about the last pair. If two people made the parts independently and each checked their own work before handing it to me, I would have no reason, on the basis of those measurements, to send either part back.

A drawing can say two things about the shaft. The nominal dimension tells me what to aim for. The tolerance tells me how far the actual piece may depart from it and still be accepted. If the maker sands every joint until it runs freely, the unfinished parts may have a different agreement from the parts that finally go in the box.

![Look for the dark rim around the shaft as it enters the bore. A visible gap in the drawing can disappear in the shop.](scenes/060-a.svg)

## A second reason to leave a gap

I can make the two bars in the drawing come apart easily. Leave the shaft alone and ask for a hole of 5.4 instead of 5.2. With the same tolerances the smallest hole I can receive is now 5.3 and the largest shaft is 5.1. I have turned the difference I was admiring on the screen into the least I can expect from the two diameters.

What did I promise the person who gets the other end of the range?

They can receive a 5.5 hole and a 4.9 shaft. In a cross section through two ideal circles, the center of the shaft can now go three tenths of a millimeter to one side of the center of the hole. If I push it all the way to the other side, it has traveled six tenths. There is a fairly substantial amount of movement available to me before I have to take the rest of the mechanism along.

Imagine that I am turning a handle to make a little finger point to a mark on a dial. I approach the mark from one side and then the other. If changing direction also changes which side of a loose joint carries the load, I may find the finger in two places for what I thought was one position of the handle. I would need the geometry of the mechanism and some understanding of the forces to say how far apart those places are. I already have a reason to care about the large hole.

Suppose I want a difference in diameters of at least 0.1 and at most 0.3. The interval of acceptable differences is now two tenths wide. Even if the nominal dimensions put me exactly at the middle of that interval, I have only a tenth to give up in either direction, between the two people doing the work. The original two tolerances together allow the difference to range over four tenths. Moving either bar left or right leaves its length alone. I can spend the afternoon looking for the right nominal dimension without finding one.

I find it satisfying to discover this on a drawing. Half an hour earlier I was trying to persuade somebody to make the hole a different size. What I need to ask about now is their ability to make the same size twice.

## Which parts go together?

Somebody might reasonably object that the chance of getting exactly those two diameters is small. I agree. If the question is how many joints a maker is likely to have to sand on Saturday afternoon, these ranges alone tell me very little. I would like to see a few of the holes and shafts coming out of that shop. Do they tend to come out large together? Does the process that makes one larger also make the other smaller?

Imagine the shop gives me two shafts, 4.9 and 5.1, and two holes, 5.1 and 5.3. Pair the smaller shaft with the smaller hole and I get a difference of 0.2 in both joints. Exchange the two shafts and I get zero in one and 0.4 in the other. In a box of two I have managed to go from every joint meeting my new requirement to neither joint meeting it, using exactly the same pieces.

![Exchange the two shafts. The left pair has no clearance. A push on the right shaft transfers the entire gap to the opposite side.](scenes/060-b.svg)

If I am assembling a single machine, matching parts looks like an attractive solution. If I am sending somebody a bag of spare shafts, I have a problem. Somebody is going to have to measure the hole, keep the pairs together or agree to do a little fitting. An operation that costs me very little with all four pieces on the bench might cost a person who has one of them and a ruler a trip back to the shop.

There is a fairly interesting question here about the advice a computational design tool should give. When I ask it for a mechanism that I can make, how much hand finishing am I offering to do? Can two parts be cut together? Will I ever have to replace one of them independently? The answers to those questions can make a design feasible without changing the drawing of a single piece.

One small change to the order in which I make the pieces could matter too. If I can measure a shaft before asking for a hole, I can choose the center of the second bar with the first measurement in front of me. The width of the first bar no longer represents quite the same uncertainty. Somebody has to keep that shaft close to the hole while the rest of the machine is being made.

## What I would like to see turn

I would be pleased if I could take the slider that runs an animation of the nominal mechanism and move it back and forth near the instant the load reverses. Give me a way to put the largest hole in a particular joint and move the shaft around inside it. Show me the range of positions the tip can reach while I hold the handle still.

I would be careful about calling the whole range a prediction. Gravity might settle the shaft against the same edge every time. A spring might be worth adding for precisely that reason. If I can get the behavior I want by keeping the surfaces in contact on one side, I may have found a much less expensive answer than asking the shop to cut every hole more accurately.

And if the gap is doing useful work, I would like the next person opening the file to know it. A person who sees a little room for movement and sets out to remove it could spend a lot of money making my machine harder to turn.

A guarantee about the difference between two diameters and an estimate of how often a joint will need work are both useful things to put beside the drawing. Even a positive difference leaves questions about alignment and the surfaces that meet. I find it easy to forget how many of these questions I have answered for myself simply by watching the shaft turn freely on my screen.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** I. Craft, mechanisms, and fabrication | **Candidate tags:** computer-science, robotics

Reading leads: geometric dimensioning and tolerancing, tolerance stack-up, design for additive manufacturing, and practical linkage fabrication. No universal clearance value is implied; test actual material and process conditions.

</details>
