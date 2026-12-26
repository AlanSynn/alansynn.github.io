# When Two Papers Appear to Disagree

I can easily convince myself that two papers are consistent with each other. This is one of the reasons I have some reservations about how I read papers.

Suppose I read that a new interface makes people faster. Later, I read that it makes them slower. I go back to the first paper and find that most of the participants were beginners. Most of the participants in the second study were experienced. Now I have an explanation I can give anyone who asks me about the two papers.

There is one small problem. I have yet to learn how fast any of the beginners were.

![An illustrator searches the menus for a mirror operation. How much can the time spent here tell us about their experience drawing?](scenes/103-a.svg)

Here is a possible set of results. Each entry is the time saved on the same task with the new interface. A negative number means the task took longer. In this example three quarters of the first group and one quarter of the second are beginners.

| Time saved | Study A | Study B |
| --- | ---: | ---: |
| Beginners | 6 min | 6 min |
| Experienced | −6 min | −6 min |
| **Average** | **3 min** | **−3 min** |

If there were four people in the first study, this calculation would be particularly easy to do. Three each save six minutes. One loses six. Together they save twelve minutes, or three per person. Exchange the number of people in the two groups and the sign changes.

This is a satisfying explanation because it lets me keep both results. The part that bothers me is how much information I had to supply to make it work. The papers gave me the last row and the proportions of beginners. I filled in the first two rows myself.

Now replace both entries in the first column above the average with 3, and both in the second with −3. I get exactly the same averages with exactly the same participants. Experience explains none of the difference.

Why am I so willing to accept my first explanation? Partly because I can think of a good reason for it. A menu that explains every step might save a beginner a trip to the documentation and cost an experienced user several unnecessary clicks. In fact I can imagine designing an interface with an option to skip those steps based on my reading of these two papers.

Before building it, I would ask the authors for the first two rows of the table. If they look like the second version, I have something more interesting to do than add an option to a menu. I have to find out why even the beginners in the second study took longer.

## How much experience do you have?

Let me give the explanation every advantage. Imagine the authors send me their results and the table looks exactly as I first drew it. I can now reproduce the average of either study using the results of the other and the proportions of experienced participants. I am ready to give the two groups different interfaces.

There is one more question I would ask before doing so. Were the people the two groups called beginners new to the same thing?

In a study of a drawing program, I might call you experienced if you make a living drawing. Another researcher might ask how long you have used this particular program. I can think of people who would be in opposite groups in the two studies. An illustrator opening an unfamiliar piece of software for the first time may know exactly what operation they want to perform and have no idea what the developers decided to call it. I could learn the names of all the commands and still be a beginner at drawing.

For these two people I would probably write different explanations of the same command. One person might like to know where to find a familiar operation. The other might benefit from seeing why someone would want to do it at all.

Here is a way to start separating those possibilities. Find some experienced illustrators who have never used either interface. Let them try the task. If the explanations help them on their first attempt, what happens on their fifth? I am particularly interested in the moment at which a person can find an operation without opening the menu. Do they still open it to see what the operation will do to their drawing?

![A familiar tree and a new editor. The open menu previews the reflection before the second tree is added.](scenes/103-b.svg)

I have taken a difference I originally attributed to two kinds of people and turned it into a question about the same person on two occasions. If the explanation is useful for the first ten minutes, a program that asks whether you are a beginner when you install it may be a poor way to make the distinction.

## The disagreement I would prefer to keep

There is a danger in this way of reading too. Give me enough details about how two studies were conducted and I can probably find a difference between them. The tasks took place on different days, the participants were recruited differently, the instructions used different words. Every time you show me an exception to my explanation I can make it a little more specific.

At some point I have written a good description of two laboratories. I have very little to tell a third one.

A question I try to ask myself is what I would have predicted about the second result if I had stopped reading after the description of the study. Could I have told you which group would be faster? Could I have told you which part of the task would account for the difference? If my explanation depends on people spending time looking up unfamiliar operations, I should be surprised to learn that they spent exactly the same time finding the controls and differed mainly in how often they went back to fix a drawing.

In a real comparison I might have so few experienced people in the first study that even the direction of the difference is difficult to estimate. A minute saved and a minute lost can look like a disagreement if I leave out how much variation there was among the people doing the work. I might have to live with two plausible accounts for some time. Knowing how to get the next study to tell me something about them is already useful.

What I find particularly unfortunate is how little of this survives in a paper if I summarize my reading by saying that prior work has produced mixed results. Someone deciding whether to use the interface now has to go back to both papers and do all of this work again. I would prefer to give them the averages, the proposed explanation, the information I don't have and one observation that would make me give it up.

It might even turn out that the relevant decision is whether to explain an operation once or every time someone uses it. That is a question I can ask in my own editor, even if the people I expect to use it have different backgrounds from those in either study. I have a reason to read the details of the instructions they were given as carefully as the table of results.

I can now describe the experiment I would run, including a result I might be tempted to overlook the first time I saw it. The option to skip instructions is a small feature. It is also a commitment on my part to an explanation of two other people's work. I would like to have some evidence for it before I start asking every new user how experienced they are.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** M. Research as a practice | **Candidate tags:** philosophy-of-science, academia

Reading leads: evidence synthesis, heterogeneous treatment effects, and the expertise reversal effect as a candidate case. Verify the two selected studies and identify whether their claims truly conflict before extending.

</details>
