# A Demonstration for Two Futures

A guest asks for tea or coffee. From the next room I hear only the word “or.” I can ask again. I can also put a cup on the counter while I am asking.

Now imagine a robot given two possible demonstrations. For tea the cup finishes on the left. For coffee it finishes on the right. Halfway between the two is the sink. A compromise between the two trajectories may be a particularly poor way to keep both possibilities alive.

What I want from the first movement is a pair of cheap continuations. They need not resemble each other. They need not even begin on the straight line between the two goals.

This is quite an inconvenient request to make of somebody who is willing to show me how to do the task. If you know the guest wants tea, why would you demonstrate a good way to keep the possibility of coffee open? On the way to making the best cup of tea you know how to make, you may never put the cup down at the place I am looking for.

![Take the midpoint between the tea and coffee destinations and the cup goes into the sink.](scenes/159-a.svg)

I could ask you for a thousand demonstrations of each drink. At the end I might have a library of wonderful examples of what I should do the instant I understand you, and very little idea of what to do while you are still talking.

## Some indecision I can put a price on

Suppose either of two places is equally easy to reach. Here is the rest of the work, counted in moves after the guest answers.

| Cup starts here | Tea | Coffee | Longest wait |
| --- | --- | --- | --- |
| Beside the spoons | 4 | 4 | 4 |
| By the kettle | 1 | 8 | 8 |

I put the cup beside the spoons. With the two requests equally likely, I have four moves left on average. By the kettle I would have four and a half. Then I find out that nine guests in ten order tea. Now I am very much inclined to put it by the kettle. My average has fallen to 1.7 moves. The guest who wants coffee has acquired four more moves of waiting, and has had no say in my calculation.

There is a small convenience to thinking about this in moves. Start with ten orders for tea and put the cup by the kettle each time. For every order I replace with coffee, I pay seven extra moves after the guest answers. The spoons cost forty moves for the whole afternoon, whatever people order. Four coffee orders cost me thirty-eight at the kettle. Five cost forty-five. If the only thing I want is the smaller bill at the end of the day, there is a very understandable moment at which to move the cup.

Now tell me that one of the guests has a train to catch. I can afford a considerable amount of indecision while I wait for you to tell me which one.

If I have promised everybody a drink within five moves of answering, the spoons win again. The probabilities and the skills of the robot stayed exactly where they were. What changed was how much of one guest's time I was willing to spend for the convenience of the other nine.

There is even a way to make putting the cup down look foolish. Tell me that one of the guests wants a drink in the cup they brought with them. A first move I had counted as useful in every future now leaves me with a cup to put away. My confidence that I had found a common first step had a lot to do with who was allowed to place an order in the first place.

## When will I hear the answer?

I left a fairly important number out of the table. How long does it take to put the cup by the spoons?

Suppose I can do it while the guest finishes a sentence. If the guest answers a little earlier, am I allowed to change direction halfway there? Perhaps I am carrying a stack of cups with both hands and I really do have to put them down before doing anything else. I might have made the decision I was trying to postpone the moment I picked them up.

There is a nice role for a demonstration here. I would ask a person to make a drink for me and tell them I will decide which kind at some point while they are getting ready. Then I would change when I tell them. I would like to see the first place at which the person turns around and asks me to make up my mind. I suspect I could learn quite a bit about the structure of a kitchen from a collection of pictures of people about to ask that question.

Say the person asks just before opening a cupboard. That would be a good place to look for two piles of different cups. Say they ask while standing still in a perfectly empty part of the room. I may have to look at the clock. We could be approaching the last moment at which the kettle can be started if we want to sit down together.

![Set the cup by the spoons while the guest answers. Both drinks are still possible.](scenes/159-b.svg)

One of the things I find exciting about this problem is how small a change in a machine could give a person more time to decide. A free hand, a place to rest the stack, a cupboard door that stays open. In an evaluation where the instruction is given in full at the start of every episode, I could easily miss the value of every one of those changes.

A robot that seems wonderfully decisive in one household could look needlessly slow in another. Before changing its prediction model I would ask what promise it thinks it made to the least likely guest.

## My guest has also seen the demonstration

I have been imagining the answer coming from the next room as if it were written on a slip of paper before anybody went into the kitchen. Let the guest stand in the doorway.

I put a cup next to the kettle. My guest can see that tea will involve very little trouble. They may also see a cup next to a kettle and infer that I have heard them perfectly well. If they wanted tea, they have a good reason to stop talking. If they wanted coffee, they have a reason to speak up. Even if nobody changes their order, I can change which orders I ever get to hear twice.

The neat little calculation I did for ten guests now depends on who can see over the counter. It would be interesting to give a robot exactly the same information about the first request and let us vary what the guest can see of the preparation. I would be very reluctant to call the time before an answer arrives a period in which communication has stopped.

Even the choice of cup has something to say. If I put out a coffee mug, the guest might decide that coffee will be less trouble. My supposedly neutral first move has answered part of the question for them. In a kitchen shared with a person, keeping two futures open can require paying attention to what the first move seems to announce.

It would be particularly unfortunate to use the resulting orders to train a better predictor of what people like to drink. I know a few ways of achieving very high confidence about tomorrow's breakfast that would make me a terrible host.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** S. Experiments with a second actor | **Candidate tags:** robotics, uncertainty

Toy costs in moves. Expected values are (1+8)/2 and 0.9×1+0.1×8. The signaling effect is a conjecture outside that fixed-probability calculation.

</details>
