# Contact Is an Observation

Looking at a drawer can tell me where its handle is. A cautious pull can reveal whether it moves freely or offers resistance. The movement changes the information available to me. For a robot, deciding which action to take can be part of the process of finding out what is happening.

What interests me is what the robot learns when the drawer stays exactly where it was.

I can imagine recording the image before the pull and the image after it, comparing the two and assigning a reward of zero. That seems quite reasonable to me if I have asked how far the drawer opened. I am less sure what I would want to do with that experience if I were teaching the robot how furniture works.

The evidence obtained through a pull depends on the force applied and the other observations available. An object that does not move might be locked, obstructed, or simply more resistant than expected. A safe exploratory action can help narrow those explanations. Interpreting its result remains a separate part of perception.

![Two identical fronts can belong to separate drawers sliding out or to one hinged panel turning to the side. The top views show the different paths.](figures/067.svg)

Look closely at the neighboring drawer. The two fronts might actually be painted on a single door. Tracing the seam between them with a camera could tell us something that a much more accurate measurement of the force at the handle would have left quite uncertain.

It would be easy to make the opposite mistake and reward a robot for discovering as much as it can about the furniture. Someone who has given me permission to open a drawer may have very good reasons for wanting me to leave the others alone. Even the first pull involves a judgment about how much I am entitled to disturb in order to find out what is there.

Before paying for a better force reading I would ask the robot to name two pieces of furniture still consistent with the reading it has. Does its next observation separate them? I think this would be a very entertaining way to examine a robot's understanding of a room.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, computer-science

Reading leads: active perception (Ruzena Bajcsy), tactile exploration, and interactive object identification. Develop a safe drawer example with an explicit uncertainty and a bounded information-gathering action; no experimental success rate is claimed.

</details>
