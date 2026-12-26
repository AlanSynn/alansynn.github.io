# What the Sketch Was Trying to Say

One of the things I find attractive about optimization is that it forces me to say what I want. In a system for designing motion, I can ask a maker to draw a path. I can then look for a mechanism that follows it, measure the difference, and have a fairly precise conversation with another engineer about why one result was better.

There is a moment in this process that interests me more now than it did when I thought about the problem primarily as a search for a mechanism. What happens when the maker sees our best answer and goes back to change the question?

## A maker begins with a possibility

Our research on [MotionSmith](https://doi.org/10.1145/3772318.3791545) involved working with three experienced makers of mechanical crafts. The system helps a maker sketch a motion, explore possible mechanisms, refine a candidate, and prepare parts for fabrication.

Consider Lu Lyu's elephant. In Section 5.2.1 we describe her moving from a simple rotation of an arm to a figure lifting a leg while holding a flower. She repositioned joints as she worked out how she wanted the foot to rise. A particular rhythm was part of what made the elephant shy.

![Lu Lyu's elephant in MotionSmith, the linkage on its leg, fabricated parts, and the assembled figure holding a flower.](../../public/images/motionsmith/motionsmith-case-lu.webp)

*Lu Lyu's work in [MotionSmith, Figure 9](../../public/pdfs/motionsmith-chi-2026.pdf). Look at the part of the body holding the flower, then at the part to which the four-bar linkage is attached.*

If I put the first arm movement on one side of a comparison and the final leg movement on the other, even the question of which point to follow has changed. I could insist on tracking the arm throughout. That would make the comparison easier to reproduce and much harder to interpret.

This is a modest observation about one artist's process. I do not know what she would have made with a different tool. What I can see in the account is a problem with an assumption I might otherwise have made in designing the evaluation. I had given the first drawing the authority to judge the last one.

## What does it mean to preserve an intention?

There is a tempting way to describe an ideal creative tool. We might say that it understands the person's intention and realizes it faithfully. The description is attractive, but it can conceal a difficult question. What is the person's intention at the moment they begin using the tool?

A person can have a clear reason to make something without having a clear idea of all its properties. An artist may want a figure to express hesitation. They might discover through trying several movements that a pause before a small movement is more interesting than the larger movement they initially imagined. A change in timing can help them understand what they wanted from the figure.

If the person had originally drawn only the spatial path, there may be little reason to expect the drawing to capture those possibilities. The drawing can be a useful representation even though it does not contain a complete specification of the experience.

There are occasions when I would very much like the software to insist on a particular path. Imagine that a moving figure has to reach through a little opening in the scenery. The maker may be willing to change almost everything about the greeting on the other side. The hand still has to fit through the hole.

![The arm has to clear the slot in the scenery. There is room to try a different greeting once the hand is through.](scenes/057-a.svg)

How would I tell which part of the path to hold fixed? The shape of the stroke gives me surprisingly little help. A person could draw carefully in an area where they are uncertain because they want to see a particular possibility. They might make a casual mark at the opening because it is obvious to them that the hand must pass through it. Asking them to distinguish these two places on the sketch might be far more useful than asking them to draw it more accurately.

## When a mechanism changes the idea

One interesting feature of the mechanism design process is that several physical arrangements can give a similar result. A linkage might produce a particular path. A cam could produce a related movement through a different relationship among its parts. The two arrangements can offer different possibilities for editing and making the object.

MotionSmith presents alternative mechanism families, along with a measure of how closely a candidate follows the sketched path. In the final sessions described in the paper, the artists paid comparatively little attention to the accuracy scores and examined the expressive behavior of the movement. They continued editing the mechanisms after selecting them.

There are circumstances in which presenting a single result is desirable. A person who has already specified the required behavior may be satisfied with a reliable realization. A large collection of alternatives can become tiring to examine. There is a design question about which alternatives are worth making visible and what information helps the person decide among them.

For automata making, the physical arrangement can matter as much as the appearance of the motion. A person may be able to understand and modify one mechanism more easily than another. Seeing how a mechanism works can give the maker a new idea about the movement. The result of the computational search becomes material for the next design decision.

I keep thinking about a facility that a sketchbook provides almost accidentally. I can turn back a page. The earlier drawing is there even if I cannot explain what I was trying to do when I made it.

Suppose I like the height of a gesture in a rejected linkage and the timing in the one I kept. Let me play the old movement beside the new one and point to the small interval I miss. I may have a precise opinion about that interval without having a word for it. The rejected candidate has become a second sketch, drawn for me by a machine.

![Compare how high the hand gets with how long it stays there. A maker might want the height from one and the timing from the other.](scenes/057-b.svg)

## What a change of mind costs

There is a danger in making every change of mind sound like a discovery. If the program never offers a mechanism that can do what I asked, I might gradually learn to ask for something else. In a recording of the session I might look like a wonderfully adventurous maker. Someone who knew what I had hoped to do could give a rather different account of the same afternoon.

Here is a comparison I would be interested in making. When a person changes a sketch after encountering a limitation, save both versions. Later, if we can find a way to make the earlier movement feasible, put the two movements back in the person's hands. What do they want to keep from each? Is there anything they had already stopped asking for that they would like to have back?

The answer could change again. Working on the second idea might have given the maker a reason to love it, even if they got there through considerable frustration. A later choice cannot tell us exactly how they felt earlier. It can still tell us something about the opportunity we restored.

I expect this question to come up increasingly often in generative design. A person can become good at describing what a particular model seems able to make. If I look only at their final request and the result, I may come away impressed with how well the model understands them. I would like to see a little of the history through which they learned to understand the model.

The first sketch deserves some care for this reason too. I want the maker to have the freedom to change their mind, and a way to remember what they were trying to say before they learned what the machine would accept.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** Craft, mechanisms, and fabrication | **Candidate tags:** participatory-design, computer-science

Checked MotionSmith, Section 4 (iterative workflow, candidate mechanism scores) and Section 5.2.1 (evolving elephant design, relative attention to scores and direct editing). [Public paper](https://alansynn.com/motionsmith/static/pdfs/motionsmith-chi-2026.pdf), [project page](https://alansynn.com/projects/motionsmith/). No invented artist quotations, personal observations beyond the published account, or new student-study details. Claims about future general-purpose systems are forecasts. Distinct from 51 (a specific filtering operation) and 19 (formation of a preference in a broader sense).

Editorial status: source-checked at the level stated above; author approval, independent human reading, and publication conversion remain pending.

</details>
