# A Small System Can Be a Better System

Take a laptop with a copy of a lesson to a school where the network is down for the afternoon. A local program can start immediately. The class cannot reach a service that needs a live connection. Now imagine that an error in the lesson needs to be corrected on fifty machines before tomorrow morning.

There is a version of this argument that leads quickly to a recommendation. Run the application locally, keep a copy of the lesson on each machine and update it from a central service whenever the network is available. I find that a reasonable design.

On Tuesday morning I walk into the classroom. Which lesson am I about to teach?

| Machine | Last connection | What opens |
| --- | --- | --- |
| Teacher's desk | This morning | Revised lesson |
| Student's desk | Monday afternoon | Original lesson |
| Spare laptop | Last month | An earlier unit |

The network may have been available for most of the night. The machines may have been turned off. We have made it easier to get through Monday afternoon for the teacher and introduced an interesting problem at the beginning of the next school day.

## The smallest system I can draw

I can make a very small version of this application. Give the teacher a folder. Put a lesson in it. Give each student a way to open a lesson from a file. On Monday morning the teacher can give copies to all the students.

The parts of this arrangement that I can implement in an afternoon are attractive to me. I suspect I would be considerably less enthusiastic about the part where fifty people come to my desk for a copy of a file.

Now put yourself in a different classroom. There are six students, they are sitting around a table, and the teacher brings a little pile of cards to every class. On each card there is a drawing to scan with the camera on the laptop. The students can pass the cards around. They can sort them, put two beside one another and take a card home. If the lesson is about how a group of shapes go together, passing the cards around might be exactly what the teacher had in mind.

![A child slides a second shape across the table. Passing the lesson around can be part of the lesson.](scenes/093-a.svg)

I am interested in how quickly my account of the cost of distributing a lesson changed. I have some good reasons to like a system in which a teacher never has to get up from their desk to make sure everybody gets the same piece of information. I can also think of an entire lesson in which I would be disappointed to have achieved that goal.

This is an easy example in which to give a facile answer about designing for different classrooms. I find the question more difficult if I tell you that the teacher is the same person, that it is the same group of students working together in one room in the morning and in small groups in the afternoon, and that they would like a single system they can learn to use once.

## Where did the complexity go?

We can examine the size of a system through the obligations it creates. How many components have to remain available? Which relationships need to be understood before making a change? Who can repair the system when its original author is no longer present? A smaller implementation may reduce those obligations, although small code alone does not guarantee simple behavior.

I would try describing the morning without using the names of any of the components. Somebody notices that three students have an older version of the lesson. Find the current version. Decide whether the difference matters. Bring it to the three desks. Make sure that nobody has lost an answer they have already written.

I have a strong suspicion that the last sentence would occupy most of my time as a programmer. It would be easy to decide that the unit of distribution was a lesson, put a place for the student to write directly in it, and replace the entire file when there was a change to a question. I could bring one beautifully consistent lesson to every desk in the room at the price of a morning's work.

Keep the answers separately. There is a considerable attraction to that solution. Now edit the second question and move it to the end of the lesson. Does the second answer go with it? If I have put a new question in exactly the same place on the page, do I want the person reading it to see an answer they wrote to a different question? If I keep the old question beside their answer, what shall I tell the teacher who would like to know how many people got the question right?

These are good problems. Some of them would make interesting research. I have a particular reason for bringing them up in a discussion of the size of a system. They are problems I acquired the instant I made a decision to let people edit a lesson after it was distributed and to keep the work students had already done in it. I could inherit every one of them in a program that fits in a single file.

For this school I would be tempted to start with something small. Put the same short title and revision number at the top of every lesson. Give the teacher a way to bring a copy to a machine that missed the update. If the revision corrected an error in a diagram, it might be enough to put the corrected diagram on the board. If it changed the questions in an exercise, we may need to wait.

![Both laptops can open the lesson offline. Only the teacher’s copy shows the new circle.](scenes/093-b.svg)

There is a version of this proposal in which the lesson that went home with a student on Monday stays exactly as it was. I can send a correction with a name that refers to that particular lesson. We have a little record of what somebody was actually asked to do and what they did with the question. A student who has done some beautiful reasoning from a mistaken premise in the original question might have an excellent use for such a record.

I could still make a poor choice of what to leave to the teacher. A pile of corrections with a little note explaining which sheet each one goes with might be manageable on Tuesday and an impossibility by the end of the term. I would want to see what happens the second and third times the students come back to an exercise. What do we have to send along with them to let them begin where they left off?

## The system I would be willing to leave

I expect an agent to make quick work of adding a service that lists the revision in use on every machine. I would be interested in how it describes the lesson on a laptop it last heard from on Monday.

I would ask the person offering us that service to come to the school without the computer on which they built it. Sit down at a student's desk with the teacher and a copy of Monday's work. Which of the things you need in order to make sense of it do you have to go back to the lab to get?

It is possible that I would accept a considerable amount of additional software in exchange for a better answer to this question. A system that lets somebody who has never met me take the lesson, look at what happened and restore a child's work could be doing the very thing for which we bothered to build a computer system. There is a much less attractive version in which I can do all three from a screen in my lab and have given the teacher an excellent way of asking me to do them.

I think a good little system has a chance of surviving the departure of its most enthusiastic engineer. The files are something another person can recognize. A change a teacher expects to be able to make does about what they expect. On a bad morning there are a small number of places to look for what went wrong, and the people in the building can look in them. This is a fairly ambitious description of a small piece of software.

What I would like to know about the proposed architecture is how much of it the teacher has to understand in order to begin a class. I can make the diagram of my system very small indeed by leaving the teacher out of it.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, ethics

Reading leads: end-to-end arguments in system design, software complexity, operational simplicity, and local-first software. Compare actual lifecycle obligations rather than asserting that small or local systems are always preferable.

</details>
