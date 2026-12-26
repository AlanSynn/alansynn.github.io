# A Small System Can Be a Better System

Take a laptop with a copy of a lesson to a school where the network is down for the afternoon. A local program can start immediately. The class cannot reach a service that needs a live connection. Now imagine that an error in the lesson needs to be corrected on fifty machines before tomorrow morning.

There is a version of this argument that leads very quickly to a recommendation. Run the application locally, keep a copy of the lesson on each machine and update it from a central service whenever the network is available. I find that a very reasonable design.

On Tuesday morning I walk into the classroom. Which lesson am I about to teach?

| Machine | Last connection | What opens |
| --- | --- | --- |
| Teacher's desk | This morning | Revised lesson |
| Student's desk | Monday afternoon | Original lesson |
| Spare laptop | Last month | An earlier unit |

The network may have been available for most of the night. The machines may have been turned off. We have made it easier to get through Monday afternoon for the teacher and introduced a rather interesting problem at the beginning of the next school day.

We can examine the size of a system through the obligations it creates. How many components have to remain available? Which relationships need to be understood before making a change? Who can repair the system when its original author is no longer present? A smaller implementation may reduce those obligations, although small code alone does not guarantee simple behavior.

For this school I would be tempted to start with something quite small. Put the same short title and revision number at the top of every lesson. Give the teacher a way to bring a copy to a machine that missed the update. If the revision corrected an error in a diagram, it might be enough to put the corrected diagram on the board. If it changed the questions in an exercise, we may need to wait.

I expect an agent to make quick work of adding a service that lists the revision in use on every machine. I would be interested in how it describes the lesson on a laptop it last heard from on Monday.

What I would like to know about the proposed architecture is how much of it the teacher has to understand in order to begin a class. I can make the diagram of my system very small indeed by leaving the teacher out of it.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, ethics

Reading leads: end-to-end arguments in system design, software complexity, operational simplicity, and local-first software. Compare actual lifecycle obligations rather than asserting that small or local systems are always preferable.

</details>
