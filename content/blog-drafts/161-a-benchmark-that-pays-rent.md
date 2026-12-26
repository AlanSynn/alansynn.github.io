# A Benchmark That Pays Rent

How would we recognize a benchmark that did its job extraordinarily well?

I suspect one sign would be that I could no longer use it to decide which model to buy.

Here is the arrangement I worry about. A group builds a test for a class of mistakes that used to embarrass every system in a field. Within a few years nearly every applicant to a job, contract or conference has a reason to run the test before submitting anything. The test has acquired a constituency. It has also acquired an odd sample of candidates.

A low score used to tell a buyer that these mistakes were common. A high score today might tell the buyer something much more specific. The seller checked.

I have a great deal of sympathy with the seller. Suppose I am applying for a job that requires me to make sure an animation can be played on a particular machine in a theater. You give me the machine and the film. The first thing I am going to do is play the film. If something is wrong at the end of the fourth minute I am going to spend an extraordinary amount of effort on that minute. I would be an odd person to hire if I deliberately refrained from looking at a problem I had every reason to expect on opening night.

There is a moment in the life of a successful research result when we would like people to behave exactly this way. For the first few years it takes considerable work to convince people that the fourth minute is a serious problem. A little later, going into production without checking it would be embarrassing. Then somebody has to remind us why we built the test in the first place.

## What a second test buys

Imagine a buyer of animation software testing whether a character's feet slide during a turn. A developer can fix every example on the buyer's reel by editing those clips. A better developer might repair a shared cause and improve the clips no one sent. Both deserve credit for the reel if the buyer is making exactly that film. Only one has a plausible case for next year's contract.

![Watch the stripe on the floor. The dancer’s planted foot slides away from it.](scenes/161-a.svg)

A second reel held in reserve helps for a while. As soon as its verdict influences who wins, there is a reason to learn what kinds of movement get into the reserve. Keeping the file secret does relatively little if the same curator has a stable taste for slow ballroom turns. A buyer about to make a film about children on ice has an excellent reason to hire a different curator.

| Reel | Who chooses the clips? | What would I decide? |
| --- | --- | --- |
| Released | First buyer | Can we deliver this film? |
| Held back | Same curator | Did fixes travel to more turns? |
| Next commission | New studio | Would I renew the contract? |

For the first decision, I actually want the developer to study every frame of the test and spend as much time on it as necessary. Think how perverse it would be to withhold the difficult scenes from the people I am paying to fix them. Somehow the moment we agree to use the same reel to judge scientific progress, this admirable behavior becomes a liability.

I keep thinking about who would pay that curator. Everybody has a private reason to get better at the existing test. Very few people can collect the full benefit of discovering that the test has stopped answering an important question. The discovery may even lower the value of a result they just paid to obtain.

Consider just one frame of the reel, a foot apparently sliding across the ground. I give it to two people and ask them what a better system ought to do. The first would pin the part of the sole in contact with the floor. The second wants to preserve the little slide. It is the first hint that the character has stepped on ice. If I commission another hundred versions of the first scene I can get a precise estimate of something quite beside the second person's point.

Now I have some work for the curator. Find me a piece of a film where a character walks onto a slippery surface without noticing, a little before the audience does. Decide which parts of the motion we can afford to lose in an automatic correction. Whoever does this well will have had to understand quite a bit of what the director is trying to do. I find it strange that it is so easy to imagine budgeting for another hundred runs of the optimizer and a little embarrassing to ask who is going to pay for that afternoon.

## A term in the contract

Suppose a group of buyers reserved a fraction of each evaluation contract for the production of a case on which the winning system and a credible alternative disagree. The case would have to come from work a member actually expects to commission. Ask an independent buyer which result they would accept before showing them the rankings. Publish the disputed case when the work permits it.

This arrangement has an obvious bias toward disagreement. Use it to discover missing requirements. Keep a separately sampled reel for estimating how often defects occur. Confusing the two would create a lovely new incentive to buy exotic failures by the dozen.

There is a fairly severe restriction I would put on the word *disagree*. Give the studio both clips and ask whether the difference would change a decision. Would somebody work late to fix one of them? Would the director have to give up a shot? I can imagine two clips that are far apart by every measure available to the computer and that an editor would happily use interchangeably for the two seconds before a cut. I can also imagine a barely visible slip that obliges somebody to go back and move the cut.

![The blade travels just as far. A new buyer making a skating film may want to keep the glide.](scenes/161-b.svg)

If every studio that joins the pool has to supply an answer to that question, we have begun to assemble a record of what a failure cost someone in the course of using the result. I might be willing to join simply for the chance to read that record.

## A buyer who benefits from being wrong

There is a peculiar danger in letting the winner pay directly for each new test. A company with a fast renderer would have a reason to commission a great many legitimate experiments involving exceptionally long scenes. The choice of what to investigate would then be one of the rewards for doing well on the previous investigation.

One alternative would give the next commission to a buyer whose experience was poorly predicted by the old rankings. Say the buyer purchased the winner, used both tools during a delivery crisis and finished the job with the runner-up. There are dull explanations. The staff knew the second program better. It happened to run on a spare machine. The buyer had misread the instructions. I would be interested in every one of them. A benchmark that advertises the quality of generated motion can reasonably set them aside. A benchmark that promises to tell a studio which tool to buy has considerably less freedom.

In the most satisfying case the buyer leaves with a narrower question and both developers leave with a new test. In the least satisfying case everybody gets a charming anecdote about a difficult Friday. I would judge the arrangement by what happens to the next buyer. Could they have recognized *before* signing the contract that their film resembled the unlucky one? If the new test cannot do that, it has yet to earn its keep.

One of the things I would keep in the old reel is the fourth minute. I would still ask every new version of the software to play it. It would be quite a loss if a test had to retain the power to separate the best researchers in the world in order for anybody to keep it running.

A mature benchmark might produce a new set of examples every year and a short list of questions it no longer has the authority to answer. I would happily pay to read the second document. It tells me what I still have to find out before I can trust the winner with my film.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** T. What the evaluator learns | **Candidate tags:** ai, computer-science, sociology-of-science

Institutional proposal based on a hypothetical procurement process. Selection for disagreement changes the sample. Neither prevalence nor buyer behavior is inferred from such cases.

</details>
