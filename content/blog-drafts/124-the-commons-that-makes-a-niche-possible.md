# The Commons That Makes a Niche Possible

One reason I expect a great many specialized creative tools to become possible is that the person who makes one will have to write very little of the software it uses. I think the difficulty of keeping such a tool around for a long time will have a great deal to do with who writes the rest of it.

Take a file format shared by two drawing programs. In one program I draw a line by specifying two endpoints. In the other I often need to make a line out of two smaller pieces.

![One unbroken line and two lines meeting at the center leave identical marks. Moving an endpoint reveals the difference.](figures/124.svg)

A reasonable improvement to a file reader would be to join adjacent straight segments that lie on the same line. This might make a very complicated drawing smaller. Print the result and put it on top of the original. Every mark is in the right place.

I have just lost a joint.

If you make illustrations and I make little moving figures we could have used the same reader very happily for years before either of us realized that we disagreed about what it means for a drawing to survive a trip between two programs.

There is a technical solution. Preserve the pieces and let the person making the illustration decide whether to join them. But someone has to discover that this matters, persuade the people who maintain the reader to do the extra work and keep an example around to check that the joint survives the next improvement.

Those resources have costs. Someone must maintain them, make decisions about changes, and respond when users have conflicting needs. A provider that initially supports many small communities may later find it profitable to favor the ones that generate the most revenue.

I think one of the most valuable things a very small community could contribute to a very large software project is a rather insignificant drawing of two lines. If its members can get that drawing included in the tests everyone runs before changing the reader, they have acquired a small say in the future of a program they could never have afforded to build.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** O. Careers, institutions, and the economics of expertise | **Candidate tags:** sociology-of-science, computer-science, ethics

Reading leads: Elinor Ostrom on commons governance, open-source infrastructure and public goods, platform governance. Distinct from 119: investigate institutional arrangements that distribute the fixed costs of sustaining diverse activities.

</details>
