# What Makes a Research Question Small Enough?

How does AI change the way people make things?

I could probably spend the rest of my Ph.D. trying to make this question small enough to answer. I could also make it very small in an afternoon. Show one group of people four drawings at a time, show another group the same drawings one at a time, and measure how quickly they choose their favorite.

I like the second question. I know how to start working on it. What worries me is how easily I could finish answering it and forget why I had wanted to ask the first one.

To see why I would be tempted to do this experiment, imagine the alternatives. I could visit a group of artists who use AI and spend a year trying to understand what has changed in their work. A year from now I might have learned a lot about their work and have little idea of what to build. I might not even know which of the changes had anything to do with AI.

With the drawings I can change one thing. I can show the same images on the same screen, make the same area available to inspect each one and decide in advance how to tell whether the difference mattered. I could use the answer to make a decision about an interface tomorrow. If generating a drawing takes a few seconds, should I show you each one as it becomes available or wait until I have all four?

![A maker passes over three other birds to point at the curved blue wing on the last sketch.](scenes/097-a.svg)

Somewhere between the first paragraph of my paper and the description of this experiment, however, I have made an assumption about what a person does with a drawing.

## What did I give up to make the question answerable?

Suppose the drawings are of a mechanical bird. The maker likes the body of one bird and the curve of a wing in a drawing they otherwise dislike. Seeing the two together gives them an idea. They want to draw a fifth bird.

| What I ask the maker to do | Where I would stop observing |
| --- | --- |
| Choose a drawing | When they point to the first bird |
| Explain the choice | When they point to the other wing |
| Keep working | When I can see what they do with the wing |

The first experiment can end just before the event that made me interested in creative tools. Worse, if I tell the maker at the beginning that the task is to select one of four birds, I may have given them a good reason to ignore the wing.

The last row of the table seems like an easy correction. I can give the person another thirty minutes after the selection and see what happens. But which interface do I give them for those thirty minutes?

If I close the drawings after they choose, I am studying what they can remember. If I let them go back and look at all four, the person who saw one at a time has a chance to make exactly the comparison I wanted to study. If I leave the original interface open, I am changing both the experience of seeing the possibilities for the first time and the work it takes to borrow something from one of them later.

I could do any of these experiments. I would probably learn something from each of them. I have to decide which difference I care about before I decide how to be fair.

## Following one line

I can still ask a small question. What happens to a part of an alternative after someone rejects the whole thing? I can follow that particular curve into the next drawing. Perhaps the maker tries it, discovers why it will not fit, and goes back to the original. It would be easy to count that as the same choice.

There is a more difficult possibility. The maker looks at the curve and realizes that the birds I generated all look as if they are about to take off. They want a bird that has just landed. They draw a completely different wing.

![The wing from the discarded sheet travels over to the new bird. The pencil can still change its curve.](scenes/097-b.svg)

If I were writing software to find parts of the four drawings in the fifth one, this would be a difficult example. If my interest were in how looking at a set of alternatives helps someone develop an idea, this is a person I would like to talk to.

I can ask them to show me where the new drawing began to change. I can look at the sequence of sketches with them. If they tell me they had been trying to draw a landing bird all morning, I have a different account of what happened. I may still have helped them. I have less reason to believe that the comparison gave them the idea.

One aspect of HCI research that took me some time to appreciate is how much the design of a study can depend on the distinction I am trying to make. A recording that is detailed enough to reproduce every stroke of the pen may omit the one thing I need to know about that morning.

There is a cost to following the curve. I can no longer assume that everybody spent the afternoon solving the same problem. If I am studying how people come to want something different from what they originally wanted, that difference is precisely what I need to be able to see.

## How far can I take the answer?

As a systems researcher, I would be dissatisfied if my conclusion were that someone once used a wing from another drawing. What could another person do with that information?

For the engineer building an interface, it could change what happens to a rejected result. The obvious time to free up space on the screen is the moment the person chooses a drawing. That may also be the moment at which the person first has a reason to go back and look at a particular detail of the others. I can now propose a much smaller experiment. Once a person has started to edit their drawing, what do they go looking for if I let them reopen the alternatives?

I could be wrong about the value of keeping all four around. The person who has decided to draw a bird landing might be relieved to have three fewer pictures of birds taking off on the screen. I would like to find out whether people reopen the drawings, what prompts them to do so and what they do immediately afterward. The outcome might lead to a history that is easy to get to and easy to leave out of sight.

There is still little in this question that requires AI. I could have handed the maker four drawings on paper. I find that useful. If I want to claim something specific about generation, I can now ask what changes when, at the cost of looking for the old wing, the person can ask for another hundred. Will they look for the one they remember? Will they have kept enough of it to ask for it again?

If looking for the curve takes twenty minutes and generating another hundred drawings takes twenty seconds, I know which operation is faster. I still want to know how often the maker spends twenty minutes doing it. That is the person who might help me understand what they were hoping to preserve when they went looking for that particular wing.

I have gone from an enormous question to a decision about what should happen to a rejected drawing. I can explain how the two are related. For me that is a better indication that the question has become small enough than the number of variables I managed to remove.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** M. Research as a practice | **Candidate tags:** academia, philosophy-of-science

Reading leads: question formulation in scientific inquiry, design research, and the distinction between internal and external validity. Develop the example as a hypothetical study with two plausible outcomes, not an invented finding.

</details>
