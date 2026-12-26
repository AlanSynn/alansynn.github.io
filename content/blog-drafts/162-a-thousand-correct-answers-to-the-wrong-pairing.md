# A Thousand Correct Answers to the Wrong Pairing

I can make a perfect forecast of the number of students who will need help in each subject and still get every invitation to tutoring wrong. There are two students, Mina and Jo, and two exercises, drawing and assembly. Each student struggles with one exercise. Each exercise troubles one student.

![Predictions fill one diagonal of the grid. Actual needs fill the other. Every row and every column still contains one dot.](figures/162.svg)

An AI assistant gets all four totals right. It says Mina needs help with drawing and Jo with assembly. In fact Mina needs help with assembly and Jo with drawing.

A school that used the predictions to reserve an hour with each specialist has done well. A school that used them to send the invitations has sent every child to the wrong room.

There is nothing subtle about the arithmetic. That is what makes it useful. Increasing the number of students to a thousand, in five hundred copies of this little arrangement, leaves the problem intact. Reporting the totals by exercise *and* by student gives two independent-looking reasons to believe the assistant. Neither tells us which child goes to which room.

![Two invitations go out. Mina is sent to drawing, Jo to assembly.](scenes/162-a.svg)

## How much can a school tell from its records?

Imagine the school keeps excellent records. The drawing teacher signs a sheet giving the number of students who needed help. The assembly teacher does the same. The homeroom teacher knows how many sessions each child needed. The developer has the invitations. At the end of the year everybody is willing to sit down together and work out how many invitations were right.

Take a piece of paper and cover the four dots on the right side of the drawing. Give yourself the totals I just described. Fill in a dot for Mina in the first column. Now there is only one way to finish the puzzle. Start again, put Mina in the other column and finish it a second time. You have two complete accounts of the year, each fully consistent with the records. In one of them the invitations were perfect.

There is a modest piece of good news. For this particular arrangement, ask *one* of the specialists whether Mina needed their help. A single answer settles the whole question. To me that is a good demonstration of how much somebody can sometimes learn about Jo by asking a question about Mina. I would be a little careful about promising Jo that all we ever tell anybody about her is a total.

If I were the developer trying to persuade a school to give me better records, I would like to believe I had an especially good reason to ask. Improving the assignment of children to teachers seems like a worthy use of this information. As the person responsible for Jo, I might want a fairly good account of who will have access to those four pieces of paper five years from now.

## A feature we have already paid for

What bothers me is how reasonable the next request would sound in a meeting. The school has already paid for the model. It has an estimate for each child. Sending out invitations takes a considerable amount of somebody's time. Why waste the part of the output we have already computed?

In fact I could throw away the names, fill the two seats by drawing lots, and improve on the invitations in my example half the time. Retaining the names gives the forecast a specificity it has done absolutely nothing to earn.

Suppose I have convinced everybody to keep an extra record for a month. I go through the invitations and look up the names of the children who attended. I find Mina in the drawing room. Jo went to assembly. I congratulate myself on the accuracy of the software.

What did I just measure?

It is possible that the children went where we sent them. If Mina needed help putting something together, she might spend the hour waiting politely for the drawing teacher to get around to her problem. She might also learn a great deal about drawing. At four o'clock the teacher could quite honestly tell us the session went well. I have acquired an excellent account of a meeting and very little evidence about the forecast I used to arrange it.

I would want to know how the school made the picture on the right. In the story I gave myself the privilege of knowing which exercise each child found difficult before the invitation arrived. In a classroom that question might require looking at the work they were doing just before the invitation. A child can need help on Tuesday, work something out with a friend on Wednesday and look capable by the time an adult arrives on Thursday.

If we asked the two teachers to look at samples of work before they saw the invitations, I might be willing to compare their judgments with the four dots. They could still disagree, and their judgments would be one account of need. But now imagine that Mina has written a question in the margin of her sketch and both teachers missed it. I would like the child to have a chance to show us the margin before three adults and a computer decide they have reached agreement.

![Match the invitations to the students who need them. Both tutors still have one student each.](scenes/162-b.svg)

I began by hoping to correct a bad match in a table. I have ended up with a reason to put the unfinished object on the desk between the child and the teacher. It is capable of giving each of them a reason to change the question they were about to ask the other one.

## An hour with a teacher

The usual repair is to keep the individual predictions attached to their outcomes. But suppose the school cannot retain those records, or has a good reason to avoid making a permanent file of each child's difficulties. Then the most attractive engineering solution may be to narrow the decision. Let the software reserve the hours. Let the children choose a room, with help from someone who knows them.

There is an objection to this solution that I take seriously. Asking for help can be a difficult thing for a child to do. A teacher who quietly arranges a little time together can do something valuable that I would lose by replacing every invitation with a sign-up sheet.

Imagine sending a different message to both children. Tell them the two teachers are free, give them a little time to take out their work, and let somebody visit them before they decide where to go. There is now an occasion to discover that Mina is trying to draw an assembly she cannot put together, a problem to which my two rooms have a rather arbitrary relationship. I might want the two teachers to come over at the same time.

I find that a useful place to stop thinking about how to improve the four estimates. The school had to make a decision weeks ago about how many people to have in the building. The person walking past Mina's desk can make a different decision a minute before the lesson. There is no particular reason the first decision should have to settle the second, even if I can get a computer to print both on a single sheet of paper.

I like this example because there is no need to declare the model good or bad in general. The interesting error occurred when someone took a perfectly adequate purchasing forecast and gave it permission to address envelopes.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** T. What the evaluator learns | **Candidate tags:** ai, philosophy-of-science

Constructed two-by-two reversal with one difficulty per row and column. The thousand-student version repeats that arrangement analytically. No school, student or measured prediction is described.

</details>
