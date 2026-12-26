# What a Compiler Can Teach an AI Engineer

Suppose the request is to move every red block except the one holding the bridge up. A plan listing the blocks to move may look satisfyingly explicit. I want a place in the plan for the word *except*. Otherwise, when a second camera reveals a red block that the first one missed, the system has to recover a constraint it once had in plain English.

I find a small example from compilers helpful here. Imagine a program that computes the price of a ticket in two ways. In one branch it applies a discount. In the other it uses the full price. After the branches meet, the program prints the price.

I can give each of the two prices its own name and put an instruction at the join that selects the value from the branch we took. In a compiler this is the idea behind a *phi* instruction in static single assignment form. A later pass can look in one place to find both possible sources of the number that gets printed. Even if today's passengers all paid full fare, the other possibility is still there.

What would I like the next part of my robot program to be able to find in one place?

![The first view identifies two red blocks to move. A new view reveals another red block under a bridge. Applying the exception to the enlarged set leaves that support in place.](figures/094.svg)

If I hand it only the two names on the original list, I have made it easy to execute today's plan. Add the third block and it is difficult even to tell whether the plan needs updating. I could have meant those particular blocks, all the red blocks, or all the red blocks that are free to move. The different requests happened to produce the same list.

The analogy breaks down in an important place. A compiler can be given precise rules for which incoming value to use. Deciding whether a block supports a bridge may itself be a difficult research problem. I would be pleased if the checker could point to a block and say that it had insufficient evidence to apply the rule.

A useful intermediate form can keep a prohibition alive across a change in what the machine knows. I would test the representation by adding the missing block halfway through planning and asking the checker to point to the reason for leaving it alone.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, ai

Reading leads: compiler intermediate representations and invariants; program synthesis and tool-using agents. Ground the analogy in one compiler transformation and one agent workflow. Do not claim learned internal representations have compiler-style formal guarantees.

</details>
