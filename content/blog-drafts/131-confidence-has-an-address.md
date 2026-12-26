# Confidence Has an Address

I am confident that AI will dominate quantified competition. I am less confident about how many programmers a company will employ ten years from now. I don't think these are particularly inconsistent positions.

Take the example of making a program faster. If I can cheaply generate a candidate, check that it works and measure how long it takes, I can use the result of one attempt to decide what to try next. A computer can run that experiment over and over while I am still deciding what to try. If we all have access to it, I expect the speed of my program to tell you less and less about my own ability.

## How much of my confidence should you borrow?

Imagine I can show you a program I have spent a week making faster. You give an agent the same starting point and the same test. By the time we finish lunch the agent has a faster version. We run both versions on another set of inputs, check the results and find the same advantage.

![One program finishes while the other is still running. In this imagined test both outputs pass the same check.](scenes/131-a.svg)

You have learned something about a particular program, a particular agent and my ability to make that program faster. What have you learned about the next problem?

There are some questions I would ask about the next one that have very little to do with what the program is for. Can we tell whether a change is an improvement? How expensive is it to make another attempt? If I have one successful version, can I use parts of it to try to make a better one? A problem on which I can do these things a million times before I go home has a property I care about much more than whether the code looks like the example I showed you.

The reason I am willing to make a strong prediction is that the result of the evaluation can enter the process that produces the next result. The computer gets to use the same information I use to decide what is worth trying. It can do so on a scale I will have a hard time keeping up with.

There are conditions here. I could have an excellent way to check the quality of a physical object that requires me to build a factory to make the first one. I could measure exactly how quickly a program runs and have no affordable way of checking that it gives the right answer in the rare cases that matter. I could run a million trials and learn almost nothing about which of the remaining possibilities to try. If my argument depends on a useful search, it is reasonable to ask me to show you how I get one.

For a moment give me the technical prediction. Let the machine win. I now want to ask what the result of that competition means to somebody who is deciding whether to hire me.

How many programmers do I think a company will need?

| Prediction | What could change my mind? |
| --- | --- |
| A machine wins on speed | Checking correctness costs more than the search can afford |
| Winning loses its prestige | Only a handful of people can afford the search |
| A company needs fewer people | It decides to build much more software |

I have some ability to investigate the first question by myself this afternoon. The second depends on who else gets to run the program. To answer the third I would like to know how many projects the company has been turning down because they were too expensive.

## Who got to run the program?

Suppose the system that beat me belongs to one company and nobody else can afford to build it. The company may have an extraordinary advantage over every programmer working alone. I would still be interested in hiring the person who knows how to get access to it. If only a few people have learned to ask it useful questions, they could have careers built around their ability to win precisely the competition I thought would cease to matter.

I owe you a second prediction if I expect that arrangement to change. I have to tell you why I think the ability to produce that score will become available to many people. And if I expect institutions to stop rewarding the score, I have to tell you why they will change a procedure that may still be very convenient to use.

A programming contest can continue to rank people by the time their programs take to run. It can put restrictions on what the person entering the contest can use. I can imagine enjoying that contest as much as I enjoy watching someone solve a problem by hand whose answer I can look up. I would be much more surprised if an employer gave the result the same weight in deciding who could produce the fastest software in a workplace where those restrictions don't apply.

This is a place where my prediction is vulnerable to evidence that has very little to do with the next technical demonstration. If many people have inexpensive access to the same systems and the same individuals continue to produce better results over a long period of time on new problems, I want to know what they are doing. Perhaps the thing that looked like a well specified competition still depends on someone's ability to choose a representation in which the search works at all.

I would need to reconsider my account of what made the competition tractable. If, instead, the same people keep winning because they can run ten thousand times as many experiments as I can, I have a different problem with a different part of my forecast.

## What would a company do with a cheaper program?

Suppose I predict that agents will write most of a company's code and that the company will employ fewer programmers. A year later the first thing has happened. The number of programmers on its payroll has doubled.

I owe the reader two accounts. How much work did the company decide to undertake? What new obligations came with the generated software? If I cannot say what assumptions I made about demand and upkeep, I have very little right to treat the first half of my forecast as evidence of how close I came on the second.

A useful comparison is a company that writes one piece of software for its own use and a company whose customers have a long list of things they would be willing to pay for at a lower price. If maintaining the first program gets cheaper, I can tell a plausible story about why the first company would hire fewer people for the job. I can tell an equally plausible story about why the second company would need help keeping up with requests for programs it used to turn down.

![The cheaper software brings in orders the company used to turn down. Who will keep all of these programs running?](scenes/131-b.svg)

I can also be wrong about both for exactly the same reason. The first company may have a hundred small problems that nobody had ever bothered to describe to a programmer. The second may find out that the customers who said they would buy a cheaper program can now make one themselves.

I expect to learn very little about which of these things happened from the fraction of lines of code an agent produced. I want to know what was commissioned, what went into use, how much work it took to keep it working and what the people who had been doing that work were asked to do next.

## Where I would put the disagreement

I have a particular reason for wanting to distinguish these claims when I write about the future. A person who has good reasons to doubt my prediction about employment may take my confidence in automated optimization as a refusal to take their experience seriously. A student who finds my account of optimization persuasive may think I have given them a reason to give up on a profession.

I want both people to be able to tell me where they think I am wrong. The person who has tried to optimize a program for which the correctness test is too expensive has a useful objection to my technical argument. The person whose company hired twice as many people has a useful objection to a prediction about demand. I have a responsibility to answer each of them where the objection was made. I shouldn't be able to move back to the part of the argument I feel more confident about every time the conversation gets difficult.

This is why I am reluctant to put a single number on how optimistic I am about AI. The value we attach to a score as a measure of individual distinction could collapse even in a world in which a great many more people make a living writing software.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** P. Knowledge, meaning, and life after common measures | **Candidate tags:** uncertainty, philosophy-of-science

Reading leads: epistemic uncertainty, calibration, and forecasting practice. Develop two linked predictions with different evidence and distinct failure conditions. Related to the score essay but applicable to reasoning beyond AI.

</details>
