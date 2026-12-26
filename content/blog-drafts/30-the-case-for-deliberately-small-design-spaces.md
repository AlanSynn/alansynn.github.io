# The Case for Deliberately Small Design Spaces

Give me a wheel with six holes and a pin I can move between them. I can try every setting before lunch. If none of them makes the movement I want, I have learned something unusually definite about the afternoon ahead. I need to move a hole, change the rod, or revise the movement.

Give me an apparently unlimited generator and six disappointing answers, and I may reasonably spend the afternoon asking a seventh time. One attraction of a small design space is that I can finish exploring it.

There is a small trap in my example. Here are two wheels with exactly six holes.

![The first six holes sit on a single circle, the other six along a radius. The pin goes in one hole.](figures/030.svg)

If what I care about is how far the pin travels from left to right in a full revolution, the first wheel offers exactly one choice. All six pins would trace the same circle. They differ in when they get there. The second wheel gives me six different diameters and only one starting angle.

![One turn of each shaft. A pin near the hub travels less distance than a pin near the rim.](scenes/030-a.svg)

There is even an experimental choice hiding in the word *starting*. If I am allowed to pick the wheel up and turn it any amount before I begin, I can put any one of the six pins on the left at precisely the position of any other one. Fix a mark on the shaft and give the person turning it a reason to start at that mark. I have changed the usefulness of five holes without changing the wheel.

I have to know something about the movement you are trying to make before I can tell you which is the small design space. Attach a second wheel to the same shaft and ask two characters to take turns bowing. All of a sudden I have a use for the five redundant holes.

## The thirty-six bows

There is another small trap. Give each of my characters the wheel on the left. I can find six places to put the first pin, and for each of those I have six places to put the second one. Now I should have thirty-six little scenes to watch. Is it still reasonable to think I can finish before lunch?

Start the film after the shaft has made a few turns, let me see only the characters, and stop it whenever you like. Turn the shaft at a constant speed and assume each revolution gives me one bow from each character. If I move both pins one hole in the same direction, I can make the same movie by starting the camera a little earlier or later. As long as I care only about how the bows relate to one another, I have six choices again. Pick any hole for the first character. Move the second pin around the wheel.

The moment I give you a prominent event outside the movement of the two characters, I am in trouble. Suppose the curtain goes up at a particular position of the shaft. Which part of the bow do you want the audience to see first? Perhaps you would find it funny for the curtain to go up on two characters bent all the way over, with no evidence of whom they were bowing to. I can give you that choice back by returning to some of the arrangements I had spent the previous paragraph persuading you to throw away.

![Now raise the curtain halfway through the first bow. Who appears to be answering whom?](scenes/030-b.svg)

I find this a design problem for somebody building software. We could give the maker six buttons for the first wheel and six for the second. We could also give them one way to shift the two bows together and another to change how far apart they are. The second representation gives me a place in the interface to express the idea that I have the relationship between the characters exactly right and would like to think about the curtain for a while. I can get to the same thirty-six arrangements. I have quite a different account of what is left to explore.

## A small enough world to share

A common set of constraints can also give a community a shared medium. When several people use a small set of familiar parts, they can recognize an unusual combination in someone else's work and try to understand how it was achieved. Their knowledge of the medium gives a particular kind of variation a meaning it might not have in a collection of unrelated generated objects.

For example, it might take me a little while to discover that a maker who achieves an especially convincing exchange between the two characters is turning the crank more slowly through one part of the cycle. I can make a very accurate record of the two hole numbers and have a disappointing time trying to reproduce the scene. I know enough about the machine now to watch the person's hand.

An authoring tool can of course let me specify the rate at which the shaft turns. A particularly nice alternative for an automaton is to leave that part to the person who comes to see it. I am fond of the idea that I could spend an entire afternoon getting the two bows right and have somebody discover a much funnier way of performing them in the first minute of turning the crank.

This is also a fairly serious objection to my enthusiasm for a small design space. I managed to make the problem small by counting the choices the maker could make about the arrangement of the parts and leaving out an entire activity. If the movement of the hand is what makes the scene worth watching, I could be sitting there studying the two pins for quite a long time before I acquired an interesting understanding of the problem.

## Giving a generator a more interesting job

I would actually like to give the problem of designing a good six-hole wheel to an extremely capable generative system. Show it some motions I care about. Let it propose six locations. Give each of us a pin and a wheel and see what we can make with them. I am interested in whether I can anticipate what will happen if I move the pin one hole over, and whether you can tell how I made something by watching it move.

There is a bad solution to that design problem which I think could do very well in a study. Give the system six motions I want to make and have it find one hole for each. Invite people to reproduce the six motions and measure how quickly they finish. A machine with six buttons to play the six recordings might do even better. If that was the problem I wanted to solve, I would be very happy to build it.

For an authoring tool I would be especially interested in what happens when the seventh person walks in with an idea for a movement we didn't think of. Can they find something close enough to show us what they mean? Can they explain to us what is missing in terms of an arrangement they can see in front of them? I am happy for the answer to the first question to be no if I get a particularly good answer to the second. There is a limit to how many kinds of movement I can fit on a wheel. I would like the decision about which ones to leave out to be available to the person who has to live with it.

A useful distinction is between a restriction chosen for the maker and one the maker has chosen as part of the activity. A novice might appreciate a small set of parts because it lets them understand the medium. An experienced maker might choose the same restriction to explore a new style. Their ability to reconsider the restriction matters when we evaluate the tool.

Imagine, for instance, that the second bow should begin just as the first character has begun to straighten up. A maker moves the pin, shows me a version in which the second character is in a great hurry, and another in which it seems to have forgotten to respond. The two versions make for a fairly precise account of where the seventh hole ought to go.

There might be a considerably better solution than drilling that hole. Let the person loosen one wheel and turn it a little on the shaft. Give them a way of going back to the six arrangements they know. I have no particular attachment to the number six. My attachment is to the rather unusual experience of knowing that I have tried everything, of being able to tell you where the thing I wanted would have been, and of being in a position to change the machine on the strength of that knowledge.

Eventually I will want the seventh hole. I hope it is possible to drill it. But by then I would like to be able to tell you where to put it and why.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Graphics, fabrication, and making | **Candidate tags:** computer-science, participatory-design, philosophy-of-science

Reading leads: creativity support tools, constraint-based design, constructionism, and end-user fabrication. Checked related account: [Gaver, What should we expect from research through design?](https://doi.org/10.1145/2207676.2208538), on particularization and diversification. Use a real bounded authoring tool as the main case when expanding the essay.

</details>
