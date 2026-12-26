# The Work Done by an Undo Button

The undo button changes the way I work even when I never press it. I can try another color or move a shape because I know I have a way back to the earlier result. Reversibility has made an experiment less costly before it has taken place.

This puts me in a slightly awkward position if I want to demonstrate the value of a feature I have built. Imagine I give somebody a drawing program and see them work happily for an hour. They make a number of rather adventurous changes and keep every one. How much credit should I give Undo?

I would study Undo by looking carefully at the actions people take *before* the first time they use it. Give two groups the same drawing and a reliable way to restore it. Show one group the restoration before they begin. Let the other discover it in the ordinary course of work.

Look for the first decision to cut through a finished part of the picture. A difference could reflect the demonstration itself, so ask what each person expected to be able to recover. I am interested in a benefit of Undo that would be invisible in a log of how often the button was pressed.

## The part of the drawing I want to keep

Take a portrait. I move the two eyes a little farther apart. I work on the mouth for half an hour. I decide I liked the eyes better where they were.

![Restore the original eyes and leave the new mouth in place. The corner of the smile is now outside the pupil.](scenes/078-a.svg)

There is a history of every stroke I made and a way to go back as far as I like. In a fairly precise sense, I could never lose my work. I still have a good reason to be nervous about changing the eyes.

If I go back through the history to the moment before I touched them, I will have to give up the mouth. I could copy the mouth to a separate layer before I go, retrieve the earlier face and put it back. I might have to remember whether I changed the scale of the head in the meantime. At some point it becomes easier to take a good look at the earlier picture and try to move the eyes back by hand.

For somebody building creative tools this seems like a promising opportunity. Let a person select the change to the eyes and undo just that change. Keep the rest of the work. If the eyes and the mouth are separate objects and I have done nothing else to either, I have a nice example for a demonstration of selective undo.

Now suppose I moved the corner of the mouth to lie directly below the pupil. My program let me snap the two into alignment. I am looking at the new mouth and I ask for the old eyes back.

What do you think I meant to keep?

I could give you a precise instruction to keep the mouth where I left it. I could be equally precise about wanting to keep my last edit to the mouth, the one that put it under the pupil. They have become different instructions. It would be reasonable for an engineer to answer that I should have told the program whether I meant the alignment to persist when I made it. I would have to admit that I had no idea I was going back for the old eyes when I drew the smile.

![Both versions put the eyes back. Only the face on the right keeps the end of the smile directly below the pupil.](scenes/078-b.svg)

In a case like this I might be happy to see the two pictures. I might even discover that the place I want the corner of the mouth is somewhere between them. A tool I reached for to recover something I had already made has just shown me a version of the portrait I had never seen.

I think I would learn more about the work the artist has done if I asked them to restore something near the beginning of the afternoon *without* disturbing what they liked about the end. Which strokes do they make a copy of before they touch the history? Do they take a picture of the page? Do they draw a little mark beside a line they want to find again? Every one of these precautions tells me something about a relationship a list of commands made difficult to recover.

I would keep a little time in the study for the person who refuses the exercise. There is a considerable distance between my assurance that I have kept every version of a picture and somebody's confidence that they will ever get back to the particular expression on a face they have just spent an hour trying to draw.

## A boundary that moves

There is another difficulty. What exactly has the person understood me to mean by *restore*?

| What I did to a drawing | What I can give back |
| --- | --- |
| Erased a line | The line |
| Sent the revision to a colleague | The earlier file, with a correction |
| Cut the new outline in wood | The drawing, and perhaps some scrap |

For the first operation I can make a convincing demonstration by putting the line back. For the second I would have to know what my colleague had done in the meantime. If they have already cut the wood, the second row has become the third without my touching the program.

There is a nice way of making life a little easier for the software in the second row. Wait a minute before delivering the revision. Keep the file here. If I change my mind in the first minute, throw it away. I would much rather have a computer do this for me than have to write to a colleague and ask them to ignore the drawing.

But consider the person at the other end of the arrangement. They are at the printer, waiting to decide whether to use the last sheet of a particular paper. They tell me there is just enough time to print the new version if I send it now. The minute I have bought for myself has come out of the time they had to decide what to do.

I can imagine some useful arrangements between the two of us. They can see the revision immediately but agree to wait before printing. I can mark a drawing as one I am still thinking about and invite them to look at it. They can tell me the last time at which they need a decision and spend the intervening minutes preparing something else. The important change for me is that my confidence in the recovery of a piece of work now rests partly on what somebody else agreed to do.

## An experiment I might never make

Go back to the two people at the beginning of the study. Give them a drawing that belongs to somebody else. Tell them that they have a reliable copy of the original and can always restore it. Then, while they are working, let the name of the owner appear above the page, with a little indication that the owner is watching.

Has the cost of trying a very bad idea changed?

I would be surprised if I could answer that question just by knowing whether the drawings were restored. I could have a good reason to show a particular person an unfinished idea, and an equally good reason to wait until I have tried it a few times before anybody sees it. Making the work private for ten minutes might give me more freedom to experiment than another ten thousand steps of history.

And I can imagine having a perfectly respectable reason to want a record of the abandoned idea afterward. A bad sketch I am willing to put away in my own drawer could become useful to me in a week. A common history of every bad sketch made by everybody working on the project would be a different invitation to experiment.

I find this particularly interesting when I can ask an agent to take care of several steps at once. Suppose it offers to try an alternative and assures me I can always go back. I would like to see how far the alternative will travel before I have to decide. If the furthest it can go is a drawing on my screen, I may ask for ten of them.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** K. Interaction, delegation, and responsibility | **Candidate tags:** computer-science, participatory-design

Reading leads: undo histories, version control for creative tools, reversible interaction, and compensating transactions. Distinguish the restoration of a file from compensation for an external action. Related to 17, but concerned with recovery after an action.

</details>
