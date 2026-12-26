# A Student Who Can Explain the Error

If you are learning to program with AI, try putting a bug back.

Suppose you wrote a program to print the names of all the students in your class and forgot to print the last name. An AI assistant has corrected the program and explained to you why you need to go through one more iteration of the loop. You understand the explanation. You could probably give me the same explanation if I asked.

Can you make the program leave out the *first* student instead?

There are two things to be careful about here. Where do I start counting? And how many names do I print once I have started? I can change the first, leave the second alone and end up trying to read a name that does not exist. If you can show me where in your program each of those decisions is made, I already have a good idea of what you understood.

Let me make the exercise a little more difficult. Give me a list of names with which I will have trouble figuring out which of your two incorrect programs I am running.

| Class | Omit first | Omit last |
| --- | --- | --- |
| A, B, C | B, C | A, B |
| A | Empty | Empty |
| A, A, A | A, A | A, A |

A child who fills a list with three identical names has discovered something useful about testing. I would be sorry to lose that answer because I was waiting for a formal explanation of an index.

In fact there is a rather nice little proof hiding in the last row. If the two outputs are identical, the first name in the class must be the same as the second. The second must be the same as the third. You can keep going for as large a class as you like.

I have some sympathy for the student who wants the computer to fix the loop so they can get on with their project. I would want it fixed too. But I think I could spend a very enjoyable class period with someone who can already fix the program, trying to figure out how to keep me from discovering the mistake.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** N. Learning, teaching, and shared practice | **Candidate tags:** education, computer-science

Reading leads: formative assessment, debugging and novice programming, conceptual change, and prediction-observation-explanation activities. Compare performance on a new example after assisted correction; distinguish verbal fluency from conceptual understanding.

</details>
