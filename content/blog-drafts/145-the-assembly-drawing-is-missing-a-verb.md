# The Assembly Drawing Is Missing a Verb

I study how to make things move. It took me some time to realize how much of that question I would still have to answer if everything I made was supposed to stand still.

Think of the first two links of a chain. Suppose I send you an exact drawing of the assembly and both of the finished rings. I can specify every dimension, even the position and orientation of each ring relative to the other. You can check all of them before we begin.

What are you going to do with the two rings?

![The second link can pass through the first before its ends are joined.](figures/145.svg)

I left out something rather important. In the process drawn here, at the time you need the second ring, it should still be a piece of open wire.

The usual drawing of the assembly is quite honest. The two finished parts can occupy the positions I have assigned them. What I have done is to give you the right geometry at the wrong time.

## Work backward for a moment

Suppose a design program asks which part I would like to remove first. In an assembly made of rigid pieces that can come apart intact, every successful removal is also an instruction for building it in reverse. The question gives the designer a way to supply useful information with a very small gesture. Pull this pin. Slide out this plate.

For the chain I can pull all afternoon. To continue, the program has to let me undo *closing*. That means representing an earlier state of a part. A cut that ruins the wire might teach me how to recycle the piece and very little about how I could assemble it.

Why does this matter to someone building a design tool? Suppose the system rejects my chain because it cannot find a path for the second ring. Give the same design to somebody who can form both links in place. They might be perfectly happy with the file. Give it to someone with two finished rings and they might appreciate the warning. I can improve the search for paths all afternoon without learning which answer to give.

In graphics I can ask whether a path exists between two configurations. In fabrication I may have to ask when the object I want to move comes into existence, and what I can still change about it at that time. I think this is one of the more interesting reasons to bring the two fields together.

The chain makes me reconsider what I mean when I tell somebody that a design is feasible. I used to find it natural to attach that word to the object. I am much more comfortable attaching it to a way of making the object. Those two links ought to come with at least one sentence about what they used to be.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** R. What a machine stores | **Candidate tags:** computer-science, education

Idealized disjoint rigid closed rings start separate. The open-wire and in-place alternatives change the allowed operations. Reversibility is assumed only for the removable rigid pieces in the second example.

</details>
