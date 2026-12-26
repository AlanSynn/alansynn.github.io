# The Most Expensive Millisecond Is Sometimes Yesterday

A robot has to pick up a stack of cards and put it in a box. The top card hides the one underneath. A camera takes a beautiful picture every millisecond.

An hour earlier someone laid the cards out face up before stacking them. One blurry photograph from that hour might settle a question the new camera will never answer while the stack stays closed.

There is a useful inversion here. We often describe the age of a measurement as if freshness were a property of the measurement itself. In this task the old photograph may be excellent evidence about the printing on the cards and terrible evidence about the location of the stack. It says very little about which card is second unless I also know the order of stacking.

I can make this an absurdly easy assignment for a machine. There are only two possible decks. In one, the second card has a black circle. In the other it has a white one. The top card, the backs, the thickness, the edges and everything else my new camera can see are the same. I give you as many pictures as you want after I close the deck.

![Look before the stack closes. Which card is now on the bottom?](scenes/158-a.svg)

If you are doing a little better than chance in a balanced set of these trials, I would be interested in where I put the two piles before I started taking pictures. I might have left one of them closer to the window. I may also have failed to give you the problem I said I did. An impressive improvement in the classifier would be a fairly good reason to go and look at my desk.

## Watching somebody put the cards away

I find it natural to draw the boundary of a perception problem around a robot and the scene in front of it. What could we infer from these images? What other sensor would we need? The moment I draw in the person who put the cards there, a different design becomes obvious. Almost everything I wish the camera could see was plainly visible to somebody very recently.

Suppose I am allowed to add one sensing operation to the process. I could improve the camera. I could ask the robot to fan the cards. I could also ask the person assembling the stack to pass each card under a reader. Each choice prices a different part of the history. The last one only works if a later substitution cannot silently inherit the earlier record.

There is an easy way to be a little too pleased with the reader. Pass the cards under it one at a time and put each on top of the pile. Ask the robot to take the second card from the top. Which entry in the file should it use?

If there are ten cards, I want the ninth entry. Now let the person who is assembling the deck notice a smudge on a card, pass it under the reader a second time and put it back on the pile. What happened to my file? An instrument can give me a perfect account of eleven readings and leave me to work out which ten of them correspond to additions to the stack. If the person took two cards off to get at the smudge, I might have quite a bit more work to do.

What I really wanted to observe was a very particular change to the pile. The moment a card passes under a camera is wonderfully easy to record. The moment somebody decides to keep it there is a little harder to see.

This makes me want a different diagram in a robotics paper. For each property the controller will need, draw the interval during which it is visible and the events after which it could have changed. Then draw the instant at which the robot must act on it. A long line across a gap tells me exactly where to ask about custody, movement or memory.

![A reader sees faces before stacking, sequence during stacking and position at pickup. The dashed spans require the earlier observation to remain valid.](figures/158.svg)

Look at the three rows separately. I could shuffle the deck and leave the first row intact if all I want is the collection of faces. I could pick up the entire deck and carry it into the next room without disturbing the second. Turn the deck over and I may be able to work out its new order from the old one and a single bit of information about what I did. Different changes give me different reasons for taking another measurement.

This is also a reason to keep an old picture around after making a new one. I can have wonderful evidence from the live camera that there is a deck at the left end of the table. If I had two decks to begin with, I need some way of telling whether it is the one I watched somebody put together. A scratch on the box could do more for me than another photograph of the top card.

## The value of a paper band

There are two versions of the dashed line. In one I am willing to assume nobody touched the deck. In the other I put a paper band around it and arrange for the robot to notice a broken band. The band buys me the ability to use an earlier observation. I would have a hard time deciding whether to charge it to packaging or perception.

![A paper band protects the order. The earlier view is useful only if the stack stays intact.](scenes/158-b.svg)

Suppose somebody opens the band to replace the damaged card. They are doing exactly what I would hope a careful person would do. A system that relies on an intact band can make their work difficult. Can they correct the record? Do they have to run the entire stack through the reader again? Will the next person be able to find out that the stack changed without having to read through the history of every card?

I can imagine making a good case for fanning the cards at the end after all. The cost of doing it once is visible on the clock. The cost of maintaining a good account of what happened to the deck is distributed over a considerable number of quite ordinary interruptions in somebody else's day. A robot that can answer its own question a little expensively may be a very considerate machine to put at the end of that line.

This is one of the places where I think our description of progress in robot perception could become quite misleading as machines acquire longer memories. Suppose a robot watches me put a particular cup in a cupboard. A week later it goes straight to the right door. I would like to know how many people live in the house. I would be particularly interested in what happens the first time it sees me carrying a box of cups out of the kitchen. I can give a system a very long record of what it has seen. It still needs to learn which small events can make it worth opening a door again.

In a paper about memory it would be lovely to see the age of a successful observation beside a description of what happened in the interval. Twenty minutes before closing time in a busy workshop and an entire weekend behind a locked door can be different tests of how to spend a camera's time.

The person at the start of the process may reasonably refuse to do extra bookkeeping. In that case, perhaps we fan the cards. At least we can explain why a faster camera did so little for us.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** S. Experiments with a second actor | **Candidate tags:** robotics, computer-science

Constructed occlusion case. Assumes opaque cards and no revealing side marks. The timing diagram is a proposed design aid, with no claim about a measured sensor.

</details>
