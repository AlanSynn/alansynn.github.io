# The User Who Should Not Become a Requirement

Imagine a person who keeps a second calendar because they do not want coworkers to know how uncertain a plan still is. I can turn that observation into a requirement for a tentative status and add it by Friday.

![A tentative trip stays in the second planner. The calendar everyone can see stays unchanged.](scenes/024-a.svg)

The person might have wanted the freedom to think about a trip without having to announce that they were thinking about one. “Tentative” is an excellent description of the plan and quite a consequential disclosure. What I learned about the calendar might be a reason to leave one part of their working life entirely outside my product.

I find this mistake particularly easy to imagine making myself. Being able to build a system gives me a fairly strong incentive to understand a person's behavior as an account of the system I ought to build. I can even describe that as listening to the person.

## When understanding is expected to produce a feature

In his 2006 CHI paper, [Implications for Design](https://www.pauldourish.com/publications/2006/implications-chi2006.pdf), Paul Dourish examines the expectation that ethnographic studies in HCI should produce recommendations for designing systems. He argues that judging ethnographic work mainly by the requirements it provides can fail to recognize the kind of knowledge such an investigation produces.

It is easy to understand how the expectation developed. HCI involves the creation of technology. We study people's activities partly because we want to understand how a tool could be useful to them. A design implication can give a reader a concrete way to see the connection between the study and a possible technological contribution.

The difficulty lies in treating that connection as the main evidence that the inquiry was valuable. An ethnography can change our understanding of an activity, including the categories through which we understand it. That change may matter to the design of many systems. It may also give us a reason to question the project through which the study was originally motivated.

## The person who didn't get an hour

Imagine a shared workshop with a schedule for using its equipment. Members often exchange reserved periods. One gives up time to help a beginner, another accommodates a member who needs to finish a project. An efficient scheduling tool might make those exchanges easier. Before building it, I would like to understand what the existing exchanges do for the people involved. They may be occasions through which members recognize one another's circumstances and maintain a relationship. A system that changes the exchanges could change more of the practice than the schedule.

![A slot on Thursday changes hands. The person giving it away stays to help at the bench.](scenes/024-b.svg)

Here are some entries missing from my hypothetical workshop's scheduling database. All three yield the same record. A member with a reservation for Thursday gives it to another member.

| Why Thursday changed hands | What to look for next |
| --- | --- |
| A favor among friends | Does the favor come back? |
| A senior member insisted | Can a newcomer say no? |
| A lesson for a beginner | Who was there on Thursday? |

It would be a fairly serious mistake to design all three workshops around my rather appealing story about relationships. The person I would be particularly interested in finding is the beginner who wanted to use the machine and never managed to get an hour on it. An extraordinarily detailed account of how the regular members help one another can be right about all of them and wrong about the workshop.

## The person we met and the person in the specification

A requirement often expresses something a system should allow, prevent, or accomplish. This makes it useful in coordinating work. Several people can build different parts of a system while sharing an understanding of what those parts are expected to do.

Moving from an observation of a person's life to a requirement involves a choice about what the observation means. Suppose we discover that members of the workshop sometimes prefer not to tell others why they need access to the equipment. A requirement might say that they should be able to make a request anonymously.

That could be useful. It could also be too quick a conclusion. Some of the people may want to share their reasons with one particular person rather than with the whole group. Others might want to participate in a system in which certain reasons can be considered openly. The design depends on what they regard as a legitimate way to decide who gets access.

An account of the practice can preserve these different positions. A list of requirements may need to select among them or establish a way for them to coexist. The list is therefore a result of a further design decision. We should be able to tell the difference between what the inquiry established and the choice a designer made on the basis of it.

That distinction is helpful when evaluating a paper. A finding can be analytically interesting even if I disagree with the design recommendation that follows from it. Perhaps the authors have identified an important feature of a practice and chosen one way to respond. Other researchers may develop a different response that follows from the same understanding.

## What changes when implementing the features becomes cheap?

A team can already use language models to help summarize interviews and develop candidate designs. As the ability to generate software improves, it will be increasingly feasible to turn those designs into working prototypes. We could gather many proposed requirements, produce several versions of a system, and investigate how well they perform.

I welcome much of this capability. It could give small research teams a way to investigate design possibilities they previously could not afford to realize. It could also help people affected by a system examine more alternatives before deciding how the system should work.

At the same time, a quick movement from an account of people's lives to a working design can conceal a misunderstanding. The scheduling system might be remarkably easy to use while changing a relationship that mattered to the members of the workshop. A set of positive usability results may give the project little reason to return to its original interpretation of the practice.

I expect AI to participate in both activities. It may become very good at analyzing accounts, suggesting interpretations, and helping researchers examine alternative explanations. I do not see the future of qualitative research as a matter of protecting a particular procedure from automation. I see an opportunity to reconsider what kind of knowledge the procedure is trying to produce.

## What a good qualitative finding owes its reader

An ethnographic or qualitative account should be open to criticism. The author needs to explain the circumstances of the inquiry, the observations that led to an interpretation, and the reasons that other interpretations are less useful or remain possible. A claim about a particular group should not quietly become a claim about everyone who performs a similar activity.

We can ask difficult questions about such a contribution without requiring it to produce a list of features. Does the account help us understand something that was previously difficult to recognize? Does it explain how the different parts of a practice are related? Can we see the distinction the authors want us to notice in the material they present? What would make us reconsider their interpretation?

I could ask the authors of the workshop study what they would build. I could also ask how they found out who counted as a member, and whether there was anyone whose absence from the calendar changed their account of the place. I think I would learn considerably more about the quality of their research from the second answer.

There is a pleasing symmetry to these two calendars. In one case somebody deliberately kept a part of their life out of the record. In the other, someone may have wanted very much to get in. I would be reluctant to insist on a more complete calendar until I knew which person I was talking to.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** Long-form editorial manuscript | **Theme:** HCI, institutions, and value | **Candidate tags:** participatory-design, philosophy-of-science, sociology-of-science

Checked Dourish, CHI 2006, first-page abstract and introduction (author-hosted PDF and page image): critique of design implications as the dominant criterion for ethnographic contribution. All workshop cases are hypothetical and no field study is claimed. The distinction among observation, interpretation and design decision is an editorial development. Unlike 19, focus on evaluating the knowledge produced by inquiry. An extensive ethnographic example could strengthen a later version, but is not represented as already observed.

Editorial status: source-checked at the level stated above; author approval, independent human reading, and publication conversion remain pending.

</details>
