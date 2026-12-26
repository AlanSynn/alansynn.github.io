# The Bug That Passes Every Test

Imagine that I have written an appointment service. I can move an appointment to a different time. I can cancel it. If I try to move one that has already been canceled, the program tells me that it no longer exists. I have a test for each of these behaviors.

Put the words on cards and move them around. Read the old time. Cancel the appointment. Write the new time. If the last operation recreates whatever record it cannot find, a person who has just been told the appointment is canceled may be on the calendar again.

![One edit reads the appointment at nine and writes it back for ten. Cancellation falls between the two operations. The customer sees confirmation before the record reappears.](figures/088.svg)

Now try the two possible orders of the complete actions. Change and then cancel. Cancel and then try to change a missing appointment. If our agreed rules leave no appointment in either case, the three cards show us a history the service had no business offering to anyone.

## Why I like the short argument

There is a considerable amount I have left out of the drawing. I have said nothing about the language I used to write the service, where the records live or how the two pieces of code happened to run at the same time. One person could have pressed Cancel just as somebody at the desk was making the change. I could have made both requests myself from two windows on my laptop.

![The customer has a canceled booking at nine. Watch what the other editor writes back a moment later.](scenes/088-a.svg)

I can still sit down with somebody who has never written a program, go through the two possible orders in which the desk could have done the work, and ask where in either account the new appointment came from. If we cannot put it in either one, we have a good reason to go and look for a problem in the implementation.

This is one of the things I find attractive about a good specification of concurrent behavior. We can allow an extraordinary amount of activity to take place at the same time inside the program while giving the person outside a much simpler account of what they are entitled to see. In this example I want to be able to explain the answers as though each complete operation took effect at some instant between the time it was requested and the time we reported the result.

I could try to make things easy for myself by requiring the program to perform only one operation at a time. If I mean one operation on this particular appointment, that might be sensible. If I mean keeping everybody in the building waiting while one person decides which afternoon to come in, I have saved myself a considerable amount of reasoning at a fairly peculiar cost to the rest of the world.

What I like about this example is how little imagination it takes to produce a demanding test once the cards are on the table. Hold the editor just after it has read the record. Let the cancellation finish. Resume the editor and look for the appointment. We can do this deliberately every time we run the tests.

## A test I can make pass too easily

Let the editor check at the end whether the appointment still exists. If the answer is no, leave it alone. Run the test. I would be pleased to see it pass.

Now put down a fourth card for the check. Read the old appointment. Check that it still exists. Cancel it. Write the new time.

I have made the region of the program in which something can go wrong small. If I was trying to reproduce the problem by getting two people to press buttons at about the same time, I might have an excellent record of successful trials by now. I have also made no progress at all on the argument involving the two complete operations.

The little example suggests something specific to look for in an implementation. Can I make the write itself conditional on the record I read still being there in the state I expect? If the part of the system responsible for the record can make that decision and perform the update as one indivisible operation, I have taken away the opportunity to put the cancellation in between. If the condition fails I still owe the person editing the appointment an answer. They may have spent quite some time finding a convenient hour for an appointment somebody else has just given up.

There is a small danger even in the phrase *still being there*. Suppose we cancel the appointment and immediately give the nine o'clock slot to somebody else. There is a record at nine again. There may even be the same number on the door and the same length of time set aside for the visit. If I have been using nine o'clock as the name of the appointment, I have just found an interesting test for an editor that checks whether that name is present before it writes.

![Nine o’clock is occupied again. It now belongs to someone else.](scenes/088-b.svg)

I would like a machine looking for mistakes in my program to be good at this sort of thing. Take a test I was proud of, find the distinction it never had to make and give me the smallest change to the story that forces the issue. I could learn something useful even if the current software happened to get the new case right.

## The answer we send back

The harder part for me is deciding whose expectations to put into the test. Suppose cancellation refers to the nine o'clock slot, and moving to ten involves booking a different appointment. Does a request that arrives with the old number cancel both? What did the confirmation say? What did the person making the appointment believe they had canceled?

I suspect I would want the person at the desk in the room at this point. Perhaps there is a waiting list. Perhaps changing the time is a favor the desk can do only if the old appointment is released immediately. If two people in a family have consecutive appointments and I move one of them, somebody may have a good reason to ask whether I meant to move both.

It takes very little time to come up with a rule about each of these cases. It can take quite a while to explain a rule I have just invented to somebody who has to answer the telephone the next morning. That person has some authority over what I should put on the cards.

One of the most informative things I could add to the drawing is a second person reading the calendar. Let them ask whether the slot is free immediately after I receive confirmation of the cancellation. If I am willing to promise that the appointment is gone, I should be willing to say a little about what I expect this other person to see. If the copy of the calendar on their desk can take a minute to catch up, we have another conversation to have about what information they are allowed to act on during that minute.

I find it remarkable how far we can get with three cards. We have a way to exhibit a mistake, a way to test a proposed repair and a reason to reconsider what one sentence in an interface means. The last of these may be the one I would have had the most difficulty recognizing as a problem in my code.

I would want an agent writing this service to try rearranging those cards before I thought to ask it to. I would be even happier if it showed me the two possible confirmations. “Your nine o'clock slot is free” and “You have no appointment tomorrow” are different assertions. I might have used them interchangeably in the interface until I saw a history in which one was true and the other was false.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: property-based testing, concurrent program verification, and requirements engineering. The appointment scenario is hypothetical; use a reproducible concurrency example if developing a technical demonstration. Distinct from 05: focus on a mismatch between specifications and actual obligations.

</details>
