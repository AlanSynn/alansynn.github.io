# The Half-Life of a Research Contribution

I like to imagine a new piece of hardware on which the optimization I spent years developing makes the program slower. Would I still recommend that somebody read my paper?

The easy answer is that I hope they will read it for the idea. I find that answer much less reassuring when I try to say exactly what idea would survive the disappearance of the problem I had been so pleased to solve.

Consider a program that needs the same quantity twice. We can save it the first time and read it later, or we can compute it a second time. Suppose for the moment that nobody else needs the space, the inputs are still available and we cannot overlap the operations. We are paying for the first computation either way. Here is an imaginary accounting of the additional time, in the same arbitrary units on each machine.

![Write and read cost 6 units on the older machine and 3 on the newer one. Recomputing costs 10 and 1.](figures/008.svg)

The memory operations got twice as fast. If somebody had told me only that, I might have become even more confident in my recommendation. What happened to arithmetic mattered more.

In this little example I can separate at least three things that arrived together in the paper. There was an implementation. There was an observation about the relative cost of two operations. And there was a way of deciding between two programs. I have lost most of my interest in the first one. I still want to know under what conditions the second one held. I have just used the third one.

None of this makes longevity a universal measure of research quality. An optimization that saves an enormous amount of computation for a few years can be an excellent contribution. An idea can remain influential despite being poorly supported. We should distinguish the lifespan of an implementation, the lifespan of an explanation, and the period during which a result helps people accomplish something.

What I worry about as it becomes cheaper to search for better programs is how little incentive I might have to take the result apart in this way. If it takes an afternoon to search again, why spend another month understanding the choice? On a particular engineering project I might have a very good reason to go home early.

My answer as a researcher is that someone who understands the comparison can often see a decision coming in a different part of a system, before anyone has written the two programs. On the new machine, the most useful recommendation an old paper can make may be to save myself the trouble of implementing it.

<details>
<summary>Source plan</summary>

**Status:** editorial draft / argument development | **Theme:** The institutions of knowledge | **Candidate tags:** history-of-science, philosophy-of-science, academia

Reading leads: historical transitions in computer systems or graphics, with original papers and subsequent adoption histories; Richard Sutton's The Bitter Lesson as a contrasting account of changing constraints. Unlike When the Field Moves, focus on the lifecycle of a result, rather than the identity of a researcher.

</details>
