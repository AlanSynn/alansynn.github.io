# The Rest of the Turn

Draw a rising line. In a film, I can cut at the top. On a machine that turns once and repeats, I owe the line a way home.

Suppose I want a little sun to rise ten centimeters above a stage. I turn a crank at a steady speed, once every four seconds. For the first three seconds the sun rises beautifully. What should I do with the last second?

![For a four-second cycle, a sunrise that takes three seconds leaves just one second for the return.](figures/139.svg)

I drew the straight lines to make the arithmetic easy. The sun rises a little over three centimeters a second. It has to come down at ten centimeters a second on average, three times as fast. If I want it to stop gently at the top and bottom, it will have to go faster than that somewhere in between.

I can hide the descent behind a cloud. The audience will never see it. My mechanism has to perform it in full.

Try giving the sunrise half a second more. The return now has to average twenty centimeters a second. I have made a subtle change to the part of the movement I can see and doubled the speed I need from the part I can't.

![It takes the sun three seconds to rise and only one to fall. Watch the last second.](scenes/139-a.svg)

## A rather expensive half second

There is an interesting difference between changing the speed of a whole piece and changing the speed of one part of it. Give the entire performance twice as long. In the first version I can now take six seconds on the way up and two on the way down. If I play the same film at half speed, I see exactly that result. The second edit, taking half a second from the way down and giving it to the way up, has done considerably more to the character of the movement in spite of its modest appearance on the timeline.

Consider the distance I would like to spend getting the sun moving again at the top. Give it a very simple speed profile on the way down. Start at rest, increase the speed at a constant rate for half of the available time, then bring it back to rest at the same rate. The speed goes up and down in a triangle. The area is the distance I have to cover. The highest speed is twice the average.

In the first version, halfway down, the little sun is traveling twenty centimeters a second. I got it there in half a second. In the second version it has to be traveling forty centimeters a second, and I have given myself a quarter of a second to get there. I have multiplied the acceleration by four. The audience might reasonably describe my edit as making the piece a little more leisurely.

There is nothing particularly sacred about the triangle. I chose it because I can tell you what it costs to squeeze exactly the same movement into half the time without knowing very much about the design of my machine. To tell you how hard the handle will be to turn I am going to need to know how I connected it to the sun. This is about the point at which I would be happy to hear an objection from somebody who knows how to build a stage.

This is one reason I am suspicious of a motion sketch that fills the entire width of a design window. A sketch of a single event can quietly appropriate the time needed to make a second event possible. A solver asked to reproduce it will either disappoint the maker somewhere in the visible stroke or give the machine an increasingly unreasonable job in the invisible one.

## How many suns do we own?

The objection I would be particularly pleased to hear is that I have confused the time by which the audience needs to see a sun again with the time by which this particular sun has to be back at the bottom.

Cut a second sun out of the same piece of paper. Give the first sunrise its three seconds. The second sun will come up at the beginning of the next turn. I have five seconds from the end of the first ascent to the beginning of the third, which is the next time I need the original sun. I can take almost the whole of those five seconds to get it back. I will have to arrange for the audience to see only the one I want them to see, and I have acquired an interesting problem of fitting two moving objects into a space I thought would accommodate one.

I could put them on opposite sides of a wheel that takes two turns of the handle to go around once. That gives me a useful picture of the timing. It also gives the sun a curved path, which I may or may not be willing to accept. A solution to one problem has given me a good reason to examine another property of the line. How attached am I to the idea of a perfectly vertical sunrise?

This is one of the things I find particularly attractive about mechanical design. I can begin with what looks like an unreasonable demand on the motion of an object and work my way back to a question about which object it has to be. The audience may be willing to accept a substitution that I would have a hard time defending if I were making a machine for moving a glass of water.

![Behind the scenery a second sun waits on the opposite end of a rotating arm.](scenes/139-b.svg)

## What to put in the design window

One response is to reserve a fixed fraction of each cycle for return. That would be a strange rule to apply to a swing, where the trip back is half the pleasure. Another is to invite the maker to draw the return first. How would I like the sun to disappear? It could roll off to one side and rise again as a moon.

At what point in the drawing did I make my first mistake? The last half second of my sunrise is exactly what I had in mind. I have a reason to keep it. I might even prefer to turn the handle a little more slowly during the rest of the movement and give the whole performance another second.

I am interested in a fairly modest change to a drawing program. Let me say that I need a particular picture at the beginning of every turn. Give me a separate way of saying which parts of the machine have to be in the same physical arrangement when that picture comes back. Do I need this sun, a sun, or simply an empty patch of sky from which something will shortly appear?

There is a very good objection to giving the maker another set of things to specify. I could spend longer telling the system which parts of the object I care about than it would take me to cut out the second sun. I would be willing to postpone the question until the first occasion on which it buys me something. Show me the two returns, in half a second and in four and a half seconds if I have the extra sun and keep the three and a half second ascent. Now I have an extremely specific reason to decide whether anybody in the audience is likely to notice the difference between two pieces of paper.

I think the best moment to show a maker the other side of their curve is while they are still drawing it. As I spend time on the sunrise, let the computer play the evening I have just made necessary. Perhaps there is a better use for that cloud.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** Q. Writing motion | **Candidate tags:** computer-science, robotics

Idealized periodic, single-axis stage. At period T the average ascent is 10/(0.75T) cm/s and the minimum mean absolute return speed is 10/(0.25T) cm/s. No force or feasibility estimate is implied.

</details>
