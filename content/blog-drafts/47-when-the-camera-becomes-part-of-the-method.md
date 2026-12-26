# When the Camera Becomes Part of the Method

Imagine that one reconstruction contains a real handle on a cup. Another has a convincing picture of a handle painted on the side. I can spend a hundred frames approaching the cup from the front. Or I can move just far enough to see the background through the opening and slide a striped card behind it.

![Slide the striped card sideways. Through an opening the pattern shifts. A patch painted on the surface stays put.](figures/047.svg)

There is an assumption in my proposed experiment that is quite easy to miss. I have to be able to move the card *independently* of the handle. Paint the stripes onto the cup along with the opening and I can give you a lovely picture of the background showing through. I want to decide which way to slide the card after you have finished reconstructing the object.

In graphics and computer vision, the camera often appears as an input to a method or a way to show its result. The camera can serve as part of the scientific instrument. Its position, motion, field of view, and relation to the object determine which properties can be observed. Two methods that receive different views may be solving substantially different problems.

For a paper on reconstruction I would be interested in two different experiments. In the first, decide on a set of views before you see any results. This gives me an idea of how frequently the method succeeds on those views. In the second, put two plausible reconstructions next to each other and let me spend my entire camera budget trying to get them to disagree.

We could choose a withheld viewpoint specifically because two plausible reconstructions would produce different images from that position. Such a view is more informative than another view chosen merely for its visual appeal. It tests a consequence of the proposed structure rather than asking whether the method can make one more convincing picture.

I would be quite reluctant to report the fraction of failures in the second experiment as the error rate of the method on ordinary photographs. I went to considerable trouble to find a rather unusual photograph. I may have learned something about the method that I would have had a hard time learning any other way.

And even the moving stripes have earned me a fairly modest conclusion. A system could draw a perfectly convincing opening in response to the new background and give me nothing through which I could pass a finger. If the claim is that I can pick up the cup by its handle, I am going to need another experiment.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** H. Graphics, vision, and perception | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: structure from motion, multi-view geometry, and novel-view synthesis evaluation. Compare a known input view with a withheld view in a specific reconstruction paper. This draft concerns acquisition and inspection geometry, not the general argument for visual evidence in draft 01.

</details>
