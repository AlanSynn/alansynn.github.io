# The Cost of Asking for a Second Opinion

Two assistants each get ninety out of a hundred questions right. I have enough money to call both. How many more answers can I get right?

Possibly ten. Possibly none. Quite possibly I will spend twice as much and become less accurate.

![Each cell stands for ten questions. The assistants each miss ten, but the top pair disagree on twenty and the bottom pair agree on all one hundred.](figures/163.svg)

Start with the most favorable arrangement. The assistants miss entirely different questions. On eighty they agree and are right. On twenty there is a correct answer somewhere on the page. Without a way to choose, I still have twenty decisions to make. Flip a fair coin on each and my expected score is ninety again.

The most impressive thing about a second opinion in this arrangement is that it can tell me *where to spend my own time*. If I can settle disagreements by a cheap calculation, I have twenty calculations to do. If I can settle only the easy ones, the interesting measurement is how often the first assistant was wrong on the cases I can actually settle.

## How much would you pay for a disagreement?

Suppose I make a rule. Whenever there is a disagreement I spend a minute investigating it. Most days the first assistant is right, and I have a fairly high opinion of it. The second has to persuade me to change my mind.

There are only two entries I need in my notebook to find out how much this rule improved my score. How many wrong answers did I change to right ones? How many right answers did I change to wrong ones?

Say that on the twenty disputes I corrected seven mistakes. I am pleased with the second assistant. I can give you seven very persuasive examples of questions I would have got wrong without it. Then I go through the rest of the notebook and discover eight excellent answers I talked myself out of. My new score is eighty-nine. Every one of the examples I was going to show you in the demonstration is still good.

In a paper I would like to see the other eight. In particular, I would like to read the explanations I accepted. The second assistant might be good at spotting a certain kind of mistake and even better at producing an explanation I find persuasive when I am in a hurry. I would have a different use for it if I could recognize which questions were which.

There is also a purchase I have neglected to consider. I could spend twenty minutes checking twenty of the first assistant's answers myself. If I choose uniformly at random, I expect to encounter two of its ten errors. The disjoint pair has done me the considerable favor of putting all ten in the twenty I look at. I can lose that entire advantage during the twenty minutes. I might like to receive a list of questions to check before I see a single sentence of the second opinion.

It also matters when I see the first answer. If I always show one assistant's work in a large window and require a click to see the other's, I have a very cheap way to make the first one influential. Exchange the windows before buying either model a larger share of the work. I would be rather embarrassed to spend a year studying the difference between two learning algorithms if most of my result traveled with the window.

## What I learn from an empty list

At the other extreme the assistants return identical answers, including the same ten mistakes. My disagreement queue is empty. If the purpose of the second opinion was to let me leave agreements alone, this is a wonderfully efficient way to get into trouble.

This is one of the difficulties I have with the word “independent” when I use it to describe two calls to a model. I can arrange for neither assistant to read what the other one wrote. I can give them different instructions. If I left a unit off the drawing I handed to both, I have given them an excellent opportunity to be wrong in precisely the same way.

![Both assistants pick the same dimension on the drawing. What unit is it in?](scenes/163-a.svg)

Try making one more pair from the little rectangles in the drawing. This time let five of the ten mistakes occur on the same questions. Give both assistants the same wrong answers on those five. Let the other ten mistakes, five apiece, fall on different questions. Now I have only ten disputes and a very comforting pile of ninety agreements.

If I can settle all ten disputes, my score goes up to ninety-five. Another week of work on my ability to judge disputes will do absolutely nothing about the other five. Even a perfect judge who only sees the hard cases we send them may never learn what the hardest cases were.

I think this is a serious problem with the way I might evaluate the human contribution to a system of agents. Imagine bringing in an expert, asking them to adjudicate every disagreement, and concluding that an expert can add at most five points. I chose which questions the expert was allowed to see. If the expert would have looked at the drawing and asked about the unit before either program ran, I have measured almost exactly the wrong part of their contribution.

![The same number can commission very different parts. Sizes here are illustrative.](scenes/163-b.svg)

## A different job for the second assistant

Here is the piece of evidence I most want from someone selling me a panel of agents. Give me the questions on which the panel spoke with one voice and was wrong. Choose a fresh sample of the unanimous decisions and pay someone to check it even if the entire point of the product is to save that expense.

In the case of the missing unit I would happily spend the money on an assistant whose entire contribution was to call me back and ask how big the part was supposed to be. Given an exam that required a numerical answer it would have to take a zero on that question.

For a question about the size of a part, I would try giving the second assistant a small job. Write down what the cutting machine would have to know in order to make it. Let somebody compare that list with the information in the drawing. The first assistant is free to continue solving the geometry problem while the second one is looking for the information I failed to send.

In this arrangement there may be no way to ask how often the two answers agree. I can still use my little notebook. Keep a copy of what we would have sent to the machine. Let the second assistant or the person it calls make a change. Examine both versions against the actual job, including the occasions when a usable drawing was delayed while somebody went home to find a dimension. I would also put the time of the first telephone call in the notebook. A missing unit found after the order has been cut makes for a much less valuable second opinion.

That is one of the reasons I have trouble with the idea of putting together a good group by going down a list of individual scores. The question I want to put to the next person depends quite intimately on the mistakes the people already in the room are capable of making together.

I might buy a second assistant with a lower score. If it reliably disagrees where my first one fails and the dispute is cheap to resolve, it could be worth far more to me than a more accomplished twin.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** T. What the evaluator learns | **Candidate tags:** ai, uncertainty

Illustrative binary grading with a fixed set of 100 questions, one correct answer per question and disjoint, partially overlapping or identical error sets. The coin yields 80 + 20/2 correct in expectation. No independence or empirical model accuracy is assumed.

</details>
