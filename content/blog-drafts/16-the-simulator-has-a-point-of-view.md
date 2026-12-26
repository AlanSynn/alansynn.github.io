# The Simulator Has a Point of View

Consider a paper cup. I can model its outside as a rigid cylinder and get a useful estimate of where the fingers will first touch. Close them a little farther and the first dent becomes part of what the camera sees. A model adequate at the beginning of a grasp may leave its area of competence halfway through the very same action.

![Top view at first contact and after a squeeze. The closer fingers dent both sides of a paper cup.](figures/016.svg)

A person working on the vision system and a person working on the controller could spend a considerable amount of time disagreeing about the realism of this cup. They could both be right.

A paper can make an impressive demonstration of a simulator by putting a photograph and a rendering next to one another. I would be interested in watching the person making that demonstration decide when to take the photograph. A few frames on either side of first contact could change my opinion of the work substantially.

![The cup looks rigid until the jaws touch it. Watch the rim as the gap closes.](scenes/016-a.svg)

One way of making a simulation useful is to make a property we suspect a model is relying on thoroughly unreliable. Give objects of the same shape every imaginable color. If the model has to succeed across all the scenes, the color of the object by itself becomes a poor guide to which shape we put there. For a person investigating the color of ripe fruit I have possibly ruined the experiment.

## How much variety can buy

Consider a simulator for a robot that picks up unfamiliar objects. We might vary the shapes, textures, lighting, and friction of the objects. These changes can provide useful experiences for learning a behavior that needs to work under different conditions. A visually unrealistic scene may even be helpful if the variation it provides encourages a policy to rely on properties that remain useful outside the simulator.

[Tobin and colleagues' work on domain randomization](https://arxiv.org/abs/1703.06907) is an example of this idea. Their research investigates the transfer of a visual localization capability from varied simulated scenes to real observations. The purpose of varying the simulated images was connected to the behavior the system needed to perform in the physical world.

Let me push that argument a little further. Randomize the shape too. Include cups that look exactly like the dented cup. Now I can find a very good match for each of the frames in the film, and still have a serious problem.

In the film the cup changes shape *because I squeeze it*. If I squeeze it less, I get a different movie. Am I able to investigate that relationship by letting a robot grasp a collection of rigid objects in various stages of collapse?

The answer depends on what I want the robot to learn. I might get a very good detector for a damaged cup that way. For deciding how much harder to squeeze, I want to know something about the transition between the two pictures. Even the real film of a single grasp is a poor source of information about what I might have done differently.

## A very bad picture of a useful cup

Here is a simulator with which I could explore one part of the relationship. Replace the cup with two parallel lines on the screen. Move one toward the other as I close the fingers. Give me a dial that determines how much force it takes to move them a millimeter closer. At a particular force let the lines collapse toward one another. Leave them there when I open the fingers.

I have given up just about everything I admire in a good rendering. I have acquired the ability to do an experiment. Let me try a controller that stops closing the fingers as soon as it feels some resistance. Try another that keeps going until it can detect a change in the relationship between force and displacement. Is there anything about that relationship that warns the controller of an imminent collapse?

In my little simulator I could make the answer yes or no with a few lines of code. If the resistance increases uniformly up to the instant the lines give way, a controller waiting to see a departure from that trend could be waiting until it has already broken something. Let the cup begin to soften a little earlier and the same controller might do very well. I can vary the accuracy of the sensor and the time it takes the fingers to stop. The space between the first detectable change and the collapse is beginning to look like a very interesting property of a cup.

I have to be careful about whom to congratulate if this works. It is possible to write a simulator in the morning, train a policy in the afternoon, and spend the evening celebrating the discovery of a feature of the material I put there before lunch.

There is a particular measurement of real cups I have a good reason to make now. Start with an account of what my robot can measure, including the effect of its own fingers on the measurement. Can I find a useful interval of warning at all? If I can't, I want to know that before I make an investment in the visual appearance of my two lines. If I can, I can begin asking which properties of the cup change that interval. I may actually need to know a great deal about the shape of the rim.

![Open the jaws again. Is the dent still there when the fingers have let go?](scenes/016-b.svg)

It is worth thinking about how I could fool myself with that measurement. I could measure the motion of the fingertips with a very good camera in the lab, mark the instant the cup starts to give way, and find a beautiful opportunity to predict the collapse. If the hand I plan to put on a robot can't see its own fingers from that angle, I have found a property of a useful experimental instrument. I have yet to give the robot anything to work with.

The response could be as simple as moving a camera. It could be a different kind of fingertip. I might be willing to let the fingertip itself deform appreciably under a load too small to damage the cup. Now the change I am trying to observe in an unfamiliar object can be studied in a material I chose, in a place I can arrange to see. I find it rather satisfying that an experiment about how much realism one needs to buy in a simulation could lead to a proposal for a different robot.

## What a simulation leaves out of a research program

There is a more consequential version of the disagreement between the two researchers I started with. Give a lab a beautiful simulation of rigid objects, with an excellent collection of household scenes and a convenient way to measure whether the robot managed to lift something. Give a second lab my two lines. What will the graduate students in the two labs spend the next year trying to improve?

I suspect the students with the first simulator will have some very good ideas about where to put the fingers on an unfamiliar object. The students with the second one might spend quite a bit of time thinking about when to stop closing them. The first group has little reason to ask how to recognize an impending dent. The second has no way to discover that moving the fingers a centimeter closer to the rolled rim could make the entire problem easier.

I am enthusiastic about the ability of an agent to design experiments, train a controller, and use the results to decide what to investigate next. I expect this to make the initial choice of a world a consequential scientific decision. The agent can be extraordinarily thorough about investigating what happens to every object in the room without once giving me a reason to wonder about a dent.

A researcher can of course change the simulation. So can an agent. I think one of the more interesting ways to use automation here would be to look for two inexpensive models of the same object that agree about everything the robot has done so far and recommend different things to do next. I have a reason to take a real cup out of the cupboard when I find them.

There are no grounds in this argument for a general preference for simple models. A detailed simulation of deformable material could be a major contribution to my two inadequate research programs. I would like the person showing it to me to tell me where to look.

I find this a useful way of describing a contribution to simulation. Tell me one experiment I could run in your world that was meaningless in mine. For the price of getting the dent approximately right, I might gladly give up a great deal of what made the first frame look like a photograph.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Embodied intelligence | **Candidate tags:** robotics, philosophy-of-science, ai

Checked: [Tobin et al., Domain Randomization for Transferring Deep Neural Networks from Simulation to the Real World](https://arxiv.org/abs/1703.06907); [Muratore et al., Robot Learning from Randomized Simulations: A Review](https://arxiv.org/abs/2111.00956) (abstracts). Reading leads: models as scientific instruments and sim-to-real validation. Distinct from The World Cannot Always Be Reset: this concerns what can be represented, not what repeated trials cost.

</details>
