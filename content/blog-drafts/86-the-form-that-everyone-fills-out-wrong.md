# The Form That Everyone Fills Out Wrong

How do I enter “Call me before you send this” on a calendar?

In the little shop I have in mind, a dash in the delivery-date field has always done the job. A programmer replaces the free-text box with a calendar. In the first week every order has a valid date. In the second a customer receives a cabinet while their doorway is still being rebuilt.

![The cabinet is ready. The doorway is still braced shut.](scenes/086-a.svg)

I would be sympathetic to the programmer. If somebody orders a truck for Friday, I would like Friday to have a meaning that survives a change of staff. A new person in the shop is in a rather difficult position if the only way to find out about the telephone call is to miss one.

Follow the dash to the person who used to make the call. A checkbox would let the buyer request one. It would take a further decision to say who has to place it and whether the truck waits for an answer. A tiny mark on a form had been doing the work of an agreement between departments.

## How a date becomes quite certain

Suppose I work at the desk where the order is taken. The customer has measured the old doorway for me, shown me a drawing of the new one and been specific about what they need the cabinet to hold. We have a color, a price and a nice drawing to send down to the shop. The one thing I cannot tell you is when the door will arrive.

The program needs a date before it will let me save the order.

I can do a number of things at this point. Put it on a piece of paper and enter it later. Tell the customer to come back after the work on the house is finished. Choose the first Friday on which the shop could conceivably have the cabinet ready and put a little note about calling in the space for the address.

I am interested in what happens to that Friday. At the end of the day somebody looks down the column and decides which cabinets need to be finished first. A few days later somebody else looks at the list and works out how many trips the truck has to make. On Thursday the driver gets a list of addresses in the order in which the deliveries should be made. Every person who took Friday seriously has done something to make it increasingly difficult for this cabinet to leave on any other day.

By Thursday afternoon the one person I might have difficulty persuading that Friday was always a guess is the person who chose it. They have spent most of the week helping make it possible.

I think this is an interesting difficulty for anybody studying a workplace by looking at its records. Suppose the truck arrives, the cabinet goes back to the shop and the customer has to wait a week for another delivery. I can trace the date all the way back to the moment the order was entered. The log might even tell me the name of the person who chose it. It will take a little more work to find out who decided a cabinet without a delivery date could have no existence in our shop.

## The trouble with one more checkbox

Try writing down what the two departments knew how to say to each other.

| Delivery date | Call first | Can the cabinet leave? |
| --- | --- | --- |
| Friday | No | On Friday |
| Friday | Yes, no answer | Wait |
| Friday | Yes, confirmed | On Friday |
| Unknown | Yes, confirmed | Ask for a date |

The last row bothers me. What did the customer confirm? Were they agreeing to accept delivery on Friday or telling us that the doorway is ready? If I move Friday's delivery to Monday, does the confirmation still hold?

Give me five minutes with the form and I can come up with another half dozen sensible questions to put on it. Has the work on the doorway been completed? Has the customer measured the new opening? Which days will there be somebody at home? What would they like us to do if we cannot reach them in the morning?

There is something peculiar about asking all of this on the afternoon the order comes in. I have taken a conversation between two people who expected to know something by Thursday and made it the responsibility of a third person to find it out on Monday.

We could let the answer be *unknown*. This is an enormous improvement if it lets the order go down to the shop. On Thursday it will be of some interest to the driver which of the unknowns somebody still expects to settle, which ones the customer has decided are unimportant, and which ones have been sitting there because everybody assumed it was somebody else's turn to call.

A dash is wonderfully economical in a shop in which the same person looks down the list at four every afternoon and calls every number with a mark beside it. I could put a precise description of the mark in our documentation and still lose the arrangement the day that person moves to another job.

## What I would put on Thursday's screen

I would like to try giving the people who load the truck two lists. Here are the cabinets somebody hopes to deliver tomorrow. Here are the ones we can put on the truck. Choose something from the first list that has yet to make it onto the second. Whose answer are we waiting for?

I am particularly interested in where the two lists disagree in the other direction. Is there a cabinet we have permission to deliver for which nobody has arranged a trip? If I have a customer who will happily take the furniture whenever we happen to be in the neighborhood, I may have an excellent use for a little space on the truck on Friday. My new form may have given me an opportunity to do useful work that was difficult to see even when the dash worked perfectly.

![A cabinet that can travel today would fit in the space left on the truck.](scenes/086-b.svg)

I would be reluctant to implement the two lists before watching somebody load a real truck. A driver might have an excellent reason to put the cabinet on in the morning while the shop waits to hear from the customer, if the alternative is an extra trip across town. Now I need a way to distinguish putting the cabinet on the truck from leaving it at the house. We have found another occasion on which two things we were happy to call *delivery* can happen separately.

It would be easy to become discouraged at this point. Every time we make a distinction explicit we find an occasion on which somebody needs another one. I find it helpful to ask where a person has to commit something they will have difficulty getting back. An afternoon of work on a piece of wood, the space on a truck and a customer's day at home each have a slightly different last moment at which we can afford to be unsure about Friday.

It is possible that the two people who have been doing this for years would settle the matter in a few seconds on the phone. I would like to hear that conversation before I write the rule. In particular I would like to know who is allowed to say that the truck should wait, and what happens to the driver while they decide.

There is a practical test of a replacement for the old form that I like. Give the shop a customer who knows exactly what they want and cannot possibly know one of the things we are asking. Let the person at the desk take the order. A few days later give them the missing information and see whether it can still reach the person who needs it, in time to change what happens.

I would give the driver a turn too. The truck is halfway down the street when the customer points out a flight of stairs nobody mentioned. What would the person taking the order have liked to know, and what would the driver like them to ask next time? I suspect the simplest route to a better question on Monday runs back from a fairly inconvenient afternoon on Friday.

The calendar may still be an excellent change. What I hope we can avoid is a first week in which every record is correct because the only person who knew that a delivery was uncertain has lost the means to tell us.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** K. Interaction, delegation, and responsibility | **Candidate tags:** computer-science, participatory-design, sociology-of-science

Reading leads: situated action (Lucy Suchman), organizational routines, CSCW studies of workarounds. Use an actual documented form/workflow if publishing; the example here is hypothetical. Distinct from 23: focus on locally useful deviations from formal processes.

</details>
