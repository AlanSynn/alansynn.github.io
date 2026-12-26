# The Commons That Makes a Niche Possible

One reason I expect a great many specialized creative tools to become possible is that the person who makes one will have to write very little of the software it uses. I think the difficulty of keeping such a tool around for a long time will have a great deal to do with who writes the rest of it.

Take a file format shared by two drawing programs. In one program I draw a line by specifying two endpoints. In the other I often need to make a line out of two smaller pieces.

![One unbroken line and two lines meeting at the center leave identical marks. Moving an endpoint reveals the difference.](figures/124.svg)

A reasonable improvement to a file reader would be to join adjacent straight segments that lie on the same line. This might make a complicated drawing smaller. Print the result and put it on top of the original. Every mark is in the right place.

I have just lost a joint.

![One long stroke on the paper fox includes a joint at the base of its tail. Try lifting the tip before saving the file.](scenes/124-a.svg)

If you make illustrations and I make little moving figures we could have used the same reader happily for years before either of us realized that we disagreed about what it means for a drawing to survive a trip between two programs.

## Can we agree on what to save?

The disagreement may seem artificial. If my figure has a joint, why didn't I put a joint in the file? Why should the people who make illustrations have to think about my mechanism when they decide how to store a line?

There is a good case for making this my problem. If a format is intended to describe the marks that will appear on a sheet of paper, I should expect a program that preserves the marks to be considered a correct implementation. I could make a format for moving figures, keep a list of the joints and send you a picture when you ask what my figure looks like.

What I lose is the ability to ask you to work on it.

I might be good at drawing mechanisms and bad at drawing faces. You might have spent years learning to draw in a program you love. There is something valuable about being able to ask you to change the appearance of a character in your own program and give it back to me with the parts I need to move still intact. If I have to reconstruct the joints after every change, we can reach a point quickly at which it makes more sense for one of us to do both jobs badly.

So we have a reason to agree on something. It could be much smaller than a description of a joint. Give me a way to say that these two pieces need to remain separately identifiable when I get the drawing back. You can use it to keep the two eyes of a character separate when you put them in exactly the same place for one frame of an animation. Neither of us needs to know very much about why the other cares.

There is a technical solution. Preserve the pieces and let the person making the illustration decide whether to join them. But someone has to discover that this matters, persuade the people who maintain the reader to do the extra work and keep an example around to check that the joint survives the next improvement.

This still leaves me with an uncomfortable problem. We have several years of drawings in which nobody thought to put that information. The old program preserved the pieces by accident. If the new one joins them by default, the people who made those drawings will discover what their files have been depending on the first time they save one.

![The reopened copies look identical at rest. With the same point held still, only one tail can still bend independently.](scenes/124-b.svg)

I could keep the old program around to open them. I could ask an artist to look through every drawing and identify the pieces. We might be able to write a conversion that preserves every old division, including thousands I don't want. The different answers have a lot to do with how many people made the old drawings, who can afford their time and who has the ability to change the reader.

## Who gets to keep the old version?

I find it easy to be optimistic about small communities of people working on specialized problems when I am looking at the first version of a tool. A few people can decide what they want. They can borrow a drawing library, use a common description of a shape and send the result to a machine that already knows how to cut it. The number of people they needed to persuade to care about moving paper figures may be three.

The people who maintain the library have to decide what to do when these needs conflict. A provider that initially supports many small communities may later find it profitable to favor the ones that generate the most revenue.

There is an interesting difference between a resource we can all use and a resource we can do something about when it changes. I might have been able to use the drawing library for ten years at no cost. I might even have access to the entire source code. On the day a change breaks my drawings, how many people in our small community are able to find the problem and look after a different version of the library?

AI could make a real difference here. I might be able to get help understanding an unfamiliar program and produce a version that preserves my joint. If the library changes again, I might be able to repeat that work. What I would prefer is to have a way of letting the people who maintain the library know which of their decisions I have been depending on. Perhaps ten other communities have been doing the same repair in private.

There is a cost to giving me what I want. If every behavior of the old program has a user somewhere, it could become difficult to make any improvement. I can imagine the person working on a reader for large illustrations having an excellent reason for asking me to change the way I store a joint. I would like them to be able to make that argument before we have both spent a year maintaining our own readers.

## The little program I would contribute

My first contribution would be a drawing with a line down the middle and a program that reads it, changes one endpoint, writes the result and reads it again. I would show the maintainer the two pictures in this essay. Would they be willing to promise that I can make the change on the bottom row? If they aren't, can they give me a way to ask for that behavior explicitly?

I might be disappointed in the answer. I would still like to know which promise I can depend on before I invite a roomful of people to spend the next five years making drawings this way.

One of my hopes for inexpensive software is that many more people will get to make tools for activities that are important to few others. An enormous amount of work can be shared by people who have little interest in one another's activities. The surprising part for me is how specific a contribution to that shared work can be.

I think one of the most valuable things a small community could contribute to a large software project is a drawing of two lines. If its members can get that drawing included in the tests everyone runs before changing the reader, they have acquired a small say in the future of a program they could never have afforded to build.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** O. Careers, institutions, and the economics of expertise | **Candidate tags:** sociology-of-science, computer-science, ethics

Reading leads: Elinor Ostrom on commons governance, open-source infrastructure and public goods, platform governance. Distinct from 119: investigate institutional arrangements that distribute the fixed costs of sustaining diverse activities.

</details>
