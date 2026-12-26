# A Workshop Without an Expert

One of the more interesting things we could do with an AI assistant in a workshop is help a group of beginners figure out which one of them to ask for help.

Imagine three people at a table. One can read a plan, one can tell when a printed part is warped, one knows how the figure should move. Give each a few minutes alone with a mechanism that binds. Then let them work together.

![Edge on, the curl of the printed piece is taller than the gap it must pass through.](scenes/115-a.svg)

Here is how I would arrange the second part of the exercise. Give them a drawing of the mechanism in the position in which it gets stuck. Ask each person to mark the drawing.

| What they know | What they might mark |
| --- | --- |
| How to read the plan | A gap between two pieces |
| How the parts came out | A bent corner |
| How the figure should move | The highest point of the hand |

There is little reason to expect the person who knows how an arm should move to know whether the plastic came out flat. But if the hand is supposed to go higher, and the bent corner has to go through that gap for the hand to get there, the three marks have given the group a good idea of what to try.

## Which one of us should have noticed?

The easiest way to get the wrong answer would be to ask each of them whether they did their part correctly. The person with the drawing can show me a gap. The person who made the part might be able to show me several other pieces that bent by the same amount and worked. The person who planned the movement can play an animation in which the figure raises its hand without any difficulty.

It takes very little for all three to be right. The gap can be smaller than the bend. The hand might never have had to go that high on any of the other figures.

A person who had made a hundred of these figures might have looked at the assembled object, turned it over and pointed to the corner in a few seconds. I am interested in the work the other three people would have to do in order to ask one another the questions that would get them to the same place.

Give the group a good explanation of how to keep a printed part from bending. I can imagine all three agreeing to spend the rest of the afternoon making another one. I would be especially tempted to do this if I were the one who had made the part. I know what is wrong with it and I have an idea of how to do better.

Before doing so I would ask the person who drew the hand to show us the highest point at which it still looks like the gesture they wanted. If the hand is waving, they might want a bigger movement than the one we have been trying to make. The gap may have to change even if I can produce a completely flat piece. If the hand is scratching an ear, we might be able to move the ear.

There is a reason to look at the movement while all three people are still at the table.

## A use for the drawing

What could a computer do here? Even lining up a photograph of the object with the drawing might be useful. Rotate the drawing until the person holding the part can point to the bend, and let the person who planned the movement see which way the corner will go next. Who changes their mind about which part to remake?

One feature I would like to try is to let someone ask a question by putting a finger on a point in the photograph. What touches this? Where will it be a quarter turn later? If I change the height of the hand, does this point have to move too?

Some of these questions a program can answer if it has an adequate model of the mechanism. In this case it has a drawing of a flat part. I am more interested in whether the program can put the person holding the bent piece in a position to correct the model. It might be enough to ask them to hold the piece against the outline on the screen. The person moving the hand can watch which parts of the outline pass through the gap.

![Hold the real part up to its straight outline. The corner passes the clearance line before the rest of the piece arrives.](scenes/115-b.svg)

A really good assistant may be able to tell all three of them what to do. Why would I want to make this a group activity?

For one thing, if the assistant has a good answer I would give it to them. It would be interesting to see who objects. A suggestion to move the ear might tell the person who drew the plan something they had never considered. An objection from the person who designed the figure might be the first time the group learns that the ears have to line up with a particular place on a background.

There is also a fourth person I care about. They are going to come to the workshop next week with a part that bends in the other direction. It would help if someone in the room could show them what to compare before making another one. The drawing with the three marks on it might be more useful to that person than the instructions for making our particular figure work.

One way to find out would be to leave the two documents on the table with a new object. There is now plenty of room for the corner to go through and the figure still gets stuck. I would watch what the next group turns over first. If they immediately order a flatter piece, I may have helped them remember an answer very well and done a poor job of showing them how it was arrived at. If they go looking for the next place where the moving piece comes close to something else, I would like to know which of the marks made that possibility occur to them.

## What if nobody at the table knows?

I have given my three beginners a very favorable problem. Between them they happen to know the things I need them to know. There is no reason to expect this of the next workshop I walk into. It is possible for a whole group to agree on a plausible explanation, for an assistant to give them an excellent account of that explanation and for everybody to be wrong.

For a paper figure that gets stuck, a cheap way to be wrong is to try a paper copy of the part with the corner missing and see where the hand stops. We can look directly at what happens and decide whether to keep our idea. I am much more comfortable leaving a group to investigate a question like this than one in which the consequences of being wrong are difficult for them to recognize.

There are important limits. Some activities require expert knowledge to recognize hazards, maintain equipment, or check whether a result is reliable. A group should know which responsibilities it cannot yet carry. A useful learning environment needs arrangements for getting help and avoiding activities that its members are unprepared to perform.

This changes the question I would ask before organizing a workshop without an expert in the room. For which parts of this project can the people at the table see for themselves whether an answer was any good? For the others, how do they know when to stop and whom to call?

There is no reason to make the group discover the limits of its knowledge at its own expense. I would want someone who understands the equipment to make those decisions with them in advance.

But I don't think we should have to wait for a computer to acquire all the expertise the workshop lacks before it can help people learn to make something. If each person can answer a different question, it may be enough for them to discover that all three questions concern the same corner.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** N. Learning, teaching, and shared practice | **Candidate tags:** education, participatory-design

Reading leads: makerspaces, communities of practice (Lave and Wenger), cognitive apprenticeship, and informal STEM learning. Focus on benign tasks and explicit safety boundaries. Distinct from 36: examine how a group organizes available knowledge, rather than who pays for apprenticeships.

</details>
