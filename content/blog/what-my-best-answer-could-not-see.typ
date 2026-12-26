#import "/content/blog.typ": *
#import "/src/3rd_party/mathyml/lib.typ" as mathyml
#import mathyml.prelude: *

#show: main.with(
  title: "What My Best Answer Could Not See",
  desc: "A designer can understand every person in the room and still lack the authority to decide which of them should carry a new responsibility.",
  date: "2026-07-16",
  updatedDate: "2026-12-26",
  tags: ("participatory-design", "humility", "ethics"),
)

Among the many ways I understand myself, I have long seen myself as a system builder.
I am used to breaking problems into smaller parts, comparing possible approaches, and looking for the best answer under a given set of constraints. Which method is faster? Which one is more accurate? Which architecture is more reliable when something goes wrong?

This way of thinking has shaped how I work as both an engineer and a researcher. It is useful, and I still trust it. But without noticing, I also brought the same habit into human problems. I assumed that if I observed a situation carefully enough, it would eventually become clear. There would be better answers and worse answers. If I had not found the right one, I probably had not understood the problem well enough.
I wanted to be able to say: this is good, and that is bad.

Participatory Design was not a single turning point for me. But after working on a few PD research projects, I began to notice that the world did not always fit so neatly into this way of thinking.

= What PD made visible

Participatory Design, or PD, is a way of designing with the people who will live with the consequences of a system.

At first, I approached PD much as I approached engineering. I saw it as another way to find a better answer. I could speak with people, discover needs I had missed, and improve the design. More perspectives would give me a more complete picture, and a more complete picture would lead to a better solution.

Instead, the picture became more complicated.

A feature that looked helpful to me created more work for someone else. Giving one person more freedom placed more responsibility on another. A rule meant to protect someone also narrowed that person's choices, even when those choices involved real risk.

Here is an imaginary design problem that explains why this stayed with me. Two people share the care of a relative. One of them usually visits in the evening. They want a way to let the other know that the visit happened. I could put a button on a phone that says “I'm here.”

It takes a second to press. At first I would probably have worried about the person making the visit. Would they remember? Could I spare them even that second by detecting their arrival?

#scene("what-my-best-answer-could-not-see/check-in.svg")[Here is the whole interaction I thought I was designing.]

Now try being the person at the other end of the message. It is nine in the evening. You have received a message every day for two weeks. Tonight there is nothing. How late can you go to bed without calling?

I have given someone an evening shift. I could do it without writing a single line of code about shifts and without asking that person to take one. All I had to do was make a message regular enough for its absence to mean something.

The visitor might want the reassurance of knowing someone else will notice. The relative might want an evening alone without having to explain it. The person watching the phone might be quite willing to help on some nights. I could understand all three positions perfectly and still have no special authority to volunteer any of them.

From the outside, hesitation can look like indecision. Sometimes that criticism is fair. Waiting can cause harm, and eventually someone may have to decide.

But hesitation is not always a lack of courage.
Sometimes a person pauses because they do not want to abandon either side. They want to protect someone, but they are afraid that doing so will hurt someone else. What looks like indecision from a distance may be a moment of care seen up close.

A good intention does not make a decision right. Yet I have become slower to reduce hesitation to weakness.
Before asking why someone failed to decide quickly, I try to ask what they were trying not to lose.

= What my answer could not see

I used to think that a missing requirement was a piece of information I needed to collect. In this example I can collect a preference for an alert from every person involved and still know very little about the arrangement I am proposing.

Ask each person separately whether an alert would be useful. Then ask them together who should make the call at nine, who can say they are off duty, and what the others can count on during that time. The second conversation gives people a chance to make a commitment, decline one, or invent a different way of looking after each other. A more accurate prediction of the answers to the first question cannot do that work for them.

A person's actions carry more than the action itself. They also carry the responsibilities that person held, the risks they could see, the information they did not have, and the choices that were actually available to them.

Most of the time, we see only one scene.
But a person is larger than a single scene. One decision cannot explain an entire life.

The answers people brought into PD sessions were often different from the one I had imagined. It was not because they had misunderstood the problem. They could see things I could not, and they were responsible for things I did not have to carry.

I was thinking about whether the system worked well. A person in the field was thinking about what would happen when it failed. One person cared most about the freedom to choose. Another was thinking about who might be harmed by that choice.

Each position made sense on its own.
Everyone was describing a kind of best answer, but those answers did not always fit together. I had thought of “the best” as a single point, the answer we would reach after enough analysis. PD showed me that people can act carefully and generously, yet still arrive at incompatible conclusions.

My task was not always to lead everyone toward the answer I had already found.
Sometimes my task was to ask what my answer had failed to see.

= What a prototype lets us disagree about

This idea is not new to Participatory Design. A simple principle runs through its history:

#blockquote[
“Those affected by a design should have a say in the design process.”
]

The point is not that everyone must eventually agree. Early PD treated participation as more than feedback, and conflict as more than a failure to communicate. People affected by a system were meant to help shape it, even when their needs did not neatly align.
#footnote[
Pelle Ehn, “Participation in Design Things,” 2008.
#link("https://www.diva-portal.org/smash/get/diva2%3A1408103/FULLTEXT01.pdf")[PDF]
]

In early projects such as UTOPIA, workers did not participate only by reviewing a finished system. They worked with researchers through mock-ups and prototypes, using concrete objects to discuss how technology might change their skills, responsibilities, and daily work.
#footnote[
See the retrospective account of the UTOPIA project:
#link("https://www.lri.fr/~mbl/ENS/DEA-IHM/papers/Utopia.pdf")[“UTOPIA: Participatory Design from Scandinavia to the World”].
]

A prototype, in this sense, is not only a small version of an answer. It can also make disagreement visible.
Safety, autonomy, efficiency, and care are easy to support in the abstract. Once they become part of a workflow or interface, they begin to collide. More safety may require more monitoring. More autonomy may require accepting more risk.

When these conflicts appear, PD has not necessarily failed. It may mean that people and consequences that were previously invisible have finally entered the room.

For me, PD is not a method for making everyone happy. It is a practice of trying not to erase people while making a decision.

= The first evening without a message

There is one small change I would make to the way I present this prototype. I would bring two phones. On the first I would show the button. On the second I would show an empty screen and ask the people in the room to play out the rest of the evening.

#scene("what-my-best-answer-could-not-see/waiting.svg")[On this phone, what time does the absence of a message begin to mean something?]

Suppose everyone agrees on a schedule. A month later the same person has covered every evening, including the ones they had reserved for themselves. Perhaps they chose to. Perhaps the person who was supposed to replace them never learned how. Perhaps they discovered that saying no once had a cost that agreeing to the schedule never did.

I would want that month to count as part of the design process. Someone who agreed in good faith should be able to come back with a reason they could only have learned by living with the arrangement. As a designer I can make that easier or harder. I can put a permanent name in a settings screen. I can also ask when an agreement expires and who will check that it still works.

I still have an engineer's affection for removing a step from a process. An automatic arrival message is a lovely solution to the problem of someone forgetting to press a button. What unsettles me is how long I could have spent making that solution reliable before asking who had to stay awake.

I will never understand another person's life completely. I can still change the question I ask when I show them what I have built. I used to want to know whether they could use it. Now I also want to know what they would have to keep doing, every night, if it worked.
