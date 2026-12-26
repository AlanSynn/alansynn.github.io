# A Robot's Environment Includes the Other Robot

Let two robots deliver packages through a doorway just wide enough for one of them. I can imagine giving both robots a rule that says to wait if the other is coming. We might have a very long afternoon without a single collision.

Now suppose we solve that problem. We put a loading point at the door and admit one robot at a time. The combined number of deliveries looks excellent. Now label the deliveries by robot and draw the longest interval each spent waiting while the other was served.

Here are three possible records of the first eight visits. Suppose one visit takes a minute and both robots have work ready throughout.

![Eight occupied minutes give eight loads in all three schedules. Alternating A and B gives a shorter wait than four consecutive visits each. In the last schedule B never gets a turn.](figures/075.svg)

Even if I give you the totals for each robot, you cannot distinguish the first afternoon from the second. For somebody standing beside B with the first package of the day, the difference is three minutes. For the third afternoon all I can say about that person's wait is that it is at least eight minutes. I stopped watching.

One machine could be doing nearly all the work. That may be a perfectly good use of two machines with interchangeable loads. Give the waiting one an order the busy one cannot carry and leave the navigation code alone. A scheduling decision hidden inside a successful traffic demonstration has just acquired a customer.

It interests me how little the robots would have to know about one another to produce the last record. Suppose both can tell whether the loading point is occupied. When it becomes free, A always gets there a little sooner. B waits until it is clear. If I inspected B's decisions separately, I might find a perfectly good reason for every one of them.

I could give the first robot to arrive a turn and reserve the next one for anybody already waiting. That would make me happier about this particular example. Now let B leave the queue to charge and ask A how it knows whether the reservation still holds.

I went looking for the point at which one robot gets in the other's way. In the last example B can keep the loading point idle from the other end of the building.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, computer-science

Reading leads: multi-robot coordination, reciprocal collision avoidance, deadlock, and distributed systems. Develop the doorway example with two specified policies; distinguish safety from progress guarantees.

</details>
