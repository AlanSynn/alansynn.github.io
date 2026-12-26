# The Module That Outlives Its Original Purpose

Take a little module that lets a program ask for the next frame of a video. A second project uses it for a camera. A third lets a user scrub backward through a recording. Suddenly a perfectly innocent word, *next*, needs a great deal of explanation.

Suppose the last frame I gave you carried a timestamp of ten seconds. You go away for a minute and ask me for another one.

| Where the picture comes from | What *next* might mean |
| --- | --- |
| Movie at 25 frames per second | 10.04 seconds |
| Live camera with a running clock | Near 70 seconds |
| Movie playing in reverse | 9.96 seconds |

As an engineer I am quite tempted to repair the interface. Add a direction, an optional time and a setting for whether to skip frames. I can keep all three projects running and avoid giving up a nice common piece of code.

Now imagine a fourth project. A person is doing an experiment with two cameras and needs a pair of frames taken as close together as possible. Calling *next* on both cameras as quickly as possible gives me two frames. How would I tell that person how close I got?

The little timestamp I introduced to explain the first three rows has become considerably more interesting than the method I was trying to save. When did the camera assign it? Do the two cameras agree about the time? If I have a minute of footage stored in memory, am I free to go back and choose a better pair?

The camera cannot generally supply the previous instant on demand. The file can wait while the viewer thinks. I would be happy to share the description of a frame between all three projects and give each a different way of asking for time. A failed attempt to reuse the entire module has told me exactly which half is worth keeping.

Actually, I would hesitate even over that half. For the movie player, a time measured from the beginning of the movie may be ideal. The fourth project has just given me a very good reason to ask whose clock a frame belongs to.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, history-of-science

Reading leads: David Parnas, On the Criteria To Be Used in Decomposing Systems into Modules (1972); information hiding and library evolution. Trace one actual module across distinct applications; avoid equating a stable API with universal applicability.

</details>
