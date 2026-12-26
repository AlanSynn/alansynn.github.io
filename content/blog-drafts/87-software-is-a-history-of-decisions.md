# Software Is a History of Decisions

Suppose a program waits before reading a newly arrived file. A comment says “required for the old importer.” The importer was replaced three years ago. Can I take the wait out?

My first instinct is to look for the change that introduced the delay. Perhaps somebody filed a bug report, attached a file that failed to load and explained how long the program had to wait. Suppose I find all three. I try the file on the current system and it opens immediately.

What have I learned from the experiment?

![In the original import the final name appears before the file is complete. A reader arriving between those events sees a partial file. Replaying with a completed file removes the interval.](figures/087.svg)

I have preserved the content of the file and thrown away the part of its history that made it fail. In fact, I could have run the same test against the original importer and come away with a perfectly good argument for removing the delay on the day it was introduced.

I want one more sentence. “The importer used to create the final filename before it finished writing.” Now I can ask a precise question of the new importer. Does the name appear only after the last byte is in place? The best comment in the old code may be the one that gives a future engineer a way to delete it.

There is another possibility worth considering. If the new importer can still expose an unfinished file, the old delay may be a rather poor solution to a problem we still have. I would like to pause a test import just after the name appears and see what the reader does. If it eventually decides that enough time has passed and begins reading anyway, I have a fairly precise demonstration of what is wrong with the fix.

I expect an agent given access to the history of a project to become very good at finding the bug report, the discussion and the little file. I am interested in whether it would know which of those things to bring into the new test. The one I most want it to recover is an opportunity for something to go wrong.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, history-of-science

Reading leads: architectural decision records, software evolution, and design rationale. Develop a real code-history example from an accessible repository; do not invent an incident from the author's career.

</details>
