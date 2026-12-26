# The Test That Should Survive the Code

Imagine a test that insists a program read a file exactly once. The next implementation reads it twice and finishes sooner. Before deleting the test, I want to know what a second read used to cost.

Here is one reason I might have cared. In a ticket machine, the program reads a price, shows it to me and waits while I decide. After I accept, it reads the file again to decide what to charge me. I can run this test a thousand times against a file that never changes and come away convinced that the second read is harmless.

| What happens while I decide | Price I accept | Second read |
| --- | --- | --- |
| Nothing | 20 | 20 |
| A new price takes effect | 20 | 25 |
| Another buyer takes the last seat | 20 | Sold out |

In the second row I might want a test that checks that the machine charges the amount I accepted. In the third I would want to know when it reserved my seat. If the answer is that it never did, I would much prefer a machine that checked again before taking my money.

What should survive a rewrite of this program? Even “charge the price the customer saw” leaves a fairly important question open. We could agree to honor that price for five minutes. We could require a new confirmation whenever the price changes. Either way I can write down a sequence of events that should cause the test to fail.

I might keep the test that counts the reads for as long as the current implementation depends on reading once. But I would put beside it a test in which somebody changes the file while I am making up my mind. When the day comes to throw the old code away, I would like the next programmer to inherit at least one indecisive customer and a very inconvenient moment for a price change.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: behavioral testing, specification refinement, regression suites, and metamorphic testing. Provide a real example of an implementation-specific test and a behavioral contract. Distinct from 88: focus on preserving valid commitments across replacement.

</details>
