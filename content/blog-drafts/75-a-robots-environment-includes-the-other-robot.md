# A Robot's Environment Includes the Other Robot

Let two robots deliver packages through a doorway just wide enough for one of them. I can imagine giving both robots a rule that says to wait if the other is coming. We might have a very long afternoon without a single collision.

![Both couriers stop short of the same doorway. A collision count would look excellent.](scenes/075-a.svg)

Now suppose we solve that problem. We put a loading point at the door and admit one robot at a time. The combined number of deliveries looks excellent. Label the deliveries by robot and draw the longest interval each spent waiting while the other was served.

Here are three possible records of the first eight visits. Suppose one visit takes a minute and both robots have work ready throughout.

![Eight occupied minutes give eight loads in all three schedules. Alternating A and B gives a shorter wait than four consecutive visits each. In the last schedule B never gets a turn.](figures/075.svg)

Even if I give you the totals for each robot, you cannot distinguish the first afternoon from the second. For somebody standing beside B with the first package of the day, the difference is three minutes. For the third afternoon all I can say about that person's wait is that it is at least eight minutes. I stopped watching.

## An experiment that ends a little too soon

Let us give the program recording these deliveries one more job. For each package that goes through the door, write down how long it had to wait for its turn. At the end of the afternoon, report the average waiting time.

I can make the bottom row look wonderful. Let A bring a package to the door just as the previous one clears it. Give B a package at the beginning of the experiment. As long as I keep A going and stop recording before B is served, our most patient customer contributes exactly nothing to the average. The moment I take pity on B and let it through, the number I am trying to improve gets considerably worse.

It is easy to repair this experiment once I have drawn the picture. Give me a list of the packages that were waiting at the beginning, the ones that arrived while we were watching and the ones still sitting there at the end. I can say how long each one has been with us, even if I cannot always tell you how much longer it will be. In particular I can ask about the age of the oldest thing in the room.

In the little world of the drawing we have assumed that both robots always have more work. If I keep giving A priority, how long can B be made to wait? A record of eight minutes gives me an example of a bad afternoon. To establish that there is no limit to the wait, I need to look at the rule by which the next turn is assigned. Can I keep presenting it with the same choice? Will it ever have a reason to give me a different answer?

I like being able to ask that last question of a piece of code. I find it considerably harder to answer once I have to decide what will come through a door in a real building.

One machine could be doing nearly all the work. That may be a perfectly good use of two machines with interchangeable loads. Give the waiting one an order the busy one cannot carry and leave the navigation code alone. A scheduling decision hidden inside a successful traffic demonstration has just acquired a customer.

## A reason to prefer the second row

There is something else I have made easy for the first row. I have allowed the loading point to change hands instantaneously. Suppose it takes a little time to reset the equipment to receive the other kind of package. In our eight minutes of useful work the first schedule calls for seven changes. The second calls for one.

Give each change thirty seconds. The first schedule finishes in eleven and a half minutes. The second finishes in eight and a half. B's first customer gets a package at two and a half minutes in the first schedule and at five and a half in the second. B's fourth customer gets the package three minutes *earlier* in the second schedule.

When I first look at the picture, the four consecutive A's in the second row make a fairly convincing illustration of how much worse things can get for B. I find it helpful to put the name of the person I have in mind under the particular B I mean.

I could make the cost large. There will come a point at which the first package on B is still best served by changing immediately and the last one on B would get through much sooner if we served several packages together. It matters which customer I am making a promise to. It also matters how much I know about the line forming behind that customer.

There is a small piece of software I would be interested in building for the people making this choice. Let them put in a package that has to leave before a particular train. Show which other packages would have to wait to let this one through. Now change the train time by a minute. Is there a package we have repeatedly asked to wait a little longer, each time for an excellent reason?

This is one of the things that makes it difficult to evaluate an individual robot in a shared space. Suppose I improve A so that it finishes the trip around the building a little faster. For a while this looks like a small improvement in the time a person waits for a package. Then A starts arriving at the loading point just before B instead of just after it.

It interests me how little the robots would have to know about one another to produce the last record. Suppose both can tell whether the loading point is occupied. When it becomes free, A always gets there a little sooner. B waits until it is clear. If I inspected B's decisions separately, I might find a perfectly good reason for every one of them.

I could give the first robot to arrive a turn and reserve the next one for anybody already waiting. That would make me happier about this particular example. Now let B leave the queue to charge and ask A how it knows whether the reservation still holds.

## An empty doorway

I could let a reservation expire after a minute. Put a third robot at the door with a large awkward package. It has to line itself up carefully to enter, and on some days the operation takes a little longer than a minute. From the point of view of somebody who cannot see the approach, this may look exactly like B going off to charge.

![From above, the long package has to turn before it fits. The doorway looks empty while the courier lines up.](scenes/075-b.svg)

The obvious way out is to let the waiting robot tell the rest of us that it is still coming. It can tell us how far away it is, whether the way is clear and when it thinks it will arrive. At some point I have to decide how long to believe that message in the absence of another one. There is a substantial piece of a distributed systems course in an apparently empty doorway.

I would be pleased to see a demonstration in which two robots approach a narrow passage, one waits a moment and both go on their way. I would like the next demonstration to begin with one robot already committed to waiting. Let the other put down its package and leave. For a person who can see the whole room there may be absolutely nothing to do. The first robot has to discover that the reason for a sensible decision has gone away.

I went looking for the point at which one robot gets in the other's way. In the last example B can keep the loading point idle from the other end of the building.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, computer-science

Reading leads: multi-robot coordination, reciprocal collision avoidance, deadlock, and distributed systems. Develop the doorway example with two specified policies; distinguish safety from progress guarantees.

</details>
