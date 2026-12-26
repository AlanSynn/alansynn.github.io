# The Object That Does Not Have a Category

Point a camera down at a tabletop puzzle. Hide every object name from the program and let the robot choose between a familiar tool and an odd piece of plain card. Only the card can slide under the paper tab the robot needs to raise. In the next round, glue the card to the table.

I would change one thing before running this experiment. Give the robot permission to say that it cannot do the job with what is on the table.

| What is on the table | Fits under the tab | Comes away in the hand |
| --- | --- | --- |
| Familiar, thick tool | No | Yes |
| Loose card | Yes | Yes |
| Same card, glued down | Yes, in shape | No |

To make the problem precise, let the first puzzle be fastened down too. Let the rules say that the robot must lift the tab without bending the puzzle or leaving a mark on it. There is a small space under the tab where a card can go and the fingers cannot.

Otherwise I have devised a rather odd test. In the second round I am going to reward the machine for picking one of two things I know it cannot use. Even worse, if I show it only the photograph from above, I may be testing its ability to guess when I applied the glue.

## What kind of thing is a tool?

I am sympathetic to a person who looks at the table and tells me I have merely changed the categories. I used to ask whether a thing was a card. I am now asking whether it is thin, stiff and free to move. The new questions are at least as amenable to classification as the old one. With enough examples we could build a useful system to answer them.

![A loose card can reach under the tab. A thicker tool would meet the edge.](scenes/073-a.svg)

To see why I would hesitate to stop there, take the loose card and fold it in half. One way of folding it makes a good little wedge. Pinch it near the crease and leave just enough material sticking out to work under the tab. If the paper was too thin to do much work before, I may have a respectable tool in my hand now.

How stiff was the original piece of paper?

There are good ways of answering a question about the paper itself. What I need to know to lift the tab is how far the end of the piece will bend when I try to lift something with it. If I hold it a long way from that end, even a fairly stiff piece of card can look unimpressive. If I bring my fingers close enough to the edge, a piece I gave up on a minute ago might do well. Bring them a little closer and the card is lovely and firm but my fingers are in the way.

I can see an interesting little problem in robotics here. Find a place to grasp the card that leaves enough of it free to get under the tab and little enough of it free to do some work. I would like the robot to show me both limits. If they pass one another, I have a good reason to look for a different piece of paper. Or perhaps I could change the way I hold it.

## What if the glue helps?

My first attempt at an evaluation would make a poor distinction here. An excellent solution might bend the card into the right shape for this particular hand. So might a procedure that folds every card in sight and happens to work on the one I chose. Give the same robot a thicker card. It is just thin enough to get into the gap, and folding it will make it useless.

There is another way to get a short, stiff working edge. We could leave the hand out of it entirely.

There is a version of this problem I would enjoy working on. Put the card close to the tab, fasten it to the table and allow the little paper puzzle to move. Can the robot bring the puzzle to the card? An object we had just eliminated for being immovable might make an excellent fixture. I can think of very few things I would learn about that possibility by giving the card a better name.

Let a short edge of the card project beyond the bit that is stuck down. Push the puzzle toward it, slip the exposed edge under the tab and lower the other end of the puzzle. Somebody watching only the robot's hand will see a movement unlike the one they would have seen with the loose card. Somebody looking closely at the tab might have a hard time distinguishing the two performances.

![Glue the card in place and move the puzzle instead. Watch the same free end lift the tab.](scenes/073-b.svg)

In drawing my table I put the ability to pick up the tool in a column beside its ability to fit under the tab. I might have been a little less confident in the arrangement of the columns had I first drawn a picture of the relative movement of the two edges.

## What I am allowed to move

There is a fairly important sentence missing from my description of the puzzle. Are we allowed to fold the card? Somebody who brought the game to the table might have a strong opinion about this. Ask a robot to improvise in a room full of people's belongings and the ability to recognize an object as a postcard from somebody's grandmother begins to look useful again.

Even knowing the general category would help. I would much rather have the robot ask me whether I meant to sacrifice an envelope than watch it ingeniously use a letter it found inside. The two pieces of paper could be almost indistinguishable on many of the properties we have just gone to the trouble of measuring.

This gives me a different idea for an experiment from the one I started with. Give the robot the same arrangement of pieces on several occasions. On one, allow it to move the puzzle. On another, let it fold the card. On a third, put somebody's writing on the card and tell the robot we would like everything back in the condition in which it arrived. Can it tell me when its favorite plan has ceased to be available? Can it propose a different one without being given another object?

I would keep the moment at which the robot asks for a change to the rules. “May I pick up the puzzle?” is an interesting response to seeing a card stuck to a table. It gives me a little of the reasoning I was hoping to inspect by asking the machine to pick an object.

I find the last question particularly interesting in a system that has access to language. There is a satisfying moment when a model suggests a use for an object that I had not thought of. I would like to see it get equally far with the one object I already thought of, after I have explained why its first idea will not work. It has to change a relationship among things it knows well.

For somebody designing a robot, an unexpected answer to this question can be valuable even if the robot is unable to carry it out. A plan to bring the puzzle to the fixed card could expose a limitation in the gripper, or an assumption in my software that the puzzle has a fixed place on the table. I may have spent a long time wondering how to improve my system's ability to recognize a promising tool while making it impossible to describe the movement that would make it one.

A category is often an economical way to tell somebody what they are likely to be able to do with an object. I would still find it convenient to ask a robot for a card. But when I ask whether the robot has found a tool, I suspect I am also asking whether it has found a way of arranging the rest of the world around it.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, ai

Reading leads: affordance-based tool use, open-vocabulary recognition, shape-based grasping, and functional object representations. Use benign and controlled tool-substitution tasks. Distinct from 68: the focus is discovering functions beyond an object's category.

</details>
