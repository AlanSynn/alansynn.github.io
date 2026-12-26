# The World Cannot Always Be Reset

Put a strip of paper back in exactly the same place after a robot has folded it. A photograph from above may certify a beautiful reset. The crease can do half the work of the next trial.

![Open the strip after the fold. A crease stays behind even when the sheet is flat again.](scenes/014-a.svg)

That crease makes me uncomfortable about the word *learning*. I could let the controller update after each attempt, plot the success rate, and write a fairly persuasive account of how a robot learns to fold. At least some of what it learned may be stored in the paper.

If I were training the controller in a simulator, I would probably have a fairly economical way of saying what I meant by starting over. Save the initial state, run the experiment, and restore the state. There could be a disagreeable surprise in discovering that a quantity I forgot to save affects the next trial. But I have at least had to tell the computer what quantities there are.

I have made no such commitment to a piece of paper. I can pick it up, iron it flat, measure the position of every point on the surface as accurately as I please, and discover a difference the next time I bend it. There is information in the material which I can read easily by folding the sheet and have a fairly hard time reading by looking at it.

## The two experiments we didn't run

Here is the experiment I would want to see halfway through training. Keep a copy of the initial controller. Give each controller sheets of its own.

| Test | Fresh sheet | Previously folded |
| --- | --- | --- |
| Initial controller | Starting point | Did the crease help? |
| Updated controller | Did learning transfer? | What we saw in training |

Asking the same person to try the earlier controller again has its own little difficulty. I can keep a copy of the program from Monday morning. I have a hard time getting a copy of the person who walked into the room on Monday morning. By Friday they may be an expert on the shortcomings of the Monday program. Reversing the order of the controllers for another group helps me ask about the effect of practice, at the cost of giving up some of what was peculiar to this particular pair.

Read across the first row. We have frozen the software, and a change in performance has become a nice way of measuring the effect of a previous fold. Read down the first column. I am now testing the software on a problem it may not have encountered since the first few minutes of training. There is a real possibility of getting worse at that problem while getting better at the one on the right.

There is an interesting result in the bottom right corner even if neither change does much by itself. A controller may have learned to find and use a crease, something the initial controller couldn't do. For a factory receiving flat sheets I now need to figure out where that first crease will come from. For a person who has difficulty finishing a fold, I may already have something useful.

There is a less convenient interpretation of the bottom right entry. The first few attempts made a crease *in the wrong place*. The updated controller has learned to compensate for the particular mistake of the initial controller. Give it a neatly prepared sheet with a crease in the right place and performance deteriorates. Had I prepared all the sheets myself for the experiment in the table I might never have understood why.

The useful intervention now is to keep the piles of paper from several training runs separate. Let the controller that made each pile try to finish the work in another one. If each does well only on its own pile, I have a fairly specific question about what the controllers have in common. Can I see a difference in the first folds that predicts which controller will have difficulty finishing the job? I can begin to investigate the history of a sheet by watching a machine somebody thought was learning about paper in general.

It is tempting to get rid of this problem by feeding in a fresh sheet on every attempt. There are good reasons to do that for a particular experiment. But I might have a perfectly legitimate interest in a machine that gets partway through a fold, looks at the result, and decides how to finish it. If I give it a fresh sheet every time it makes a mistake, I have designed a poor world in which to learn how to recover.

## The second time we meet

A study involving people introduces another kind of history. Someone who becomes uncomfortable with a robot may choose to avoid a movement the robot makes. The robot's performance during later trials could improve because the person has learned to accommodate it. We would need to understand that change before attributing the entire improvement to the robot.

Imagine we are carrying a long board through a doorway together. The robot frequently turns too early. After a few attempts I learn to start walking a little more slowly as we approach the door. We make it through very nicely. A film of the successful attempt might suggest that we have made a substantial contribution to cooperative manipulation.

![Look down at the doorway. Turning the board early changes where the second carrier has to stand.](scenes/014-b.svg)

I could take an unusually good record of the forces I exerted on the board, then replay those forces with a machine to see how the controller responds. The engineer in me finds this arrangement very attractive. At last I can test two controllers under identical circumstances. But if the second controller turns at exactly the right time, I have devised an impressively complicated method of making somebody walk too slowly for a robot that doesn't need the help.

It is easy to take the analogy too far. I can order a ream of identical paper and make the same crease in each sheet. If I ask a second person to participate, quite a few things have changed besides their familiarity with the robot. And the first person may actually prefer the arrangement the two of them worked out.

For a study of an evolving relationship, replacing a participant after each trial could remove the very history the researchers want to investigate. For a study of a controller's initial behavior, that history may instead obscure the comparison. It is the claim about the task that determines whether a reset is desirable, and which conditions a reset would need to restore.

## Where to put the cost of practice

There is one measure that seems conspicuously absent from the usual arrangement of training followed by testing. How much paper did we go through before we got to the point at which we wanted to begin the test? When I can acquire another sheet for very little money, I might be happy to devote a great many trials to learning a good fold. For the person carrying the board, those first few trips down the hall may be the only ones they had any intention of making.

I would feel quite differently if the same person and robot were going to be moving furniture for the next five years. Even an afternoon spent working out a comfortable way of getting through the door could be an excellent investment. That makes me interested in a very ordinary event in the life of a robot. Tomorrow morning it receives a software update. Which of the things we learned yesterday afternoon will the two of us still know how to do?

If my claim is that the robot has become better at working with me, I have to allow for the possibility that we are both rather proud of how well *I* have learned to work with it. I still want to know how much work I am doing. Particularly if the next thing somebody plans to do is send the robot home with somebody else.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** Embodied intelligence | **Candidate tags:** robotics, ethics, philosophy-of-science

Reading leads: learning under irreversible interventions, longitudinal HRI, safety-constrained exploration, and experimental carryover effects. Use [Coscientist](https://www.nature.com/articles/s41586-023-06792-0) as a contrast with carefully prepared automated experiments, not as evidence of social harm. Distinct from Who Owns the Experiment: this essay asks what a trial changes, rather than who gets access to it.

</details>
