# Someone Has to Go Second

**Status:** English essay draft | **Theme:** S. Experiments with a second actor | **Candidate tags:** robotics, philosophy-of-science

Two little carts meet in a narrow aisle between shelves. Each can see the other. Each can reverse into an empty bay. Both run the same program.

Give them mirror-image observations, the same internal state and a shared tick of the clock. If each deterministically decides to wait, both wait. If each decides to yield, both reverse. A beautiful algorithm for teaching courtesy can produce a rather long dance.

There is a cheap way out of this particular puzzle. Paint one end of the aisle blue and give priority to the cart facing it. Suddenly there is a fact both can see and about which the two have different answers.

What interests me is the status of the paint. In an experiment on visual robustness I might randomize the wall colors and reward the controller for ignoring them. In an experiment on coordination I might be teaching the controller to ignore the only public convention in the building.

Random waiting can also break the symmetry, provided the delays are independently chosen and the carts get to observe what the other one does. It can work in a building with no paint. I would still want the blue wall if a person pushing a box down the aisle needed to know who would go first before either machine moved.

Change the wall color overnight while keeping the geometry fixed. The policy fails. Did it learn a spurious correlation? In this story the building has changed its traffic rules without telling anyone.

A good test of coordination needs a description of the agreements the environment is entitled to keep. The same patch of blue can be an accident of a training set or a perfectly legible sentence addressed to two machines.

## Editorial source and claim notes

Symmetry argument assumes indistinguishable local observations, no IDs, synchronous deterministic updates and equivalent actions. Color is an illustrative signal, not a proposed real traffic protocol.
