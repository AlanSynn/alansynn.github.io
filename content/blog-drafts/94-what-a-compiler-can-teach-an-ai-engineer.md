# What a Compiler Can Teach an AI Engineer

Suppose the request is to move every red block except the one holding the bridge up. A plan listing the blocks to move may look satisfyingly explicit. I want a place in the plan for the word *except*. Otherwise, when a second camera reveals a red block that the first one missed, the system has to recover a constraint it once had in plain English.

![Take the two loose red blocks away. A third red block still supports the bridge.](scenes/094-a.svg)

I find a small example from compilers helpful here. Imagine a program that computes the price of a ticket in two ways. In one branch it applies a discount. In the other it uses the full price. After the branches meet, the program prints the price.

I can give each of the two prices its own name and put an instruction at the join that selects the value from the branch we took. In a compiler this is the idea behind a *phi* instruction in static single assignment form. A later pass can look in one place to find both possible sources of the number that gets printed. Even if today's passengers all paid full fare, the other possibility is still there.

## The question a later pass gets to ask

Suppose a colleague is trying to establish that we will never print a negative price. If the price from the first branch is always at least zero and the price from the second one is too, there is something pleasant about arriving at the instruction that chooses between them. My colleague can establish what they need about the printed price without having to decide which kinds of people qualify for a discount.

In a slightly different program, the full price is always positive but the discount can be larger than the price of the ticket. Now it is useful to know what has to happen to arrive at the branch where the discount is applied. Perhaps a person is eligible only if they are buying a ticket that costs more than the discount. I have a good reason to go back and look at the condition I was so pleased to ignore a minute ago.

The striking thing to me is how much of the architecture of a compiler depends on what questions we expect to ask about a program *after* we have read it. We can write down the same computation in a number of ways. Some make it particularly easy to find out where a value came from. Some make it easy to see what might happen next. Some are useful when we need to put instructions on a particular machine. A representation that earned its keep at one stage can become inconvenient at the next.

I find this a useful way of looking at the request for an agent to produce a plan. I can get a remarkably orderly list of steps out of a model. I can read it, understand what it proposes to do and sometimes catch a fairly consequential misunderstanding before anything happens. If I am going to put a piece of software after that model, I would also like to know which question the software will be able to answer more easily because I asked for a plan.

What would I like the next part of my robot program to be able to find in one place?

![The first view identifies two red blocks to move. A new view reveals another red block under a bridge. Applying the exception to the enlarged set leaves that support in place.](figures/094.svg)

## Where to put an exception

If I hand it only the two names on the original list, I have made it easy to execute today's plan. Add the third block and it is difficult even to tell whether the plan needs updating. I could have meant those particular blocks, all the red blocks, or all the red blocks that are free to move. The different requests happened to produce the same list.

I could tell the planner to keep the following two descriptions separately. One describes which blocks are eligible to move. The other gives the blocks it is proposing to move on this occasion. When the other camera comes on, I have a reason to go back to the first description. In fact I can do a little better. Show me which of the observations used to justify the second description have changed.

There is a little trap in the drawing. A program that never looks at the second camera can get exactly the right answer. It moves A and B and leaves C alone. To find out what it kept of my instruction, I would like to put a fourth red block beside C. Give it an excellent view of both. The old plan now leaves a perfectly good block behind. A program that just adds every new red block to the list does something considerably worse to the bridge.

This gives me two fairly good tests of an intermediate representation. Can I make the distinction between C and the fourth block in the representation itself? If I change my mind and ask for all the *blue* blocks, can I make that change without having to say anything about the bridge a second time?

I would also ask the person who gave the instruction what they meant by “the one holding the bridge up.” If I put in a second support and take the load off C, may I move C? There is a reading in which they asked me to leave that particular piece of wood alone. There is another in which I am welcome to move it as long as the bridge stays up. These are two different ways of obeying the word *except*. I can make either one quite explicit and quite wrong.

![A new support goes under the bridge. Is it now all right to take the red one?](scenes/094-b.svg)

The analogy breaks down in an important place. A compiler can be given precise rules for which incoming value to use. Deciding whether a block supports a bridge may itself be a difficult research problem. I would be pleased if the checker could point to a block and say that it had insufficient evidence to apply the rule.

## What I am willing to lose

An attractive answer is to keep the entire conversation and ask a sufficiently capable model to read it again whenever the scene changes. I would certainly like to keep the conversation. There is a good chance that my first attempt to reduce it to a rule about colors and supports will leave out something useful, and I will want to know what the person actually said.

But I would be disappointed to have to trust an entirely new interpretation every time a block came into view. If I took the trouble to ask whether the person meant the support or the particular piece of wood and we settled on the latter, it would be useful to have a place for that answer. It should take a little work to change that decision. It ought to be easy to discover which proposed actions depended on it.

I could imagine a small contribution to an agent architecture consisting of exactly that relationship. Keep the alternatives we thought we had, the observation or answer that settled the choice and the actions we would have to reconsider if that answer changed. In an office this might be a question about which of two people with the same name I meant. In a robot it might be which of two surfaces I expected to stay in contact.

It would be expensive and perhaps pointless to construct this account of every decision a capable model makes. One of the nice things about having the little example on the table is that I can begin at the other end. Here is an operation I would like the next component to perform. Can I change an observation about a support and get back the part of the plan that deserves another look? How small a description do I need in order to do that reliably?

I am less interested in whether the model organizes its own computation in a way that resembles a compiler. What I would like to borrow is some of the care with which a compiler writer arranges for one piece of a program to leave a useful question for another one to answer.

A useful intermediate form can keep a prohibition alive across a change in what the machine knows. I would test the representation by adding the missing block halfway through planning and asking the checker to point to the reason for leaving it alone.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, ai

Reading leads: compiler intermediate representations and invariants; program synthesis and tool-using agents. Ground the analogy in one compiler transformation and one agent workflow. Do not claim learned internal representations have compiler-style formal guarantees.

</details>
