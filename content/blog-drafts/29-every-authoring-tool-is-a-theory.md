# Every Authoring Tool Is a Theory

“Here is a change I cannot ask for without losing my place.”

I wish more demonstrations of authoring tools included that sentence.

In a hypothetical motion editor I might have to turn a carefully adjusted linkage back into a path before I can ask for a different rhythm. Can I bring the rhythm back to that particular linkage? If I have to begin the search again, the program has made a commitment about when the maker is done thinking about mechanisms. A diagram of the forward workflow can conceal that commitment almost perfectly.

Every authoring tool contains a theory of the activity it supports. It decides which parts of the work will become objects a person can examine, which relationships they can manipulate, and which distinctions the system will handle on their behalf. I use theory here in this practical sense, as a set of assumptions expressed through the representation and the interface.

## What has become an object of thought?

Consider a simple vector drawing. A person creates a circle and a rectangle and places them next to one another. Because the program represents them as separate objects, the person can move one of them without moving the other. They can change the color of the circle, or make another copy of it.

![Drag the blue disk away from the rectangle. The hidden corner of the rectangle is still there.](scenes/029-a.svg)

Someone working with an image consisting of pixels can produce an image that looks the same. The operations available to them are different. To move the circle independently, they may need to identify the pixels belonging to it and reconstruct the area it previously covered. The distinction between the two shapes is not part of the representation in the same way.

Neither form is generally superior. The vector representation is useful for operations that depend on identifiable shapes. A pixel-based representation supports kinds of painting and image manipulation that do not require the person to describe every part of an image as a separate object.

The important observation is that a representation can change the way a person thinks about what they are making. A drawing can become a collection of shapes, a surface on which marks are made, or a set of relationships that should be maintained when something changes. The person's next question can develop through the properties the tool makes visible.

I am using the word *theory* rather liberally. Here is a way of making myself a little more accountable for it. I should be able to look at my own tool, say something about what I must have believed about the person using it, and find a person for whom I am wrong.

## What MotionSmith assumes about making an automaton

Our work on [MotionSmith](https://doi.org/10.1145/3772318.3791545) provides one example of such a theory. In automata making, someone may need to understand a desired movement, the mechanism that produces it, and the physical arrangement of the parts through which the mechanism will be realized.

[![A maker sketches a step and previews the figure in motion. MotionSmith, 0:30–0:41.](clips/sketch.webp)](clips/sketch.mp4)

*A maker sketches a step and previews the figure in motion. MotionSmith, 0:30–0:41. [MotionSmith film](../../public/videos/motionsmith-demo.mp4).*

A conventional mechanical design environment can give a user detailed control over the parts. That control is valuable. It may require the person to express a movement through a mechanical representation before they have found a mechanism capable of producing it.

MotionSmith offers another point of entry. A maker can sketch and edit the movement of a part of a character, examine generated mechanism candidates, and refine their design through simulation and direct editing. The system supports returning to earlier choices while the maker investigates what can be fabricated.

![The flower is part of the drawing and part of a lever. Swing the lever to see the movement the linkage allows.](scenes/029-b.svg)

The theory of the activity expressed through this workflow is that a person's motion idea and their understanding of a mechanism can develop together. The tool gives both of those things a visible form. A person can investigate the motion through the mechanism, and investigate the mechanism through changes to the motion.

| I can start with | The next question I might ask |
| --- | --- |
| A sketch of a movement | What mechanism could produce this? |
| A simulated mechanism | What if I changed the movement a little? |
| A mechanism in my hand | What sort of character is this? |

The third question is my favorite criticism of the first two. If I have just taken an interesting little mechanism out of a broken toy, I may be quite attached to the particular way it moves. I can build the whole activity around discovering who could plausibly walk that way. It would be a very odd moment for me to be asked to specify a desired walk and search for a mechanism that could realize it.

That does not mean the tool provides a complete account of automata making. Some arrangements of movement are outside the mechanism families and workflow the paper addresses. Other makers may prefer to begin with a physical mechanism and develop a character around it. The assumptions become clearer when we understand the situations in which the tool would be difficult to use.

I think I learn more from this objection than from a request to support one more family of mechanisms. I could spend years adding mechanism families without doing very much for this particular maker.

## The prompt is a representation too

A generative system can let a person ask for an artifact in ordinary language. This can be an extraordinarily useful form of authoring. Someone who has never used a specialized program may be able to describe what they want and receive something they can use.

Language also organizes the activity in a particular way. A person can describe the appearance of a scene, the movement of a character, and the relation among several objects. Some of those descriptions will be easy to express. Others will be easier to communicate through a drawing, a manipulation of the scene, or an example of a movement.

There is also something I can do in language quite economically that could be rather difficult to do in a path editor. “He has just realized that somebody is watching him.” I am perfectly happy to let a model propose what happens to his walk. Now I want to point to the moment at which he realizes it, move that moment forward, and watch the walk again.

A more capable model may be able to infer the relevant conditions and preserve them. I expect substantial progress in that direction. The user may still want to inspect a relationship that the model has inferred, or discover that a different relationship would be more interesting.

An assistant could generate a new representation for a particular activity. For example, it could offer a way to change a repeated movement as a unit because that operation has become important to a maker. The tool's model of the activity could develop through use. That is an interesting direction for research, provided the person can understand and revise the resulting arrangement.

## Evaluating the theory behind the tool

Beaudouin-Lafon, Bødker, and Mackay discuss how theories grounded in human activity can help researchers analyze, criticize, and construct interactive systems in [Generative Theories of Interaction](https://doi.org/10.1145/3468505). The concept is more formal than the sense in which I have called every authoring tool a theory. Their work gives us a useful way to consider how accounts of interaction can inform the creation of new technological possibilities.

There is no reason to expose every possible distinction at once. An extensive technical representation can be difficult for someone to learn. Sometimes the best arrangement gives the person access to a small number of meaningful operations and lets the system handle the rest. What matters is whether those operations fit the activity the person is developing.

We can design tools that make a relationship intelligible to a person who had never considered working with it before. Someone who used to edit a movement joint by joint may discover a useful way to compose actions, or someone accustomed to a rigid scene may discover what happens when its temporal behavior becomes editable.

What I would most enjoy seeing in the evaluation is a question the maker can now ask about their work that they had some difficulty asking before. I would also like to see the reverse. Invite the person who arrived with a mechanism in their hand to explain what they had to put down to use my software.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** Graphics, fabrication, and making | **Candidate tags:** computer-science, philosophy-of-science, participatory-design

Checked MotionSmith Sections 4.1–4.3 and 5.2.1, public paper and project. Checked Beaudouin-Lafon, Bødker and Mackay (TOCHI 2021), abstract/introduction and conclusion indexed from publication; their defined generative theory is not identical to the broad philosophical use of theory in this essay. Drawing and animation examples are conceptual illustrations. Distinguish draft 25 (operations over the life of an artifact), draft 57 (evolving motion intention), and draft 30 (value of deliberate constraint). No general superiority claim for symbolic interfaces over natural language.

Editorial status: source-checked at the level stated above; author approval, independent human reading, and publication conversion remain pending.

</details>
