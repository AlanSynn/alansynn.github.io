# The Reader Has No Context Window

In the sentence “The system preserves the original motion while the maker refines it,” underline *it*. Does the maker refine the motion, the mechanism, or the system? Even after I settle the pronoun, I am left with the problem of changing something while preserving it.

“Move the pivot to the left. The hand should still arrive at the flower when the head turns.” I have used more words and made a more modest promise. A reader can now draw a machine that breaks it. I would happily trade the generality of my first sentence for the drawing I can get from the second.

![The hand comes up with the flower already in it. Is this the movement you pictured?](scenes/037-a.svg)

Here is the part that worries me as a writer. I am quite capable of reading the first sentence and seeing the entire second one. I put the flower there. How am I supposed to notice that it is missing?

## Shorter text, longer work for the reader

A recent paper by Thomas Hikaru Clark, Matias B. Martin, and Kyle Mahowald, [Why is AI-generated language so hard to understand?](https://arxiv.org/html/2610.29162v1), examines a concern I have had about language model writing. In addition to generating considerable amounts of text, some recent systems produce sentences that seem to pack several ideas into a small space.

The authors investigate linguistic properties that previous research has associated with difficulty in processing language. Among these are long distances between grammatically related words, uncommon sequences of words, and constructions that require a reader to determine which noun is doing what. They find differences between outputs of the models they examine and the human texts and paraphrases with which those outputs are compared. The differences vary with model and type of text.

The paper also explores a possible explanation. A system optimized in part for producing useful information under a cost for length may acquire a preference for compressed constructions. The authors' experiment with a length penalty produces changes in the model's linguistic choices consistent with that possibility. It is a proof of concept, rather than an account of the training history of every model.

Another preprint, Kamer Cekini and colleagues' [The Cognitive Cost of LLM Writing](https://arxiv.org/html/2610.23715v1), examines paired human-written articles and machine-generated rewrites. They use a model trained on eye-tracking data to estimate reading times. The machine rewrites tend to contain fewer words, while the predicted cost of reading an individual word is higher. Predicted total reading time is slightly lower on average. That distinction is important. The work does not show that readers actually spend more time on every machine-written article.

Both studies give us reasons to examine what happens when we make text shorter. They do not tell us how to write a particular essay well. To do that, I think we need to consider the work that a person performs while reading it.

## What I meant by “preserves”

Imagine teaching someone the difference between the shape of a motion and its timing. We could begin by defining a spatial trajectory and a temporal parameterization. There is nothing wrong with those terms. But someone who has never thought about the distinction may have difficulty understanding why it matters.

I might begin instead with a figure that raises its hand. We draw the path that the hand should follow. Then we play the movement once quickly, and once with a pause at the top. The hand has passed through the same places. The movement has acquired a different character. We can now name the two properties we have been changing.

Let me complicate the little animation. A character turns its head while raising a flower. I ask you to change the path of the hand and preserve the timing.

| What you keep | What I can still complain about |
| --- | --- |
| The duration of the clip | The hand rises too early |
| The instant it rises | It reaches the flower too late |
| The instant it reaches the flower | The head has already turned |

I could write a rather precise definition of timing at this point. I could even give you a variable for the interval between the turn and the arrival of the hand. You would have a use for the variable. It would save us both a considerable number of words during the rest of the argument.

Once the concept is understood, a precise technical term can become a shared resource. Specialists use terms economically because they know the activities and distinctions those terms represent. The problem arises when a writer borrows that economy before the reader has acquired the knowledge on which it depends. We can use the term to develop a more complicated argument once its meaning is available to the reader.

This helps explain why writing that is appropriate for a specialist can be difficult for another reader. In systems research, I can use the word throughput without explaining the idea of completing many operations over time to another systems researcher. In an essay that also concerns the experience of a person using the system, I may need to show how that measurement relates to the activity before continuing.

## Where the paragraph is going

There is another difficulty that does not appear at the level of an individual sentence. I can read a paragraph whose sentences are clear and still find myself wondering why I am being told any of these things together.

The reader should not have to infer the entire argument from a collection of plausible statements. For example, an essay about AI in education might mention personalized learning, the changing role of teachers, the importance of community, and the danger of reducing education to scores. These are all interesting topics. Putting them in the same paragraph does not yet establish a relationship among them.

A more useful account might begin with a student who receives a good explanation from a tutoring system. We can understand that achievement. We can then ask what else happens to the student over the course of a school day, and why the quality of the explanation tells us relatively little about those other activities. The larger argument can grow from the distinction we have introduced.

This takes longer to write. It also takes some willingness to leave interesting related ideas for another place in the essay. I often find that the way to improve a dense paragraph is to remove one of its arguments rather than replace its sentences with shorter ones.

I find a related problem when I ask a model to shorten a passage. The model has the longer passage. I have the longer passage. We are in an extraordinarily good position to agree that the shorter passage contains everything a reader will need.

## Who can tell me what I left out?

I would be reluctant to optimize an essay directly against one of these measures. A long sentence can be easy to understand when its relationships have been established. A short sentence can be difficult when it introduces an unfamiliar abstraction. A common word may be less useful than a technical term with a precise meaning. A document can score well on a readability formula while presenting its ideas in an order that makes little sense.

We should investigate actual reading experiences when we can. Ask a reader to explain the central claim after a section. Ask where they began to lose track of the argument. Find out whether they can apply a distinction to a new example. These are different questions from whether the sentences look simple.

Here is a reading exercise I could give somebody who has made it this far. Draw the hand, the flower and the head. There is a good chance that even in the longer version I have been careless. Is the character holding the flower already or reaching out to pick it up? Read the first sentence of the example again.

![The flower stays in a vase this time. Follow the hand as the head turns.](scenes/037-b.svg)

I have managed to write both actions into an explanation of a single gesture. To repair it, let the flower sit in a vase. The hand reaches for it just as the head turns. Move the pivot and try to preserve that coincidence.

The most useful person to have read this essay would have been somebody who stopped at the table, before I gave away the exercise, and asked me what happened to the vase.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** Writing, explanation, and representation | **Candidate tags:** philosophy-of-science, computer-science

Checked Clark et al. (October 2026, arXiv:2610.29162v1), abstract, sections 3–4 and limitations heading; the observed features correlate with difficulty, not direct comprehension measurements. Checked Cekini et al. (October 2026, arXiv:2610.23715v1), abstract and analysis structure: 496 paired articles, predicted per-word time higher, total time slightly lower. Both are preprints. All proposed examples and reading exercises are original hypothetical illustrations; no actual reader test is claimed. Keep this article separate from draft 42, which concerns the structure of a research introduction.

Editorial status: source-checked at the level stated above; author approval, independent human reading, and publication conversion remain pending.

</details>
