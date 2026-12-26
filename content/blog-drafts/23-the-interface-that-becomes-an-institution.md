# The Interface That Becomes an Institution

I order a piece of equipment for my lab. On Tuesday a box arrives. In the meantime my assistant has done something sufficiently impressive that I have no idea what the purchasing procedure is.

This seems to me a very reasonable ambition for an interface.

Consider an assistant that helps someone purchase equipment for a laboratory. The assistant finds a suitable item, identifies a source of funding, and prepares the information needed for approval. A useful agent can remove a great deal of routine work from the process. There are also rules about who is allowed to spend the money, which funds can be used, and what should happen when a request falls outside the usual procedure.

I find the form for a routine purchase an unusually good example of something I would like never to see again and would be sorry to lose. Filling in the same address for the twentieth time seems like an appalling use of the opportunity to work with a computer. But somewhere between my name and the address there might have been a little box asking why I wanted to buy this particular item. Somebody else was going to have to read what I wrote in that box.

![The instrument arrives. The box on the form where I could have explained my choice stays empty.](scenes/023-a.svg)

## The requests that never reached the office

Try making a purchase one unit over a spending limit. Ask for the reason it failed. Then ask what would happen if the request were split in two. There is a world of difference between a tool that can explain an exception, one that can file for it, and one that quietly restructures the purchase to avoid it.

| What the budget office sees | What it can learn |
| --- | --- |
| One exception requested | The limit affected this project |
| One exception approved | A reason to depart from the rule |
| Two ordinary purchases | Perhaps nothing at all |

I am interested in the third row even if both purchases are permitted. The agent might legitimately substitute two less expensive components I can assemble myself. It gets me what I need and saves everybody the trouble of discussing an exception.

What if it does this for every lab at the university?

The purchasing office has evidence that the spending limit is appropriate. Very few people ask to exceed it. Somewhere else in the university quite a few graduate students are putting things together. Perhaps the equipment is cheap enough that this is an excellent arrangement. I would at least like to count the afternoons.

The interesting thing about the record in the third row is that I can give everybody involved quite a bit more information and the problem can persist. Let the office examine every item it bought. Let the students inspect the whole purchasing procedure. Nobody has much incentive to keep an account of the thing we were going to buy until we discovered how much easier it would be to buy something else.

There is a familiar problem in systems research that makes me suspicious of this arrangement. If I want to understand how well a program that serves requests is working, where should I stand to count the requests? Behind a cache I see only the ones it failed to satisfy. From that position I might reasonably conclude that nobody has any interest in the most popular item in the system. It is always in the cache.

Move the instrument in front of the cache and I can count what people asked for. I am inclined to say something very similar about the purchasing agent. Put the instrument at the point where somebody tells it what they wanted in the first place.

## When there is no request to count

There is a limit to the comparison which I think is consequential for an intelligent interface. If my assistant has been helping me all the way through the design of an experiment, I might never have thought of asking for the more expensive instrument. Early in the project it gave me a list of possible approaches. Perhaps it knows a great deal about how purchases are handled in my university. It knows which approaches are going to create difficulties for me, and it sensibly presents the three I can get started on this afternoon.

![Cover the costly instrument before the researcher starts planning. Would it still appear on a purchase request?](scenes/023-b.svg)

Counting every request at the input to the purchasing system now gives us a beautiful record of an entirely different decision. The interesting selection took place while I was thinking about the science. This could be a great service to me. I have a student leaving in a month who would like to see the experiment work before they go. I might have made exactly the same choice myself.

But consider how differently I would understand the decision if I knew that a colleague across campus was looking for the same instrument. Perhaps we can justify buying one between us, or ask the university to maintain one that several groups can use. Neither of us is particularly likely to make that proposal if the only record connecting our projects is that I keep ordering a certain kind of motor and my colleague keeps ordering springs.

I think this is one way an interface can acquire some of the influence of an institution. I could have a very hard time pointing to a rule it made or a request it denied. I could have a much easier time showing that people who might once have had a reason to go to the same office and ask for a change no longer encounter the same problem in a form they can recognize.

## A reasonably inconvenient question

It would be tiring to expose every internal decision during a routine activity. Part of the value of delegation is that a person can proceed without having to understand the entire procedure. But a system should make consequential decisions intelligible when their legitimacy or accuracy needs to be examined.

I could easily ruin the assistant by asking it to explain every decision of this kind to me. Giving the administration a record of everything a researcher considered and decided against would be an unattractive solution. I can think of a great many reasons I might be unwilling to tell somebody responsible for funding my work about an idea I entertained briefly and abandoned.

I would give the person doing the purchasing a way to report an alternative they actually wanted. Offer to keep it with the order. Make it possible to say what made the alternative unattractive and to notice, with the agreement of the people involved, that several labs have asked about it. I would begin with purchases where the assistant can name a particular rule that made the difference, and accept that there are a great many earlier decisions I am going to miss.

There is a reason for making this a little inconvenient for the purchaser. I want to give someone the opportunity to tell me that the apparently preferable item was an idea the assistant came up with, for which they would never have been willing to pay. A list of hypothetically superior instruments at a university could get very long indeed.

For requests people want the office to see, I would keep the original request alongside the order, subject to the same restrictions on access. There is an interesting use for that information the next time somebody wants to revise the rule. We could examine the effect of changing the limit without pretending to know every experiment somebody might have attempted under a different purchasing arrangement.

Let the assistant do the purchasing again under the proposed limit. Show us which boxes would arrive on Tuesday. Invite the people who have been spending Wednesday assembling them.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** HCI, institutions, and value | **Candidate tags:** computer-science, participatory-design, sociology-of-science

Reading leads: organizational routines, CSCW studies of articulation work, situated action, and accountable agent systems. Checked conceptual source: [Suchman, Human-Machine Reconfigurations](https://www.si.edu/object/siris_sil_1053515) (catalogue). Investigate an actual documented workflow before making claims about institutional changes.

</details>
