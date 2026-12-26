# Where the Method Ends

I have a simple request for anyone writing a paper about turning a drawing into a moving object. Show me the first drawing you made.

I would also like to see the first drawing your program accepted.

![One curve at the shoulder divides the drawing into two movable pieces.](figures/102.svg)

I can draw that curve in a second. It may take me an hour to decide where it goes.

An arm extends from a shoulder. If the arm is a separate piece of paper, try rotating it upwards. What appears in the space the arm used to occupy? I may have to draw some of the body that was hidden behind it. I may have to make the arm a little longer so that a hole does not appear at the joint. Even the drawing on the right still leaves me work to do.

Now suppose the program can take any number of pieces, determine where to put the joints and find a mechanism that produces the movement I want. I have a reason to hope I can use this research immediately. If I am working on the problem of turning a single illustration into those pieces, I might be particularly happy to read this paper. I have just found someone whose program could use the results of mine.

![The paper arm rises. The unpainted patch under the shoulder becomes part of the picture.](scenes/102-a.svg)

## Two programs that should work together

As a person writing the first program I might go home thinking the rest is straightforward. My program produces two pieces. The next one accepts two pieces. We can connect the programs to make something neither of us could do alone.

Here is an unpleasant surprise we could have on the first afternoon. My program assigns each point in the illustration to exactly one piece. Yours looks for an area shared by the two pieces in which to put a fastener. My program has guaranteed that there is no such place.

We might find out immediately. We might also spend weeks getting encouraging results because someone has been preparing the examples for us by hand. A person who has made a few paper figures might find it so obvious that the two pieces have to overlap that they have trouble understanding why I would send them a drawing like the one on the right.

An example of the input that was actually used would have saved me a lot of work. A description of the relationship that has to hold between the pieces would let me write a different program.

I am used to thinking about this problem when working on systems. If I send you a list of positions, you need to know which coordinate system I used. We may agree on how to store a time and disagree about which event happened at that time. The problem with the shoulder is more interesting to me because the missing information concerns a decision someone had to make about an object that doesn't exist yet.

How far is the arm going to move?

If it only has to go up a few degrees, a small amount of overlap may be enough to hide the opening. If it has to go all the way around, I might want to make the shoulder circular. I can no longer finish preparing the input to the program until I know something about the motion I was planning to design with it.

## What happens if we let the artist see the problem?

As an HCI researcher I see another possibility. Perhaps the artist sees the hole appear, moves the curve a little, and immediately sees what happens when the arm moves again. We could count the number of times the artist intervenes and conclude that the program still needs help.

![A revised shoulder overlaps the torso. Test the repair by raising the new arm alongside the first cutout.](scenes/102-b.svg)

But think about what we enabled the artist to do. A person who has never built a moving figure can now decide where to draw a line by moving an arm that does not yet exist. I think I could write a paper about that interaction alone.

Consider the difference between two ways I could try to improve the program. In one, I try to predict the part of the arm that was hidden in the original drawing. In the other, I show the artist the largest opening that will appear over the course of the movement and let them draw into it. I can use the resulting drawing to complete the piece.

I might be able to finish the first version without ever showing anyone a moving arm. I would have to decide which drawing to use as the answer when evaluating the prediction. For the second version I need to find out whether a person can look at an opening in one position and understand what to draw so that it stays closed in the others.

What would happen if they simply made the movement smaller?

As the person who spent a year developing a way of reproducing an input motion, I have a pretty straightforward answer. The error went up. As the person who asked the artist to make a character wave, I have another question. Do they like the smaller wave? They might have been trying to get the attention of a friend across a crowded room. They might be waving goodbye to someone who is standing right next to them. I need to know how much of the original movement they cared about keeping.

This is one reason I hesitate to count the number of manual corrections without looking at what changed. The artist may have spent ten minutes trying to get the system to do something they asked for in the first place. They may also have been trying ten different ways of saying goodbye. I have different feelings about taking those ten minutes away from them.

## Where should I start the demonstration?

There is a temptation when showing a system to start at the first operation that makes it look interesting. If I have worked very hard on a particular algorithm, I want you to see the moment the mechanism appears and the figure comes to life.

If you are trying to decide whether to keep reading, I understand that choice. The first time you watch, I think that is a good place to start. You have a reason to care about the curve now. The second time I would like to go back to a point before anyone drew it. I want to see who knew that the arm was going to move, when they decided how far and what they had to do to make your program aware of that decision.

I would also like to follow the result out of the program. If the artist puts the figure together and discovers that the fastener shows through the paper, which of the decisions we just watched will they have to make again?

In the best case, they will open the saved file and move a mark. In the worst case, they will discover that the program saved a drawing of the parts and forgot which line the artist had put there to begin with. I would have different expectations of the work involved in making a second figure after watching those two demonstrations.

I can learn a lot about a method from seeing it used on a drawing that satisfies all of its assumptions. I can learn something else from watching a person try to make the first change that violates one of them. That may be where I need to begin my own research.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** M. Research as a practice | **Candidate tags:** computer-science, academia

Reading leads: end-to-end system evaluation, human-in-the-loop workflows, and contribution attribution. Compare with the published MotionSmith workflow at each stage; avoid claiming unreported manual effort. Distinct from 04: focus on the scope of a single method.

</details>
