# A Thousand Correct Answers to the Wrong Pairing

I can make a perfect forecast of the number of students who will need help in each subject and still get every invitation to tutoring wrong. There are two students, Mina and Jo, and two exercises, drawing and assembly. Each student struggles with one exercise. Each exercise troubles one student.

![Predictions fill one diagonal of the grid. Actual needs fill the other. Every row and every column still contains one dot.](figures/162.svg)

An AI assistant gets all four totals right. It says Mina needs help with drawing and Jo with assembly. In fact Mina needs help with assembly and Jo with drawing.

A school that used the predictions to reserve an hour with each specialist has done well. A school that used them to send the invitations has sent every child to the wrong room.

There is nothing subtle about the arithmetic. That is what makes it useful. Increasing the number of students to a thousand, in five hundred copies of this little arrangement, leaves the problem intact. Reporting the totals by exercise *and* by student gives two independent-looking reasons to believe the assistant. Neither tells us which child goes to which room.

What bothers me is how reasonable the next request would sound in a meeting. The school has already paid for the model. It has an estimate for each child. Sending out invitations takes a considerable amount of somebody's time. Why waste the part of the output we have already computed?

In fact I could throw away the names, fill the two seats by drawing lots, and improve on the invitations in my example half the time. Retaining the names gives the forecast a specificity it has done absolutely nothing to earn.

The usual repair is to keep the individual predictions attached to their outcomes. But suppose the school cannot retain those records, or has a good reason to avoid making a permanent file of each child's difficulties. Then the most attractive engineering solution may be to narrow the decision. Let the software reserve the hours. Let the children choose a room, with help from someone who knows them.

I like this example because there is no need to declare the model good or bad in general. The interesting error occurred when someone took a perfectly adequate purchasing forecast and gave it permission to address envelopes.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** T. What the evaluator learns | **Candidate tags:** ai, philosophy-of-science

Constructed two-by-two reversal with one difficulty per row and column. The thousand-student version repeats that arrangement analytically. No school, student or measured prediction is described.

</details>
