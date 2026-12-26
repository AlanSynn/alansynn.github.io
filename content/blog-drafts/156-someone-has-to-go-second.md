# Someone Has to Go Second

Two little carts meet in a narrow aisle between shelves. Each can see the other. Each can reverse into an empty bay. Both run the same program.

Give them mirror-image observations, the same internal state and a shared tick of the clock. If each deterministically decides to wait, both wait. If each decides to yield, both reverse. A beautiful algorithm for teaching courtesy can produce a long dance.

To be precise about my little puzzle, imagine the two ends of the building look the same and the cameras point forward. Each sees an identical cart facing it, with an identical empty bay behind it. There is no serial number to compare and no shared compass telling one cart that it faces north. The two machines have the same description of the world in their own coordinates.

![Both carts reverse to be polite. They meet again.](scenes/156-a.svg)

After one tick the world may have changed considerably. But if I rotate the aisle half a turn and exchange the names of the carts I have the same picture again. As long as the rules of movement preserve this symmetry, the programs get the same new information. Giving them an exceptionally good memory of all the things they have done together seems unlikely to help.

What is missing from this very cooperative arrangement is a reason for two machines in agreement to do different things.

## A job for the painter

There is a cheap way out of this particular puzzle. Paint one end of the aisle blue and give priority to the cart facing it. Suddenly there is a fact both can see and about which the two have different answers.

![Two identical carts face each other. Only the cart on the left faces the striped blue end of the aisle.](figures/156.svg)

Strictly speaking, we also need a way for each cart to see which end it faces, even when the other cart is in the way. Put the stripe above the carts or repeat the direction on the floor. A convention can be public to the person looking down at my drawing and quite invisible to a camera a few inches off the ground.

What interests me is the status of the paint. In an experiment on visual robustness I might randomize the wall colors and reward the controller for ignoring them. In an experiment on coordination I might be teaching the controller to ignore the only public convention in the building.

I can design a test in which I am certain that my robot is paying too much attention to the paint. Put the stripe at the eastern end of the building for every demonstration. One programmer writes “go if you face east.” Another writes “go if you face the stripe.” In this building I can record a year of impeccable behavior with either program. Now I am going to move the stripe to the western end.

Which of the two programs do you expect to fail?

If the building has a permanent eastbound priority and the stripe was a decoration, I hope the first one wins. If the person who paints the stripe is in charge of deciding which way the traffic should flow, I hope the second one wins. I have to go outside my very complete description of the two robots and talk to somebody who runs the building to find out what a successful test would look like.

An even more interesting version has one of each kind of cart. On Monday they agree about which direction has priority. On Tuesday we move the stripe. An east-facing cart following its compass and a west-facing cart following the stripe can now both believe they have priority. Send them back in the other directions and each can be quite sure it ought to wait. I can write two excellent reports on the reliability of the individual machines in the original building and leave out the most important fact about operating them together.

I am talking about the assignment of turns here. There would have to be a separate way to avoid running into something even when everybody *thought* they knew whose turn it was.

## Whose turn can I predict?

Random waiting can also break the symmetry, provided the delays are independently chosen and the carts get to observe what the other one does. It can work in a building with no paint. I would still want the blue wall if a person pushing a box down the aisle needed to know who would go first before either machine moved.

I would have answered the question about randomizing the walls differently before I started thinking about the person with the box. There is a reason to let a person learn how a robot behaves in a particular place. One of the rewards for being a regular visitor is knowing how to get around without having to negotiate every encounter all over again.

If I am carrying something awkward I would like to choose a side of the aisle while I am still several steps away. Knowing that a negotiation between two machines is likely to end quite quickly is of remarkably little use in deciding where to put my foot. A convention I can see from a distance lets me begin to act while both machines are standing still. Part of its value is paid to somebody who took no part in arriving at the agreement.

![From the left cart the striped end is ahead. From the right cart it is behind. One can now yield first.](scenes/156-b.svg)

This is where a little thought experiment about identical programs becomes a problem in interaction design for me. There is a very attractive technical solution in which the machines exchange a number over a private channel. They can agree on an order in less time than it takes me to blink. If I am expected to arrange my work around the result, I would like some of the benefit of that communication. A light on the winning cart might help. A rule I can learn from the building itself can help before the cart has turned the corner.

There are things I would be happy to give up to get that flexibility back. A long succession of eastbound carts could keep the westbound one waiting indefinitely. The person running the building might reasonably prefer to alternate the direction after every few trips. Now a fixed painted wall is a poor account of the agreement. If I want the benefit of a visible convention, I have to find a way of showing somebody that the turn has changed.

What seems like an extra cost for the sake of a person can also make the experiment easier to understand. I could stand at the entrance with a new employee and ask which way they thought a cart would go. The first place our predictions disagree gives us somewhere to look before we send another pair of machines down the aisle.

## An unfortunate result on a new test set

Change the wall color overnight while keeping the geometry fixed. The policy fails. Did it learn a spurious correlation? In this story the building has changed its traffic rules without telling anyone.

I can imagine looking at the failure cases, discovering that little patch of color, and getting a satisfying improvement on the test by making my vision system insensitive to it. In a report I could show the exact pixels that had been responsible for my earlier result. Somewhere there is a person with a paintbrush who has just lost the ability to direct traffic.

A good test of coordination needs a description of the agreements the environment is entitled to keep. The same patch of blue can be an accident of a training set or a perfectly legible sentence addressed to two machines.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** S. Experiments with a second actor | **Candidate tags:** robotics, philosophy-of-science

Symmetry argument assumes indistinguishable local observations, no IDs, synchronous deterministic updates and equivalent actions. Color is an illustrative signal, not a proposed real traffic protocol.

</details>
