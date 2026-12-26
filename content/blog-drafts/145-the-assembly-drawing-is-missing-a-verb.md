# The Assembly Drawing Is Missing a Verb

**Status:** English essay draft | **Theme:** R. What a machine stores | **Candidate tags:** computer-science, education

Draw two closed rings linked like the first two links of a chain. Give me a box containing the two rings, already closed. I know what the finished object looks like. I can tell exactly where every part belongs. Under the ordinary rules of this puzzle I cannot put it together.

Somewhere in the instructions there should have been a verb. Thread the second wire through the first ring. *Then* close it.

This is a particularly clean example of a difficulty I would like computational design tools to take seriously. We can search for a final arrangement in which solid parts never pass through each other. The two rings pass that test. Building the arrangement requires an entire history of other arrangements, some of which involve parts that do not yet have their final shape.

A different way to manufacture the same object might form both rings in place. A third might allow a joint to open temporarily. They could give me indistinguishable pictures of the finished chain. Their bills of materials should be different. In one case I need stock I can bend. In another I need access to a process. In the third I need a joint.

## Work backward for a moment

Suppose a design program asks which part I would like to remove first. In an assembly made of rigid pieces that can come apart intact, every successful removal is also an instruction for building it in reverse. The question gives the designer a way to supply useful information with a very small gesture. Pull this pin. Slide out this plate.

For the chain I can pull all afternoon. To continue, the program has to let me undo *closing*. That means representing an earlier state of a part. A cut that ruins the wire might teach me how to recycle the piece and very little about how I could assemble it.

I want a student looking at those rings to discover a kind of geometry that a picture of the finished parts leaves out. There is a period in the life of a ring when it must be open. Another object has to pass through it during that period. Even if the final object is going to sit perfectly still, designing it has already become a problem in motion.

## Editorial source and claim notes

Idealized disjoint rigid closed rings start separate. The open-wire and in-place alternatives change the allowed operations. Reversibility is assumed only for the removable rigid pieces in the second example.
