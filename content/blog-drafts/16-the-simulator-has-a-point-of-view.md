# The Simulator Has a Point of View

Consider a paper cup. I can model its outside as a rigid cylinder and get a useful estimate of where the fingers will first touch. Close them a little farther and the first dent becomes part of what the camera sees. A model adequate at the beginning of a grasp may leave its area of competence halfway through the very same action.

![Top view at first contact and after a squeeze. The closer fingers dent both sides of a paper cup.](figures/016.svg)

A person working on the vision system and a person working on the controller could spend a considerable amount of time disagreeing about the realism of this cup. They could both be right.

Consider a simulator for a robot that picks up unfamiliar objects. We might vary the shapes, textures, lighting, and friction of the objects. These changes can provide useful experiences for learning a behavior that needs to work under different conditions. A visually unrealistic scene may even be helpful if the variation it provides encourages a policy to rely on properties that remain useful outside the simulator.

Tobin and colleagues' work on domain randomization is an example of this idea. Their research investigates the transfer of a visual localization capability from varied simulated scenes to real observations. The purpose of varying the simulated images was connected to the behavior the system needed to perform in the physical world.

Let me push that argument a little further. Randomize the shape too. Include cups that look exactly like the dented cup. Now I can find a very good match for each of the frames in the film, and still have a rather serious problem.

In the film the cup changes shape *because I squeeze it*. If I squeeze it less, I get a different movie. Am I able to investigate that relationship by letting a robot grasp a collection of rigid objects in various stages of collapse?

The answer depends on what I want the robot to learn. I might get a very good detector for a damaged cup that way. For deciding how much harder to squeeze, I want to know something about the transition between the two pictures. Even the real film of a single grasp is a rather poor source of information about what I might have done differently.

I find this a useful way of describing a contribution to simulation. Tell me one experiment I could run in your world that was meaningless in mine. For the price of getting the dent approximately right, I might gladly give up a great deal of what made the first frame look like a photograph.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Embodied intelligence | **Candidate tags:** robotics, philosophy-of-science, ai

Checked: [Tobin et al., Domain Randomization for Transferring Deep Neural Networks from Simulation to the Real World](https://arxiv.org/abs/1703.06907); [Muratore et al., Robot Learning from Randomized Simulations: A Review](https://arxiv.org/abs/2111.00956) (abstracts). Reading leads: models as scientific instruments and sim-to-real validation. Distinct from The World Cannot Always Be Reset: this concerns what can be represented, not what repeated trials cost.

</details>
