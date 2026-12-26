# The Half-Life of a Research Contribution

I like to imagine a new piece of hardware on which the optimization I spent years developing makes the program slower. Would I still recommend that somebody read my paper?

The easy answer is that I hope they will read it for the idea. I find that answer much less reassuring when I try to say exactly what idea would survive the disappearance of the problem I had been so pleased to solve.

Consider a program that needs the same quantity twice. We can save it the first time and read it later, or we can compute it a second time. Suppose for the moment that nobody else needs the space, the inputs are still available and we cannot overlap the operations. We are paying for the first computation either way. Here is an imaginary accounting of the additional time, in the same arbitrary units on each machine.

![Write and read cost 6 units on the older machine and 3 on the newer one. Recomputing costs 10 and 1.](figures/008.svg)

The memory operations got twice as fast. If somebody had told me only that, I might have become even more confident in my recommendation. What happened to arithmetic mattered more.

![File the first answer for later. Getting it back takes a second trip to the drawer.](scenes/008-a.svg)

## What the old machine taught me

On the older machine I can make an excellent figure for a paper by plotting the time taken by the two programs as the number of repeated operations increases. Every additional opportunity to reuse the result seems to be another argument in my favor. Now give the paper to a person building the newer machine. What would I have to put alongside the plot to make them a little suspicious of my conclusion?

The numbers I used in the drawing are already quite generous to the reader. I have told you that a write followed by a read takes three units on the newer machine. I haven't told you how much of that cost is the write. For one reuse I can get away with this. For the second reuse, I have already written the value. I owe the machine only a read.

Suppose the write costs two and a half units and each read costs half a unit. I can compute the result again five times for the price of storing it and reading it five times. Use it a sixth time after the initial computation and the advantage of keeping the answer comes back. Suppose instead that a write costs one unit and a read costs two. Now I can let you read it as many times as you like and you will keep losing to the person doing arithmetic. Both machines have exactly the bars I drew on the second row.

I should probably have been a little less pleased with how much I was telling you in that figure.

In this little example I can separate at least three things that arrived together in the paper. There was an implementation. There was an observation about the relative cost of two operations. And there was a way of deciding between two programs. I have lost most of my interest in the first one. I still want to know under what conditions the second one held. I have just used the third one.

There is a further complication which I think makes this example a much better description of the life of a research contribution. The next machine might have a different way of handling the two operations. Perhaps the calculation and the transfer can take place at the same time. I now need to know which of the two finishes last, and whether anyone is waiting for the answer. Even the little rule I liked so much about comparing two costs has begun to age.

What I can still do is ask which work I am committed to doing either way, and which additional work each choice creates. That is a very general idea. At some level of generality I am in danger of discovering that the lasting contribution of my paper was that one should do whatever is cheaper. I would be rather embarrassed to offer that as the reason to read it.

## The information that makes a result age well

I have more sympathy for a very detailed explanation of why *this* program could afford to throw *this* result away. Where were the inputs the second time around? Could the value be reconstructed from a small part of the original data? Could we do it at the place where it was going to be used? What other work had we arranged around the assumption that a copy of the answer would be there?

A good example outside the original decision would be deciding what to keep after a long simulation. I can keep a beautiful movie for very little space compared with the state from which I rendered it. If somebody asks to see the back of the object, I may have to run the whole simulation again. I might instead keep the state every few seconds and redo only the intervening work. The useful question I have borrowed from the little program is what I would have to keep in order to be able to do that. Are a few positions sufficient? Does the next step depend on the velocities, on previous contacts, on a sequence of decisions the user made during the run?

![The film keeps one view of the cup. Turn the camera behind it and the film still shows the front.](scenes/008-b.svg)

The ability to redo an operation is itself a property of a system somebody has to design. I can make the simulation much faster in isolation and still be a very long way from being able to throw its output away. This is the kind of detail I hope the old paper will make me sensitive to.

None of this makes longevity a universal measure of research quality. An optimization that saves an enormous amount of computation for a few years can be an excellent contribution. An idea can remain influential despite being poorly supported. We should distinguish the lifespan of an implementation, the lifespan of an explanation, and the period during which a result helps people accomplish something.

## Why explain a choice we can make again?

What I worry about as it becomes cheaper to search for better programs is how little incentive I might have to take the result apart in this way. If it takes an afternoon to search again, why spend another month understanding the choice? On a particular engineering project I might have an excellent reason to go home early.

I think this objection deserves to be taken seriously. Even a very good explanation has to compete with the possibility of asking the machine to measure the two alternatives under the exact circumstances in which I am about to use them. For an optimization inside a compiler, I might happily let the explanation be a short program that conducts the experiment. Preserving that program, the workloads that expose the difference, and the reason for choosing them may be a much better use of my time than defending a claim about which alternative is generally preferable.

But the moment I want to use the result to make another decision, the balance can change. By the time somebody needs to see the back of the object, the old simulation may have finished and the only copy of its state may be gone. There is a great deal of value in having thought about what one might want to recompute while it is still possible to keep the inputs.

My answer as a researcher is that someone who understands the comparison can often see a decision coming in a different part of a system, before anyone has written the two programs. On the new machine, the most useful recommendation an old paper can make may be to save myself the trouble of implementing it.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** The institutions of knowledge | **Candidate tags:** history-of-science, philosophy-of-science, academia

Reading leads: historical transitions in computer systems or graphics, with original papers and subsequent adoption histories; Richard Sutton's The Bitter Lesson as a contrasting account of changing constraints. Unlike When the Field Moves, focus on the lifecycle of a result, rather than the identity of a researcher.

</details>
