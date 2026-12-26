# A Model Can Be Too Good at Apologizing

“The left one.”

![The actor faces the camera. The red chair is on the actor’s left and the blue chair is on the camera’s left.](figures/167.svg)

An assistant moves the blue chair. I meant the chair on the actor's left. I explain, the assistant apologizes, the red chair moves, and we finish making the scene.

A colleague opens this conversation to study how an assistant understands directions. By the end, there is a wonderfully precise explanation of the convention I intended to use. At the beginning, there were two chairs, an actor facing the camera, and a sentence I was confident would do.

I can feel my own reading of the picture change as soon as I know which chair has to move. The actor becomes the obvious center of the scene. Had I told you that I was adjusting the composition of a photograph for a poster, I suspect you might have had a little more sympathy for the assistant.

![First the blue chair moves. The correction sends the red chair away instead.](scenes/167-a.svg)

## Two perfectly good training examples

Here is a convenient way of making a very unfair test. Take two copies of the first frame. Give the same first instruction in both. In one conversation have me explain that I am looking through the camera. In the other have me explain that I am asking on behalf of the actor. Save the final arrangement of the chairs, throw away the explanations, and put both examples in a file.

Suppose that what we ask of the program is a single choice of chair. If it makes the same choice for the same input, it will get exactly half of this little test right. I can buy it a better camera, give it a great many books on stage direction, and wait for the next generation of language models. I am still going to have a fifty percent problem with the chairs.

This sounds like an exceptionally foolish way to build a dataset. What worries me is that I might have a hard time recognizing it if I had a few thousand different rooms. Perhaps the people taking photographs for posters favor a certain kind of lighting. A program that associates that lighting with the left side of the picture would have a reasonable chance of improving its score. I might even give you an excellent account of how the system had learned something about the context of an instruction.

I would like to try one rehearsal under the lights the photographer brought. It would be particularly interesting if the person who taught the program what left meant five minutes ago was still in the room.

I would like to run a peculiar reading test. Give one reader the first instruction and a picture of the set. Give another reader the entire exchange. Ask each to write down every interpretation they consider reasonable at the instant the first instruction arrived. A difference between their lists would tell us something about the effect of seeing a repair. Neither list by itself tells us which way the actor should have moved.

There is a very human difficulty with this exercise. I have seen the answer. I would be doing the second reader very little good by promising to set it aside and make the official list myself. I can show them why a particular interpretation made sense to me. I have no particularly privileged way of recovering how surprising I would have found it before the conversation.

## What would I like the assistant to have done?

This matters for training. If we turn the final scene into the unique correct answer to the first prompt, we may punish a system for a choice a careful colleague would have considered ordinary. If we always reward a clarification, we can build an exhausting collaborator who asks about left and right even after a week on the same set.

I have left out an important feature of the room in this example. Are the chairs real?

If we are looking at a drawing together, move one. Leave a faint outline where it was. The cost of discovering what I meant may be one click, and seeing the wrong chair move may teach me something useful about how the scene looks to another person. If the assistant is an actual person who has to carry the chair down three flights of stairs, I would be grateful for a question at the top of the first flight.

There is an intermediate case I like a great deal. Have the assistant put a hand on the back of the chair and look at me. It is already most of the way through beginning an action. I still have an excellent opportunity to disagree with it. In a record made up of sentences this may look like a collaboration in which nobody ever asked a clarifying question.

I have a reason to care about this as somebody interested in motion. A robot can use the first part of an action to make its reading of a sentence visible. To do it well it has to leave enough of the action undone that my objection is worth making. A good measure of how much it helped me might be how far I had to let it carry the chair before I could tell which stairs it intended to use.

![Ask the actor to point before moving anything. Their left is on our right.](scenes/167-b.svg)

There is an easy way of making this mistake with my own conversations. I edit the first prompt until the assistant does what I had in mind. I save the successful prompt and the beautiful result. The part I am most likely to throw away is the exchange that taught me how to ask. That is exactly the part I need if I want to understand what it takes for the next person to use the system.

There is one more reason for keeping the beginning of that movement. I could have recognized that I had given a bad instruction and called out just as the hand went toward the chair. In the final conversation I might say that the assistant had made a mistake. A frame of film from the right instant could give me a considerably better account of which of us learned something first.

## The second chair

I would put one more instruction in the test, preferably one given a little later in the afternoon. Have the actor turn around. Move the camera. Ask for the chair on the left again.

If the system remembers that I was unhappy about the blue chair and moves the red one every time, we have achieved a reliable form of politeness. To find out whether it understood the explanation, I need an occasion on which the chair I corrected it for touching is the chair I now want it to move.

There is a limit to this expectation. If the actor leaves, the director goes home and I come back tomorrow with a photographer, I would have a great deal of sympathy for a machine that touched the chair and looked at me again. Learning a convention also means learning a little about who was there when we agreed to it.

Keep the instruction that established the convention. Draw a line across the conversation there. Above the line, I want a machine that can notice the ambiguity and judge what a mistaken edit would cost. Below it, I want one that can remember which way the actor is facing.

I can forgive the chair. Having to explain “left” again after every apology would get to me.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** T. What the evaluator learns | **Candidate tags:** ai, participatory-design

Fictional dialogue and proposed blinded reading comparison. The possible hindsight effect needs testing. Initial ambiguity does not settle whether to clarify or act.

</details>
