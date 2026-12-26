# The Bug That Passes Every Test

Imagine that I have written an appointment service. I can move an appointment to a different time. I can cancel it. If I try to move one that has already been canceled, the program tells me that it no longer exists. I have a test for each of these behaviors.

Put the words on cards and move them around. Read the old time. Cancel the appointment. Write the new time. If the last operation recreates whatever record it cannot find, a person who has just been told the appointment is canceled may be on the calendar again.

![One edit reads the appointment at nine and writes it back for ten. Cancellation falls between the two operations. The customer sees confirmation before the record reappears.](figures/088.svg)

Now try the two possible orders of the complete actions. Change and then cancel. Cancel and then try to change a missing appointment. If our agreed rules leave no appointment in either case, the three cards show us a history the service had no business offering to anyone.

What I like about this example is how little imagination it takes to produce a very demanding test once the cards are on the table. Hold the editor just after it has read the record. Let the cancellation finish. Resume the editor and look for the appointment. We can do this quite deliberately every time we run the tests.

The harder part for me is deciding whose expectations to put into the test. Suppose cancellation refers to the nine o'clock slot, and moving to ten involves booking a different appointment. Does a request that arrives with the old number cancel both? What did the confirmation say? What did the person making the appointment believe they had canceled?

I would want an agent writing this service to try rearranging those cards before I thought to ask it to. I would be even happier if it showed me the two possible confirmations. “Your nine o'clock slot is free” and “You have no appointment tomorrow” are quite different assertions. I might have used them interchangeably in the interface until I saw a history in which one was true and the other was false.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: property-based testing, concurrent program verification, and requirements engineering. The appointment scenario is hypothetical; use a reproducible concurrency example if developing a technical demonstration. Distinct from 05: focus on a mismatch between specifications and actual obligations.

</details>
