# The Workload That the Benchmark Forgot

Would you spend a minute compiling a program to save a millisecond every time you run it?

If I am going to run the same program a million times, I buy a thousand seconds for the price of sixty. Now let a research agent generate a million small programs and run each one once. Both workloads contain a million executions. Only the first can afford to spend a minute compiling each program in the hope of saving a millisecond on each run.

| A million executions | One program | A million programs |
| --- | --- | --- |
| Extra time compiling | 60 s | 60,000,000 s |
| Time saved running | 1,000 s | 1,000 s |
| Net time saved | 940 s | −59,999,000 s |

I am adding up computation time here. Some of those jobs could run in parallel, and a compiler that recognized how similar the programs were might have a great deal of work it could reuse. If you have a good method for doing that, the rightmost column suddenly becomes a rather interesting research opportunity.

What would have made it difficult to see the opportunity in the first place?

Imagine we collected the original benchmark from a lab in which compilation actually did take a minute. Faced with that wait, I might write one fairly general program and give it a different set of parameters each time I wanted to try something. You could collect a year of perfectly accurate measurements from my machine and find an overwhelming preference for running the same executable many times.

Now give me a compiler that can start running a small program almost immediately. Some of the parameters may turn back into programs. An agent doing the experiments on my behalf might find it easier to generate another program than to understand the arguments of the first one.

I would keep the original workload to find out how much we helped people doing the work we observed. I would be a little wary of using it to decide how much further to take an idea. The operations we see very little of can include the ones we have done an exceptionally good job of discouraging.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: workload characterization, trace-driven evaluation, SPEC benchmark methodology, and studies of code-agent workloads. The change in workload is a forecast; verify it using traces if extending the article. Distinct from 04: focus on how workloads evolve after deployment.

</details>
