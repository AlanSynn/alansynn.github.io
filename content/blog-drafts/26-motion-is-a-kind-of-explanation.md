# Motion Is a Kind of Explanation

Draw two dots moving across a screen. The first reaches the second and stops. The second begins moving. Now leave a full second between the two events. Try the same delay with a third dot that flickers just before the second one moves.

![In three animations A stops. B leaves immediately, a second later, or a second later just after C flashes.](figures/026.svg)

I can make a respectable guess about which dot a viewer will blame for the departure. The dots have given me no evidence at all about the program underneath. I could have scheduled all three movements independently yesterday. This gap between the cause of the animation and the cause a viewer sees in it is one of the things that makes motion such a powerful way to explain an idea.

I like the fact that I can use this little animation to make two almost contradictory contributions. As an animator I am interested in how convincingly I can suggest an interaction between objects that have no idea of each other's existence. As somebody trying to explain a mechanism I should probably be concerned that I can do this so easily.

For the back of the machine I have a different ambition for the animation. A faithful recording could make the two explanations almost impossible to distinguish. The movement of the catch is small. The person whose body I very carefully placed in front of it to make the scene attractive is now very much in the way. I would happily take the body off and slow part of the movement down.

Now think about what we mean by slowing it down. Play the whole film at half speed and I give you twice as much time to see the instant at which the hand touches the door. Pause on that frame and I can give you as much time as you need. The pause introduces an interval of just the kind I was playing with in the second row of the diagram. I may have to show you a clock to tell you whether the person inside the box is thinking about opening the door or I am giving you a chance to think about it.

Take a small automaton with a person knocking on a door and somebody opening it from the other side. I can imagine spending a very pleasant afternoon trying to get one relationship right. How long should the person inside wait before opening the door? I might want the person knocking to begin to raise their hand a second time, then think better of it when the door starts to move.

![A second knock is on its way when the door starts to open.](scenes/026-a.svg)

If you ask me how the door opens, I can give you an explanation involving the person inside. I can also turn the box around.

Inside the box I could have two cams on the same shaft. Think of a cam as a disk whose distance from the center to the edge varies as I go around it. As I turn the shaft, a piece resting on that edge goes up and down. I can use one such piece to move the arm and a second to operate the door. Adjust the orientation of one disk on the shaft and I can change the time between knocking and opening. Take away the first figure and its mechanism altogether and the door opens to nobody.

There is another machine I could build. Let the hand actually release a catch holding the door closed. It might take quite a bit of work to get the effect I want, particularly if I want to suggest that somebody on the other side is reluctant to open the door. But I can now do something in the second machine I couldn't do in the first. Stop the hand just short of the door. There is a satisfying explanation for why the door stays shut.

![Stop the hand a finger’s width short of the catch. This door stays shut.](scenes/026-b.svg)

From the front I might prefer the first machine. It lets me arrange a wonderful sequence of events with a degree of control over the timing I would have trouble obtaining with the catch. The second machine has a claim on my attention the moment somebody is allowed to reach into the scene and stop the hand. What I want to be true about the relationship between the movements depends on what I am inviting you to do with them.

## Explaining how the box works

This is useful when we design a visualization of a physical process. A perfectly accurate animation can be difficult to interpret if an important displacement is too small or occurs too quickly to notice. Slowing down the relevant part of the movement, or deliberately exaggerating it, can help someone see the mechanism. The resulting explanation should remain clear about which aspects of the motion have been changed for presentation.

I could make a very clear animation of the second mechanism by drawing the catch ten times as large. I could also give you a false impression of how hard it is to get the hand to release it. A small error in the position of a large hand with respect to a tiny catch might be the entire reason my machine works on the screen and fails on the table.

Here is a fairly innocent way of getting into trouble. I slow down the second dot as it departs so you can see the beginning of its motion. I leave the first dot alone. I have retained the position of every point along both paths, and possibly changed your mind about what made the second one move.

There is an interesting decision here for the person who writes a paper about a mechanism. I can show how a change in the motion of the hand changes the motion of the door. Or I can show how changing one part of the mechanism lets me edit the two motions independently. If I produce a single beautiful animation in which a hand makes contact and the door opens, I have done an excellent job of making it difficult to tell which contribution I made.

This affects my opinion of what constitutes a good demonstration in graphics. I am fond of the moment in a video when somebody does a fairly ugly thing to the object they have spent several minutes making beautiful. They move a joint well out of place, take a part off, or make a character move long before anybody has given it a reason to do so. I can see which other parts of the result have to change. I can begin to make my own predictions about the system that produced it.

## How much did you understand?

There is a danger of being pleased with my clever demonstration without having given the viewer much help at all. I could show you the two cams turning and have you marvel at the amount of activity in the box, still sure that the door opens because somebody knocked.

I would give somebody the job of changing the little scene. Can you make the person outside wait a little longer? Point to the part of the machine you would change. Would it help to make the person's arm shorter? I might learn a great deal about what my explanation accomplished by listening to a proposed modification I had never thought of making.

The two machines let me separate two successes I care about. I can ask a child watching from the front what the person at the door expects to happen next. I can ask a maker looking into the box what they expect to happen if I move a piece of wood. I would be delighted if they disagree about the fate of the person outside.

I would like to ask two questions about an animation of a mechanism. Which part do you think is driving the other one? If I take the first part out, what do you expect the second to do? Then let me remove it, either from a working mechanism or from a simulation that actually computes the interaction.

In my little program I can tell you the answer already. The second dot will leave on time. I find it wonderful that a few frames can do so much work in explaining a relationship that doesn't exist. I would take considerable care with those frames when the relationship does.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Graphics, fabrication, and making | **Candidate tags:** computer-science, robotics, philosophy-of-science

Reading leads: Albert Michotte's work on perceived causality, point-light biological motion studies, animation principles, and robot motion legibility. A checked related source is the [GENEA Challenge 2022](https://doi.org/10.1145/3656374), for the distinction between motion appearance and contextual appropriateness. Use a controlled example of changing timing before making a broad perceptual claim. This is about communicating relationships through motion, not ranking naturalness.

</details>
