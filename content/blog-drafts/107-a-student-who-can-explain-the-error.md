# A Student Who Can Explain the Error

If you are learning to program with AI, try putting a bug back.

Suppose you wrote a program to print the names of all the students in your class and forgot to print the last name. An AI assistant has corrected the program and explained to you why you need to go through one more iteration of the loop. You understand the explanation. You could probably give me the same explanation if I asked.

Can you make the program leave out the *first* student instead?

![Three names go in. The printout stops just before C. What could you change to leave out A instead?](scenes/107-a.svg)

There are two things to be careful about here. Where do I start counting? And how many names do I print once I have started? I can change the first, leave the second alone and end up trying to read a name that does not exist. If you can show me where in your program each of those decisions is made, I already have a good idea of what you understood.

There is a reason I am asking you to change the program after it works. If all I do is read your original program, I have several different explanations for what you wrote.

You may have started counting from one in a language that starts from zero. You may have known exactly how the loop works and been trying to avoid printing an extra comma after the last name. Perhaps you meant to print the last name separately and were interrupted before getting to that line. In the last case an explanation of how to count from zero is going to be especially frustrating.

I could ask you which of these things happened. But now that both of us have read an excellent explanation of how the program works, it may be difficult to remember what seemed reasonable to you ten minutes ago. I have trouble reconstructing some of my own mistakes once I understand them.

When you try to move the mistake, we have a new opportunity to see what you expect the computer to do. Point to the place you are going to change. Before we run it, whose name do you expect to see first? Whose name do you expect to see last? Are we going to see as many names as before?

## Can I tell what you did?

Let me make the exercise a little more difficult. Give me a list of names with which I will have trouble figuring out which of your two incorrect programs I am running.

| Class | Omit first | Omit last |
| --- | --- | --- |
| A, B, C | B, C | A, B |
| A | Empty | Empty |
| A, A, A | A, A | A, A |

A child who fills a list with three identical names has discovered something useful about testing. I would be sorry to lose that answer because I was waiting for a formal explanation of an index.

In fact there is a short proof hiding in the last row. If the two outputs are identical, the first name in the class must be the same as the second. The second must be the same as the third. You can keep going for as large a class as you like.

It is easy for me to take too much credit as a teacher for the proof. A student may have found one list that worked by trying several. I would be interested in seeing what happens if I give them a class of four students in which the first and last have the same name and the two in the middle have different names.

![Peel away opposite ends of A, B, C, A. Both outputs have one of each letter, in different orders.](scenes/107-b.svg)

The two programs now print lists of the same length that contain exactly the same names. To tell them apart I have to look at the order. Somewhere in that last paragraph I have used the word *same* in two different ways. A student who points out that I never told them whether order mattered has identified a problem with my question.

There is a practical reason to ask. If the next thing my program does is sort the names alphabetically, I can no longer use the order to distinguish the two mistakes. For the original problem, printing everyone in the class, both programs are still wrong. For the new problem, deciding which child was left out, I might have given you too little information to find out.

Now give each child a different student number. What would you ask the computer to print while you were trying to fix the program? What would you remove before putting the list on the wall?

## Help with the part I already understand

I have some sympathy for the student who wants the computer to fix the loop so they can get on with their project. I would want it fixed too. But I think I could spend an enjoyable class period with someone who can already fix the program, trying to figure out how to keep me from discovering the mistake.

This is more time than I would usually want to spend on a missing name. There are days when the student has a good reason to care about the extra comma and no interest in proving anything about lists. They may be trying to make name tags for a school event that starts in an hour.

One thing I like about the possibility of teaching with AI is that it should be possible for a person to get help with one part of an activity while spending a lot of time on another. In this example I might ask the assistant to write a little program that runs both versions on any list the student gives it and puts the results next to each other. Writing that program by hand could easily take up the rest of the lesson. I would leave the space for the list empty.

There is an important decision even in how to present the results. If the assistant highlights the first position at which the names differ, it has answered a question I might have wanted the student to investigate. If I am interested in whether they understand why the difference moves when they change the list, highlighting it might let us get to that question sooner.

I doubt that a rule about how much of a program the student should write on their own would help me make this decision. In one version of the lesson the student might not write a line of code. I can still ask them to produce the smallest class on which the outputs differ, to hide the difference by changing one name and to tell me what I could print that would reveal it again. By the time they can do all three I have more evidence of what they understand about this program than I had when I watched them submit one that worked.

I can even give them my own tests. Each one checks the number of names. All of them pass on the two incorrect programs if the number I expected was one too small. Fixing a test requires the student to look at something outside both programs, the actual class.

There is another student I would like to try this with. They are good at explaining my loop back to me and quick to agree with a correction. I wonder whether they would be willing to tell me that I wrote a poor test. If I ask them to fool me, I have at least given them a reason to look for the mistake on my side of the table.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** N. Learning, teaching, and shared practice | **Candidate tags:** education, computer-science

Reading leads: formative assessment, debugging and novice programming, conceptual change, and prediction-observation-explanation activities. Compare performance on a new example after assisted correction; distinguish verbal fluency from conceptual understanding.

</details>
