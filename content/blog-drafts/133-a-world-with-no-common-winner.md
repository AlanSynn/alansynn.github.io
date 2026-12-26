# A World with No Common Winner

How much will it cost to build a library? How many people will use it? If we could answer both questions with perfect accuracy for a library, a theater and a workshop, would we know which one our town should build?

![Bookshelves, a little stage and a workbench. The town has enough money to build just one of the three.](scenes/133-a.svg)

Suppose we can afford only one. Let's ask everybody. For simplicity, divide the town into three groups of equal size. The first prefers the library, then the theater, then the workshop. The second prefers the theater, then the workshop, then the library. The third prefers the workshop, then the library, then the theater.

Which of the buildings can we agree is better than either of the other two?

![A majority prefers the library to the theater, the theater to the workshop, and the workshop to the library.](figures/133.svg)

Follow an arrow to see which proposal loses a vote between the two. Two thirds of the town prefer the library to the theater. Two thirds prefer the theater to the workshop. Unfortunately for the library, two thirds also prefer the workshop to the library.

It is worth going through one of those votes slowly. The people who most want the library vote for it over the theater. The people who most want the workshop join them. They have just helped the library win, and every one of them will vote against it the moment the alternative is a workshop.

Nobody changed their mind. Nobody has to be confused about what they prefer. Each person can give me a complete ordering of the three buildings. The difficulty came from trying to put those orderings together and ask what the town prefers.

I find this little example interesting because of how much power I have if you give me the seemingly insignificant job of scheduling the votes. If I want the library to win, I put the theater and workshop up for a vote first. Let the winner face the library. You can arrange for your favorite building to win in exactly the same way.

This calculation assumes everyone votes for the building they prefer in each pair. Once the voters notice what I am doing with the schedule, they may have a good reason to vote differently in the first round. Take the group that most wants the theater. If they vote for it against the workshop, the theater advances, loses to the library and leaves them with their last choice. If they vote for the workshop instead, it advances and beats the library. They get their second choice by voting against their first. Even asking for an honest answer to the first question has become more difficult because of what the voters know I will do with it.

## Give me a better score

I can remove the circle very easily. Give each proposal two points for first place, one point for second and none for third. Add up the points. There is no way for a higher total to beat a lower one in a circle.

In this particular town I get a three-way tie. Each proposal comes first for a third of the people, second for another third and last for the rest. I could make the first choice worth a hundred points and the second worth ninety-nine and get the same tie. There is a symmetry in the way I constructed the example that no amount of thought about how many points a position should be worth will help me break.

In a real town there might be one more person in one group than in another. The extra person could give us a winner. I might be happy to have a rule that tells us what to do in that situation. I would be careful about going back to the drawing and telling you that the building that won was the one most people wanted when given a choice between it and any other building.

There is a difference between having good reasons to agree on a way of making a decision and having a common answer to the question the decision was about. I think we often ask a score to give us both.

I find this especially interesting in computer science because once I have a score I have a good idea of how to begin making progress. Give me a budget, a piece of land and an estimate of how a design will affect the number of people who use the building. If everybody agrees that we should maximize the number of visits, I can start looking for a better design.

Does a child who goes to the library every day count more than a person who spends a year preparing to go on stage one evening? I can count visits. I can also count people. I can measure the time people spend in the building and discover that the most successful improvement to the library is one that makes it take longer to find a book.

I expect to be able to do a lot to improve any one of these measures once the town decides which one to use. I see little reason to expect that getting better at that work will settle the disagreement about the first measure.

## Why do we have to choose a building?

There is something unsatisfying about stopping at the circle. I have learned how to arrange a vote to get what I want. I have learned almost nothing about why my neighbors want a workshop.

Perhaps the people in one group want somewhere to borrow tools. Perhaps the theater group wants a place where children can practice after school. The people asking for a library may already have books at home and want a quiet place to read. Once I know that, I have some questions about the building we already have. Which rooms are empty at four in the afternoon? Can we lend out a tool at the same desk at which someone checks out a book? How far does the sound of a rehearsal travel through the wall?

![A hammer crosses the same desk as a book. Lending tools may fit inside a building the town already wants.](scenes/133-b.svg)

This is where I still have a great deal of faith in engineering. We can discover that two activities we thought required separate buildings fit in the same space. We can make a wall that lets a person study on one side while someone rehearses on the other. We might even find out that the people making things at the workshop are interested in building a set for the theater.

I can imagine a good reason for a person who voted against the workshop to work on making it possible the following day. They wanted a library more. I made them choose. It would be a mistake to read the rest of their relationship with the people at the workshop from the vote I asked them to cast.

## An objection to my example

This is one reason I am interested in what happens when AI reduces the cost of building something. Can we avoid having to decide whose purpose matters most?

Give the town a wonderfully generous gift. Somebody will pay to build all three buildings. The first disagreement seems to have disappeared. Then a parent points out that all three opening nights are on Friday, and every group has asked the same dozen people to help.

I take the gift seriously. It has changed a very painful choice into one a calendar might settle. But the calendar is where I would look for the next conflict. Even a town that can afford every building has only one Friday evening to spend together.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** P. Knowledge, meaning, and life after common measures | **Candidate tags:** ethics, philosophy-of-science, sociology-of-science

Reading leads: value pluralism, democratic deliberation, social choice, and common resource governance. Do not equate pluralism with the absence of legitimate decisions. This extends the score essay to conflicts over shared scarce resources rather than general career forecasts.

</details>
