# The Experiment That Only Had to Fail Once

A thousand successful trials and one failure can have very different meanings depending on the claim we made before running them. A paper that promises safety under every allowed condition has taken on a different obligation from a paper that reports how often a robot succeeds on a specified set of tasks.

Consider a hypothetical robot controller with a guarantee that it will keep a specified distance from a wall whenever its sensors and initial state satisfy stated assumptions. A reproducible trial in which those assumptions hold and the robot crosses the boundary would be a serious counterexample. We would need to examine the measurement and the implementation before deciding exactly what failed. But another thousand successful trials would not repair the universal claim.

One way I can imagine having a rather unpleasant conversation at a conference is to show the authors the following record. The dots describe an imaginary test in which all the assumptions hold.

![Five readings. The fourth falls inside the minimum distance to the wall.](figures/005.svg)

A reviewer can point to trial four. An author can point to the other four. I find it useful to try to finish each of their sentences before deciding who is right.

The robot *can* keep the distance. Any of the four successful trials establishes an instance of that. It *always* keeps the distance under the stated conditions. Trial four settles that question too. It *usually* keeps the distance in somebody's home. I may need an entirely different experiment for that question. Who chose these five rooms? Were they rooms at all, or five attempts in the same room?

This last question becomes more interesting if I give an agent the job of finding a failure. It may spend an enormous amount of time on a family of rooms that almost nobody lives in. That effort could be extraordinarily valuable to the person who promised me the robot would work in every one of them. It could also give me a very strange idea of how often the robot will get into trouble in my apartment.

The distinction also explains why one counterexample should sometimes change the language of a paper rather than discredit its entire contribution. A claim that holds under a narrower condition may remain scientifically useful. I would like to know why that condition matters. I have yet to see a controller that fails on the set of trials left after I exclude every failure.

The most generous response to a counterexample may be to make it smaller. Take objects out of the scene one at a time. If the controller still violates its promise in an empty room with a single moving target, the authors have lost an excuse and gained a much cheaper experiment. If the failure disappears when we remove a second object, we have the beginnings of a better theorem. We know where to look for a missing assumption.

I think it takes some generosity on the author's side too. One of the best uses of a thousand successful trials may be to make it possible for somebody else to understand why the one that failed was so surprising.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Evidence after the scoreboard | **Candidate tags:** philosophy-of-science, robotics

Reading leads: falsification and counterexamples, software property-based testing, reachability and formal verification, and long-tail robot evaluation. Use a documented case of a falsified guarantee only after checking the guarantee and its scope; do not invent a real incident.

</details>
