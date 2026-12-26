# Which Way Does a Loop Begin?

A perfectly looping film can have a terrible first frame.

Consider a face behind a window. A pair of eyes rises over the sill, looks around, and drops. Below the sill the mechanism returns to its starting position. The cycle repeats. Cut the film while the eyes are hidden and the viewer has a moment to discover an apparently empty window. Cut it while the eyes are up and the viewer begins by being watched.

Here are four moments in one cycle. Read across the top row. Now start at the second window, follow the same sequence and put the window you skipped at the end.

![Four frames from the same cycle. Starting one frame later reveals the eyes immediately instead of an empty window.](figures/144.svg)

On the second trip around, the two films contain precisely the same material in the same circular order. A comparison that slides one sequence against the other until they align will declare an exact match. I would like to use that comparison when checking the mechanism. I would hate to let it choose the first frame of the film.

## An arbitrary place to put zero

Suppose you ask me to write some code for comparing the motion of two automata. One machine is supposed to be a copy of the other. I put a mark on each crank, turn them at the same speed, and record the height of the eyes as a function of the angle of the mark. The two curves disagree beautifully.

![First an empty sill. The eyes rise, look around and disappear.](scenes/144-a.svg)

Before I go looking for a problem with the copy, I want to know who put the marks on the wheels. If I did it in the course of making the measurement and nobody particularly cared where I put them, one of the first things I should do is find the rotation that brings the two curves into agreement. Otherwise I can spend a week improving the precision of my measurement of a difference I made up myself.

Now give me the same two machines in a little clock. At the hour a door opens for a moment. The eyes are supposed to be looking out at us when it does. I have an excellent place to put the marks. I can choose any zero I like for the whole clock. I cannot choose one independently for the eyes and another for the door. A comparison I would have been proud of in the first experiment can give an excellent score to a clock that opens on an empty stage.

I find it easy to see this when somebody has gone to the trouble of making the door. It takes me a little longer when the only thing that opens is a pair of human eyes.

## How long would you stay?

For a gallery piece, the artist might have no control over when someone enters the room. There is a straightforward way to give the empty window a better chance. Keep the eyes down for more of the turn. At constant speed, a visitor arriving at a uniformly random instant sees the empty window for their first glimpse with a probability equal to the hidden fraction of the cycle.

Give each frame in the drawing a second. Two of the four seconds begin with an empty window. If I keep the eyes down for another four seconds, six out of eight do. I can give three quarters of my imaginary audience the opening I wanted, at the cost of making some of them wait six seconds for anything to happen.

There is another cost I can put a number on. Suppose these visitors give me two seconds and walk away if nothing has happened. Keep the original assumption that they arrive uniformly over a turn. In the short version even the most unfortunate person to arrive at an empty window has only two seconds to wait. In the new version there is a stretch of four seconds, just after the figure disappears, from which a visitor will leave before the next appearance. Half of all arrivals now fall in that stretch.

The fraction who get to see the opening I had in mind, an empty window *followed by* a pair of eyes, has gone from one half of the people who came in to one quarter. I have managed to reverse my conclusion merely by letting people go home.

I made up the two seconds. I would be surprised to find a room full of people with exactly the same willingness to wait. I am more interested in how easily I let myself count a person who never saw the work as somebody for whom the work had begun just right.

But people may walk over precisely because they noticed the eyes. Extending the hidden interval can reduce the number of people who come close enough to experience it. A design that improves the opening for an imaginary random visitor may be selecting a different actual audience.

Suppose I can see the window from the entrance but it takes me four seconds to get across the room. I start walking the moment the eyes go up. With my original four-second loop I arrive just as they go up again. With the eight-second loop I arrive two seconds into a six-second wait. I have another four seconds to look at the sill.

![Start later in the cycle and the face is already looking at you.](scenes/144-b.svg)

## A way of making an entrance

An artist has a nice option here. Leave the mechanism entirely alone. Stand a narrow screen between the entrance and the window so that somebody walking over can see the eyes from across the room, loses them for a few steps, and gets a second look from close up. I have just made it possible to have two openings. The first can be a reason to cross the room. The second can be a little surprise about who has been watching whom.

I can imagine being quite insistent in a research paper that we keep the viewing conditions the same for every machine. If the question were about the quality of the copying process, I would insist on it again. If I wanted to know what an artist could do with the machine, I might have eliminated a particularly interesting part of the work.

A camera on a tripod would make it easy to forget the screen. Put a camera on the path instead. Now the person who edits the video has to decide where to stand still, how fast to walk and when to look up. In choosing a fairly ordinary way of documenting a kinetic sculpture I have found myself directing the other moving object in the room.

There is a simpler option for an object with a handle. Let the visitor turn it. I can have the maker choose a stopping place and leave the figure there for the next person. Of course that gives me an important job to do at the end of each visit. A piece that anyone can leave halfway through a turn has a first frame chosen by the last person to play it.

Before I change anything about the mechanism I would be interested in where the artist wants the viewer to be standing the first time the viewer and the little figure see each other.

This is why I would like a loop editor to have a door. Put it at the edge of a little floor plan. Let the maker approach their own piece from there, glance away and come back. Somewhere between the perfectly chosen first frame and the assumption of a random arrival is the entrance this particular work will have.

<details>
<summary>Editorial source and claim notes</summary>

**Status:** English essay draft | **Theme:** Q. Writing motion | **Candidate tags:** computer-science, participatory-design

The window is fictional. The probability follows from uniform arrival over one period. Attraction to visible motion is a competing hypothesis, with no visitor behavior reported.

</details>
