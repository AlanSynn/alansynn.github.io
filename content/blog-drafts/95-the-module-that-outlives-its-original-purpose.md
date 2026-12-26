# The Module That Outlives Its Original Purpose

Take a little module that lets a program ask for the next frame of a video. A second project uses it for a camera. A third lets a user scrub backward through a recording. Suddenly a perfectly innocent word, *next*, needs a great deal of explanation.

Suppose the last frame I gave you carried a timestamp of ten seconds. You go away for a minute and ask me for another one.

| Where the picture comes from | What *next* might mean |
| --- | --- |
| Movie at 25 frames per second | 10.04 seconds |
| Live camera with a running clock | Near 70 seconds |
| Movie playing in reverse | 9.96 seconds |

## How much of the minute may I throw away?

Let the camera run at twenty-five frames a second too. On your return, I can give you the first picture you missed, the last one I received, or an apologetic message about the size of the buffer. If I have an unusually accommodating machine I may have fifteen hundred pictures waiting for you.

There is a wonderful little failure I can arrange here. I will be extremely careful to keep every picture, and you will be capable of processing exactly twenty-five pictures a second. You take a minute off. When you come back, we get along beautifully. For the rest of the afternoon you keep up with me, down to the last frame. Everything you see is a minute old.

If you were counting the number of people who went through a door during the afternoon, this might be satisfactory. If you were trying to drive a small robot through the door, you would probably have been happier if I had lost a few pictures.

![A robot waiting for the latest camera view needs to know whether the door is open now.](scenes/095-a.svg)

I can make the second person happy by keeping only the most recent frame. I could even implement the whole thing in a way that makes the two programs nearly indistinguishable to somebody using the library. Ask for the next picture. A valid picture arrives. Its time is later than the time of the last one I gave you. Almost every test I can think of writing for a small video player would give me very little reason to care which of these two implementations I had installed.

The example makes me a little nervous about how readily I describe two applications as sharing a need. They both want a sequence of pictures. One has a good reason to throw away precisely the thing the other has a good reason to keep. The minute you went away is the first time I had to explain what a sequence meant.

As an engineer I am tempted to repair the interface. Add a direction, an optional time and a setting for whether to skip frames. I can keep all three projects running and avoid giving up a nice common piece of code.

I would be almost certain to add a way of choosing between *give me the oldest thing I missed* and *give me the latest thing you have*. There is a certain elegance to this solution. I might even make the policy an argument to the constructor so each program could make up its mind once and leave the rest of its code alone.

For somebody reading the code later it would be helpful to see that decision. There is a particularly nice piece of information I could return with a picture as well. If I had to give up any pictures to accommodate the choice, I can tell you how many. If the camera itself stopped sending them, I may have to be a little more careful about what I claim to know.

Now imagine a fourth project. A person is doing an experiment with two cameras and needs a pair of frames taken as close together as possible. Calling *next* on both cameras as quickly as possible gives me two frames. How would I tell that person how close I got?

The little timestamp I introduced to explain the first three rows has become considerably more interesting than the method I was trying to save. When did the camera assign it? Do the two cameras agree about the time? If I have a minute of footage stored in memory, am I free to go back and choose a better pair?

## The pair that arrives together

Put one camera at each end of a table and roll a ball across it. Picture A arrives first. Ten milliseconds later I receive a picture from B. I have a good measurement of something. How much did the ball move between the two exposures?

![The ball moves between the two exposures. The pictures can still arrive together.](scenes/095-b.svg)

If the first picture spent a little longer getting here than the second, the exposures can be farther apart than the arrivals. If the second picture spent enough additional time on the way, the order in which I saw the pictures may even be the reverse of the order in which the ball was photographed. I can get an excellent reading of the clock on my machine without settling the question I wanted to ask of the ball.

Give each camera a clock of its own. I can now ask questions about the intervals between exposures on the same camera. I have some more work to do before I can put the two readings beside one another and subtract. An engineer working on the fourth project has every reason to care about how we arrived at a time, including the part of the apparatus that assigned it and how uncertain we are about the relationship between the clocks.

This is a fairly substantial request to make of the person who wrote a video player. I am sympathetic to the programmer who would like to leave the problem to the fourth project. What I would like to know is whether the implementation has already thrown away something the fourth project needs. Did we receive a perfectly useful time from the camera, replace it with the time at which the picture arrived and send the old value somewhere from which nobody can get it back?

There is a place for ignorance in a small piece of software. It can be reasonable for a component to have no idea how to compare two times. It is quite a bit more consequential for it to make the comparison impossible by giving the times a common appearance and losing the distinction between them.

## The part I would try to use again

I would like to sit down with the authors of the four programs and give them the same little job. Tell me about a picture they rejected. Did it arrive too late to be useful? Was it exactly the right picture but going in the wrong direction? Did they have no way to tell whether the two cameras were looking at the same instant?

I suspect we could agree on some of the things we ought to be able to say about a single image fairly quickly. We might even discover a useful little library for a problem none of us thought we had in common, keeping track of what happened to the information that came with a frame when somebody made a copy of it.

I would be content to let some of the rest of the code go. If one programmer needs to choose a pair and another needs to let a child drag a picture backward and forward, the words in which they ask for an image ought to have something to do with the work they are doing.

The camera cannot generally supply the previous instant on demand. The file can wait while the viewer thinks. I would be happy to share the description of a frame between all three projects and give each a different way of asking for time. A failed attempt to reuse the entire module has told me exactly which half is worth keeping.

Actually, I would hesitate even over that half. For the movie player, a time measured from the beginning of the movie may be ideal. The fourth project has just given me a good reason to ask whose clock a frame belongs to.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, history-of-science

Reading leads: David Parnas, On the Criteria To Be Used in Decomposing Systems into Modules (1972); information hiding and library evolution. Trace one actual module across distinct applications; avoid equating a stable API with universal applicability.

</details>
