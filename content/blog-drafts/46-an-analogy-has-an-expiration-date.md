# An Analogy Has an Expiration Date

Try crossing out the word *memory* in a product description and replacing it with the operations the product actually offers. I can save a statement, retrieve it in a later conversation and delete the saved copy. Now I want to ask whether the earlier statement changed a recommendation that is stored somewhere else.

Say I told an assistant I was considering moving to another city. It prepared a list of apartments, changed the order in which it showed me job openings and put a reminder on my calendar to call a friend there. I change my mind. “Forget that.”

| What I might reasonably want | What the assistant has to find |
| --- | --- |
| Stop bringing it up | Future uses of the statement |
| Put my recommendations back | Changes caused by the statement |
| Keep the call on my calendar | One change I now like for another reason |

I am particularly interested in the phone call. I might be willing to let the assistant reverse every decision it made on the basis of my move, right up until I notice it has canceled the one thing I am looking forward to.

![Put the move aside. The reminder to phone a friend stays on the calendar.](scenes/046-a.svg)

## How much of the past should change?

There is an appealing interpretation of the command which makes a very good problem for a systems researcher. Let me get the recommendations I would have received had I never made the statement. I can imagine a pleasant afternoon figuring out which part of the computation I would have to repeat. Keep a copy of the state from just before I mentioned the move, replay everything I have done since, and leave out the one thing I asked the machine to forget.

The difficulty becomes apparent as soon as I remember how I spent Tuesday. I saw a job in the new city, followed a link to a group working on an interesting problem, and spent an hour reading their papers. I have since asked the assistant quite a few questions about the problem. I would like to keep hearing about that group. What was I going to spend Tuesday doing in the world I have asked the computer to reconstruct?

I can give the machine my actual history, without the statement about moving. It might reasonably conclude from the rest of my activity that I am interested in jobs in that city. I can also ask it to remove the entire afternoon, on the grounds that I wouldn't have read the papers if I hadn't seen the job. That seems like a substantial concession to make for the privilege of staying where I am.

At this point I am willing to give up on discovering what I would have liked had I never considered moving. What I want is a way to distinguish two interests I have acquired in the meantime. I am interested in the research and I have lost interest in the city. I can say this very economically. Giving that sentence an effect on the rest of the system is going to require a fairly specific understanding of what the earlier one did.

![Set the housing listings aside without losing the research paper that first caught your eye.](scenes/046-b.svg)

There is an attractive technical response. Record which actions depended on the statement and give me a way to undo them selectively. I would find this a very useful capability. I would also like to know how much about my plan to move the assistant has to retain in order to explain that list to me next month.

I find the last distinction important in deciding where to stop using an analogy. I had no trouble at all discovering a use for the word *memory*. I would be very happy for a program to spare me the trouble of introducing myself every morning. It is difficult to think of a more economical way to ask for that capability. I doubt I could have persuaded someone of its importance by beginning with a description of what we were going to put in a database.

The trouble started the moment I tried to derive a second operation by making the perfectly sensible observation that a person who can remember something can also be asked to forget it. I have already used several different meanings of that request in the table. I could make an impressive demonstration of each of them with a system that did a very poor job of the other two.

There is also a perfectly sensible design in which the instruction affects only the next few minutes. I begin by asking about an apartment, remember a more urgent question about a paper, and say, “Forget that. What do you think of this result?” I would be very irritated if, on returning to my search for an apartment after dinner, I discovered that a fairly ordinary way of changing the subject had caused the assistant to go through my calendar undoing things.

I suspect we will often be able to predict the intended scope from how the conversation is going. It is at precisely this point that making an interface behave more like a person could become rather expensive. I can continue talking and allow a misunderstanding to reveal itself a few sentences later. I would have considerably more difficulty continuing my search after a misunderstanding had destroyed the only record of the places I meant to see. A system that takes the analogy seriously enough to be easy to talk to may also have a reason to interrupt me at the least natural moment in the conversation and ask exactly which record I mean.

## Why I would keep the analogy

If I call an agent a colleague, I can borrow a familiar way of dividing up the work. I have acquired no corresponding assurance about who will turn up on Monday when the work goes wrong. I need a separate agreement about that.

I might use the comparison with a colleague for another purpose. If I told a friend I was thinking of moving and then decided against it, I could have a perfectly sensible interest in whom they had already told. There is a version of the problem with my assistant in which that is by far the most consequential question. Has it asked somebody in the new city to arrange an interview? If it has, I may have an urgent reason to *preserve* that piece of the history until I have heard back from them.

Here the analogy has just done some very good design work for me. I have a question about communication with somebody outside the system which I missed entirely in my enthusiasm for reconstructing Tuesday. It would be a pity to discard a useful way of thinking about a problem the first time it gave me a bad answer.

I could keep extending the comparison with a person. A considerate friend might know to ask how the call went without bringing up the move. That is a very good idea for how a conversation should go. It gives me remarkably little guidance about what should be in a database.

There is a modest exercise I would give a student designing with an analogy. Take two systems that deserve the same familiar description and find a request that gives you a strong preference for one of them. Then find somebody who could reasonably prefer the other one in response to exactly the same request.

An assistant that retains a very good account of how my plans affected the things I saw can help me quite a bit in straightening out the recommendations. For a person who wants the record of a plan gone from the machine, its ability to produce that beautiful explanation next month could be an excellent reason to choose another product. I am interested in technology that might let each of us have more of what we want. I am fairly sure I am going to have to describe the problem to somebody without the benefit of the word that got me interested in it.

“Forget that” was a lovely instruction until I had to decide how far into the consequences of remembering it should reach. I think the moment I begin to miss the convenience of an analogy is often the moment it has brought me to a real design decision.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** G. Writing, explanation, and representation | **Candidate tags:** philosophy-of-science, education

Reading leads: Dedre Gentner, Structure-Mapping: A Theoretical Framework for Analogy (1983); Lakoff and Johnson, Metaphors We Live By (1980). Develop paired cases where a useful analogy supports a justified inference and an unjustified one.

</details>
