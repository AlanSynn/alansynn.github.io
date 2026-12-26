# The Most Difficult Part of an Ablation

There is a version of an experiment I would find very satisfying as an author and rather disappointing as a reader. I spend a year developing a method. I take my favorite part out. The result gets worse.

I know why I am pleased. A year of work has made a difference. But suppose someone wants to spend the next year building on the paper. Which part of my idea should they keep?

In computer science we often call an experiment in which we remove part of a system an *ablation*. For me the most difficult decision in an ablation is how good a system I am willing to build without my favorite idea.

## A system that needs both of its parts

Imagine a method for creating a three-dimensional object from a collection of observations. One component constructs an intermediate representation. Another component uses that representation to refine the object.

![An imagined reconstruction turns views of a cup into a rough shell. The handle appears only in the refined object.](scenes/098-a.svg)

Suppose the complete method performs very well. Removing the first component gives the second component a kind of input it was not designed to process. The resulting method performs worse. Removing the second component also hurts performance because the first component was not designed to produce the final result.

We now have evidence that both components matter to the system as implemented. We do not yet know whether the first component provides a particularly useful representation compared with other plausible representations. We also do not know whether a different arrangement could realize the same relationship with fewer components.

Those are different questions. One concerns the dependence of the complete system on its parts. Another concerns the merit of a proposed way of organizing the problem. An ablation designed to address the first question may tell us very little about the second.

If the claim is that the intermediate representation makes it easier to change a particular property, I would try to give the other method a way of changing it too. This makes the comparison harder to win. It also gives me a chance to find out whether the representation I spent a year on was necessary.

## The twenty points we gained

Take a smaller example in which the parts really are optional. Here are four invented scores for a task where higher is better. Read across each row to see what happens when we add A.

| Model | Without A | With A |
| --- | ---: | ---: |
| Without B | 70 | 72 |
| With B | 74 | 90 |

If we remove A from the complete system, the score decreases by 16 points. Removing B decreases it by 18 points. Both comparisons are accurate.

Now examine what happens when the other component is absent. Adding A to the system without B improves the score by two points. Adding B to the system without A improves the score by four points. The effect of either component is much larger when the other is present.

We can describe the interaction as a difference between two changes. The improvement from adding A with B present is 16 points. Without B it is two points. Their difference is 14 points. Equivalently, the total improvement from adding both components exceeds the sum of their individual improvements by 14 points.

In a real experiment, we would also want to understand the uncertainty of the observations. Training can be stochastic, and scores can vary with the chosen data or workload. One observation in each condition is not enough to estimate variability reliably. The numerical example establishes how the comparisons relate to one another. We still need the experiments.

