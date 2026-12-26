# The Workload That the Benchmark Forgot

Would you spend a minute compiling a program to save a millisecond every time you run it?

If I am going to run the same program a million times, I buy a thousand seconds for the price of sixty. Now let a research agent generate a million small programs and run each one once. Both workloads contain a million executions. Only the first can afford to spend a minute compiling each program in the hope of saving a millisecond on each run.

| A million executions | One program | A million programs |
| --- | --- | --- |
| Extra time compiling | 60 s | 60,000,000 s |
| Time saved running | 1,000 s | 1,000 s |
| Net time saved | 940 s | −59,999,000 s |

I am adding up computation time here. Some of those jobs could run in parallel, and a compiler that recognized how similar the programs were might have a great deal of work it could reuse. If you have a good method for doing that, the rightmost column suddenly becomes an interesting research opportunity.

## How often do we get a second run?

There is a number implicit in the table that I think I would be more interested in than either of the two extremes. It takes sixty thousand runs to get back the extra minute. Give me a collection of programs and let me put a little mark beside each one that ever gets that far.

Suppose there are a thousand programs. Nine hundred and ninety-nine run exactly once. The last one is responsible for the remaining 999,001 executions. If I pick a program at random I am almost certain to regret compiling it for a minute. If I stop the machine at the beginning of a randomly chosen execution, I am almost certain to wish somebody had spent the minute on the program I see.

There is no contradiction in those two answers. They do give me different impressions of how important the expensive compiler is to the lab.

This example also makes me rather suspicious of a graph of time saved by the ideal strategy. It is easy for me to spend a minute on exactly one of the thousand programs now that I know how the experiment went. How did I recognize that program the first time I saw it?

I could wait to see whether a program gets a second execution. In the little collection I just made up this would be a remarkably effective indicator of several hundred thousand more to come. In a lab where everybody runs each piece of code once to see whether it works and once to get a result, it could be a remarkably expensive mistake.

![Run the same pivoting link again. Each trial can reuse the same description of the parts.](scenes/090-a.svg)

There is a nice technical problem in trying to infer how much use is left in a piece of code from what we have seen of it so far. The answer might involve the structure of a loop, the history of other work submitted by the same program or the progress of a search. It might come much more cheaply from the person who pressed the button. “I am trying to get this to compile” and “I am about to run this on every frame of a movie” give me different ideas about what to do with an extra minute.

## Why the lab had only one program

What would have made it difficult to see the opportunity in the first place?

Imagine we collected the original benchmark from a lab in which compilation actually did take a minute. Faced with that wait, I might write one fairly general program and give it a different set of parameters each time I wanted to try something. You could collect a year of perfectly accurate measurements from my machine and find an overwhelming preference for running the same executable many times.

Now give me a compiler that can start running a small program almost immediately. Some of the parameters may turn back into programs. An agent doing the experiments on my behalf might find it easier to generate another program than to understand the arguments of the first one.

Take an example from motion design. I have an implementation that lets me specify a point on a linkage, a few lengths and a range of angles. For a new arrangement of the same pieces, I change the lengths and run the calculation again. There is a fairly natural place for the boundary between a program and its inputs. The pieces and the way they are connected live in one. The values I would like to try live in the other.

Now let me change the way two of the pieces are connected. I could generalize the program. Give me a small language in which to describe a mechanism and I will write a program that knows what to do with every construction in that language. There is a considerable advantage to doing this. I can put checks in one place, compare results across constructions and tell other people what sorts of mechanisms I know how to handle.

![Now the upright shares a pivot with the horizontal strip. The connection itself has changed.](scenes/090-b.svg)

I could also generate a little piece of code that does the calculation for this particular arrangement. If I did that every time a person made a structural change in an editor, what used to be the time I could afford to spend once before a demonstration has become part of the time a person waits after moving a joint. If the calculation runs for every frame of a preview, I still have a reason to spend some time making it fast. I have an excellent reason to let the first few frames go by while I am doing it.

I would be surprised if a better compiler by itself made the second arrangement preferable. I have given up some of the economy of having a common language for mechanisms. I need a way to trust the code I generate. I may be able to keep most of the first computation and change only a small part of it. It is precisely the opportunity to ask where I want to put that boundary again that interests me.

## A measurement from the other side

There is a version of the benchmark I would like to collect before building the compiler. Find the places in the lab where people have gone to the trouble of keeping a program alive. Where do they have an elaborate way of specifying inputs? Where do they prepare a large collection of experiments before they get to see the first result? Ask what it would cost to change the computation in the middle.

Those are clues. The program may be kept alive because it takes an hour to load the data. The people who prepare all the experiments at once may be sensibly protecting themselves against the temptation to change the experiment after they have seen the first few results. I would be delighted if somebody told me either of those things before I went to work on the compiler.

I think I would learn the most from a fairly bad prototype. Take one of the things people would like to change frequently, make it inexpensive to do exactly that, and put the prototype back into somebody's hands. Do they start generating more programs? Do they ask for the ability to stop one early? Does the time spent preparing the data start to look intolerable? If the distribution of work changes quickly I have a particularly good reason to collect another trace.

I would keep the original workload to find out how much we helped people doing the work we observed. I would be a little wary of using it to decide how much further to take an idea. The operations we see very little of can include the ones we have done an exceptionally good job of discouraging.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: workload characterization, trace-driven evaluation, SPEC benchmark methodology, and studies of code-agent workloads. The change in workload is a forecast; verify it using traces if extending the article. Distinct from 04: focus on how workloads evolve after deployment.

</details>
