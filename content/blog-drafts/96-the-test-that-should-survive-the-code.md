# The Test That Should Survive the Code

Imagine a test that insists a program read a file exactly once. The next implementation reads it twice and finishes sooner. Before deleting the test, I want to know what a second read used to cost.

![Watch what happens if a ticket machine checks the price twice. The buyer accepts 20 and the second read returns 25.](scenes/096-a.svg)

Here is one reason I might have cared. In a ticket machine, the program reads a price, shows it to me and waits while I decide. After I accept, it reads the file again to decide what to charge me. I can run this test a thousand times against a file that never changes and come away convinced that the second read is harmless.

| What happens while I decide | Price I accept | Second read |
| --- | --- | --- |
| Nothing | 20 | 20 |
| A new price takes effect | 20 | 25 |
| Another buyer takes the last seat | 20 | Sold out |

In the second row I might want a test that checks that the machine charges the amount I accepted. In the third I would want to know when it reserved my seat. If the answer is that it never did, I would much prefer a machine that checked again before taking my money.

## A failure I am quite pleased to see

Let the engineer doing the rewrite show me the new code. It reads the price once to prepare the offer. After I accept it reads the file again and checks whether the seat is still available. It uses the original price. Our old test turns red.

I would be pleased with the test. Somebody found a place to put a question where it would be difficult for the two of us to forget to ask it. We had an excellent reason to look at which of the two prices the new code used. Now we have a good reason to take the question out of this particular form.

There is another implementation that I would be much more worried about. Let the program read all the information it needs exactly once, just after I have made up my mind. The number it showed me earlier came from a copy it kept from yesterday. It charges the amount in the file it just read. A strict count of the number of reads per purchase could give this program an excellent recommendation.

How much faith should I have had in the old test? I could have a good argument for it in the old implementation. There was exactly one way for a price to enter the program. There was no stored copy. The only way to get another price between the time we showed it and the time we used it was to read the file again. Someone who knew that program well could detect a remarkably consequential class of mistakes by counting to two.

What I had trouble carrying across the rewrite was the little argument that connected the count with the thing we were protecting. One read used to mean one opportunity to learn a price. We kept the test and lost a premise.

## An experiment with two customers

There is a very small experiment I would now like to write. Alice is looking at an offer for a seat. We stop the program with the offer on the screen. Bob buys the seat. Alice accepts. What can I say about the two pieces of paper that come out of the machine?

![Try seating both customers. Two confirmed tickets for 12A cannot turn one seat into two.](scenes/096-b.svg)

I would be reluctant to give both customers a confirmed ticket for the same seat on the same trip. That is a useful property of the two pieces of paper. If I keep the test this small, I could get a good score by declining to sell a ticket to either person. There is an interesting amount of work left in saying when a customer should be able to buy one.

I would like to try the ordinary sale again with Bob waiting outside. If Alice has accepted an offer we promised to hold for her, she should get a ticket under the conditions of that offer. Now vary the interval for which she has been looking at the screen. Leave the seat alone and change just the price. Leave the price alone and ask Bob to buy a different seat. In which of these cases should Alice have any idea that somebody else has been using the system?

I particularly like the last question. Suppose the easiest repair I can make is to invalidate the whole offer whenever anything in the file changes. In a test with a single seat and two people I might be happy with it. At a busy station where the file contains a thousand seats, Alice may spend an interesting afternoon being asked to confirm exactly the same price.

I do not expect a general rule about how often to read a file to settle any of this for me. I would be happy to give the next programmer the examples. I might want to talk to somebody who works at the station before I give them the answers.

What should survive a rewrite of this program? Even “charge the price the customer saw” leaves a fairly important question open. We could agree to honor that price for five minutes. We could require a new confirmation whenever the price changes. Either way I can write down a sequence of events that should cause the test to fail.

## The test I would be reluctant to throw away

There is a good case for watching what happens inside the program even after we have settled exactly what should come out. Suppose the file lives on a machine we share with a large number of other people. Somebody has put considerable work into making sure that we can handle the morning traffic without sending twice as much work to that machine as we can afford.

Show me that the new program finishes a sale more quickly on an empty station platform. I am still going to ask about the cost of the second read. It might be served from a copy nearby. It might be a request for a small item in place of an earlier request for the whole file. It might take only an instant when our two engineers are the only people buying tickets and be quite a different matter when a train arrives.

Here I would want to go back to the person who asked for the count. Did we agree to keep the number of requests to a particular service under a limit? Did we want to keep the wait for a customer short under a particular load? Which of those things was it hard to measure at the time we wrote the test, and what would it take to measure it now?

Some of the most interesting information in a test suite may be in questions like these. As the person who made the original choice, I can leave a useful gift by saying why the little experiment I wrote told me something about the large one I could not afford to run.

I think this is going to matter considerably as we get better at asking machines to replace code. If I insist on passing every old test, I could get a delightful variety of new programs that share a decision I would have been willing to reconsider. If I let the machine discard every test that gets in its way, I could lose the only record of an understanding we had with somebody at the other end of a connection. The most useful thing a machine could bring me here is a pair of implementations, one that fails my test for a good reason and another that passes it for a bad one.

I might keep the test that counts the reads for as long as the current implementation depends on reading once. But I would put beside it a test in which somebody changes the file while I am making up my mind. When the day comes to throw the old code away, I would like the next programmer to inherit at least one indecisive customer and a very inconvenient moment for a price change.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: behavioral testing, specification refinement, regression suites, and metamorphic testing. Provide a real example of an implementation-specific test and a behavioral contract. Distinct from 88: focus on preserving valid commitments across replacement.

</details>