The [NIST Engineering Statistics Handbook](https://itl.nist.gov/div898/handbook/pri/section3/pri333.htm) provides a useful introduction to factorial designs, in which factor settings are combined systematically. Its [discussion of experimental models](https://itl.nist.gov/div898/handbook/pri/section4/pri43.htm) also describes the treatment of interaction terms. The idea is valuable here because it gives us a language for distinguishing the effect of a component from the effect of a relationship among components.

It would be a mistake to require every systems or machine learning paper to test every possible combination. The number grows rapidly as more factors are introduced, and some combinations may not define meaningful systems. The example suggests a more modest principle. When we have a reason to believe that a particular interaction explains a result, we should consider a comparison that can reveal it.

Imagine having to divide those twenty points of improvement between two authors. Add A first and the ledger gives A two points and B eighteen. Reverse the order and it gives B four and A sixteen. Split the difference between the two histories and A gets nine, B eleven. The arithmetic is perfectly respectable, right down to the last point.

I have quietly introduced an assumption. Each history deserves equal weight. If B was already part of every system a customer owns, that customer has an excellent reason to care only about the sixteen points available from adding A. A person trying to decide what to buy and a committee trying to assign credit can read the same four cells correctly and walk away with different numbers.

## What should happen to the rest of the system?

Suppose we remove a component from a trained model. We can examine the behavior of the remaining model immediately. We could also retrain it after removing the component.

These operations answer different questions. The first can show how much the trained system currently relies on the component. The second can show whether a model built without that component can learn to perform the task under a specified training arrangement.

Sometimes the first question is precisely what we want to investigate. A component might provide information at inference time, and we want to know what happens when that information is unavailable. Retraining the whole system would produce a different object of study.

Sometimes the second question is more appropriate. If the complete system learned to distribute work among its components, it may be unreasonable to expect the remaining components to perform that work immediately after one has been removed. The comparison might reveal dependence without helping us assess the value of the proposed architecture relative to an alternative.

Retraining introduces other questions. Should we give the alternative the same number of training steps? The same compute? The same opportunities for tuning? An alternative may have a different way of using resources, and that difference can itself be part of the contribution.

There is a further distinction between comparing architectures and comparing the best procedures a team could develop around them. Giving both versions the same tuning budget makes one comparison intelligible. Allowing each version to use the training strategy suited to it makes another comparison intelligible. A paper should explain which conclusion its intervention is intended to support.

## What would persuade me to give up my own explanation?

Imagine that a paper proposes a representation of motion in which path and timing can be changed separately. The authors believe this is useful because an artist may want to preserve the spatial shape of a motion while developing a different expressive rhythm.

I could spend the afternoon trying to change the timing of a gesture in an editor that gives me no way to change anything at all. My failure would be very poor evidence for the particular value of separating path and timing.

Give me an editor in which I can move a keyframe in time and also accidentally move it in space. Give me another in which I can lock the path. Play back the results. Did the shape survive? How many times did I have to repair a movement I had already decided to keep?

![Two puppets lift their hands. Slowing the rise on the right has also made it higher. Which change did the animator ask for?](scenes/098-b.svg)

Now let me draw a new gesture. I might find that I *want* to lift the hand a little higher when it moves more slowly. A system that does exceptionally well at my first task might make this second change unnecessarily difficult.

There is a distinction here that I care about as a researcher working on motion. I may have a good reason to establish that a property can be held fixed. If I want to argue that this is what makes a tool useful to an artist, the artist has to have an opportunity to want something else.

## The row I care about

As it becomes easier for agents to implement alternative systems and run evaluations, we may see ablation tables with many more rows. That could be a welcome change. Researchers could examine interactions and alternatives that were previously too costly to investigate.

There is also a risk in searching many comparisons and selecting those that tell the most convincing story. A result discovered through exploration can be important, but the evidence should reflect the process through which it was found. A later investigation may be needed to establish that the relationship holds beyond the observations that suggested it.

Of all the rows we might add, I keep coming back to the one in which someone made a serious attempt to be successful without my idea. Suppose they succeeded. If both editors now preserve a path beautifully, I have lost a reason to recommend my particular implementation. I may have learned something more useful about what the next editor ought to let a person do.

I would still be disappointed. There is a year of my life in that implementation. But that is also why I would like to know before I spend another one.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** M. Research as a practice | **Candidate tags:** computer-science, philosophy-of-science

- NIST Engineering Statistics Handbook §5.3.3.3, [Full factorial designs](https://itl.nist.gov/div898/handbook/pri/section3/pri333.htm), and §5.4.3, [How to model DOE data](https://itl.nist.gov/div898/handbook/pri/section4/pri43.htm), relevant passages inspected. These support the general description of factorial settings and interactions, not a universal prescription for model ablations.
- Four scores are invented, not experimental results. Arithmetic checked: (90−74)−(72−70)=14; equivalent (90−70)−[(72−70)+(74−70)]=14. The scale matters to the interaction interpretation; no significance inference.
- Allocating the twenty-point gain equally across the two orders gives A (2 + 16)/2 = 9 and B (18 + 4)/2 = 11. Equal weighting is a choice in the example.
- The motion-authoring experiment and model cases are hypothetical. A later empirical illustration may use an actual published ablation after confirming its claim and conditions, but no fabricated paper is introduced here.
- Distinct from 04 (comparison contract), 43 (explanatory disagreement), and 102 (method boundaries). Author approval and independent human reading remain pending.

</details>
