# Software Is a History of Decisions

Suppose a program waits before reading a newly arrived file. A comment says “required for the old importer.” The importer was replaced three years ago. Can I take the wait out?

My first instinct is to look for the change that introduced the delay. Perhaps somebody filed a bug report, attached a file that failed to load and explained how long the program had to wait. Suppose I find all three. I try the file on the current system and it opens immediately.

What have I learned from the experiment?

![In the original import the final name appears before the file is complete. A reader arriving between those events sees a partial file. Replaying with a completed file removes the interval.](figures/087.svg)

I have preserved the content of the file and thrown away the part of its history that made it fail. In fact, I could have run the same test against the original importer and come away with a perfectly good argument for removing the delay on the day it was introduced.

I want one more sentence. “The importer used to create the final filename before it finished writing.” Now I can ask a precise question of the new importer. Does the name appear only after the last byte is in place? The best comment in the old code may be the one that gives a future engineer a way to delete it.

## What the old program had learned

I have a little sympathy for the person who added the delay. Put yourself in their place. A person in another building occasionally gets half a picture. Whenever they call, you ask them to send you the file. You open it on your machine. A beautifully complete picture arrives every time.

![One copy has finished arriving. A viewer that opened the file halfway through is still showing half a landscape.](scenes/087-a.svg)

One afternoon somebody notices that closing the picture and opening it again usually works. There is now an inexpensive way for a person to get on with their job and a fairly useful piece of evidence for the engineer. What could possibly be different about the second time the program opens the same file?

I can think of several things worth investigating. The program might remember something from the first attempt that was unavailable before it. It might have loaded a library by the time the picture was opened again. Or the name might refer to a file that had a little more in it by then. I would hesitate to infer the third explanation just because somebody eventually put a wait in the program.

The nice thing about the last explanation is that it gives me a particular prediction. If I arrange for the importer to spend a long time writing the bottom of the picture after the top is already available, I should have a particularly good chance of seeing a picture of the sky without the ground. If I hold it there and ask the reader to open the picture again, the second attempt should have just as much trouble as the first.

At this point I have a use for a little of the historical record that I might otherwise have thrown away. Was the person who reported the problem working on very large pictures? Did somebody report a similar problem with an almost empty file that took a long time to arrive? It is particularly interesting to find an occasion on which the file size and the time it took to write it did not go together. It helps me distinguish two accounts that would have agreed about most of the files I had on my desk.

There is another possibility worth considering. If the new importer can still expose an unfinished file, the old delay may be a poor solution to a problem we still have. I would like to pause a test import just after the name appears and see what the reader does. If it eventually decides that enough time has passed and begins reading anyway, I have a fairly precise demonstration of what is wrong with the fix.

## How many importers do we have?

Suppose I can establish something satisfactory about the new program. It writes the whole picture under another name, finishes the work and then makes it available under the name the reader is watching. Under the conditions in our shop, observing the final name gives the reader a good reason to begin. I can take out the wait and have the pleasure of making every picture appear a little sooner.

Before I do, I would like to know who else can put a picture in that folder.

Perhaps somebody has a camera with a little program that lets them send a photograph directly there. Perhaps once a year we get a large collection of old pictures on a disk and a person working late on a Friday puts them in the same place. Nothing in the call from the program that reads the directory to the program that opens a file need mention either of those people. As far as this part of the software knows, a picture just arrived.

![The same picture can reach the folder by another route, straight from a camera.](scenes/087-b.svg)

It is possible that the person who wrote the comment was correct. An earlier importer gave us a reason to wait. By the time I came along the folder might have acquired a considerably more interesting life. I can make a good argument about the expiration of the original reason without knowing much about the present usefulness of the wait.

This is a rather enjoyable predicament for somebody interested in program analysis. I can start at the operation that reads the picture and follow the possible names backward through my program. If I can account for the ways a name enters the program, I may be in a good position to say where the wait can go away. One of those ways might be a directory I have to walk down the hall to understand.

## What would I leave in its place?

One answer is to keep the wait. We have lived with it for three years. If a person opens a picture every few hours, I would probably need a better reason than a little annoyance at an obsolete comment to spend a week replacing it. Now imagine a research program that reads the intermediate result after every step of an experiment and uses it to choose the next step. A delay introduced to give a photograph time to arrive can get expensive.

I would be tempted to give the experiment a different way to announce that a picture was ready. For a source that can give the reader that assurance I would like to act on it. For a folder that collects photographs from all over the building, I may have to find out how a person working there recognizes an incomplete file and what they would like the program to do when it finds one.

In either case I would like the next person to have at least one example in which a picture is present and incomplete. Let them decide how the program should handle it. We can discard an enormous amount of the history once we have a way to produce that situation deliberately.

What I find interesting here is how different this example is from a copy of an old bug. It may have to become part of the program that runs the tests. Somebody will have to decide when to begin writing, when to let the reader see the name, and how long to keep the writer waiting. I could give you a more faithful record of the failure with a dozen lines of new code than with the original photograph kept in perfect condition for the rest of my life.

I expect an agent given access to the history of a project to become good at finding the bug report, the discussion and the little file. I am interested in whether it would know which of those things to bring into the new test. The one I most want it to recover is an opportunity for something to go wrong.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, history-of-science

Reading leads: architectural decision records, software evolution, and design rationale. Develop a real code-history example from an accessible repository; do not invent an incident from the author's career.

</details>
