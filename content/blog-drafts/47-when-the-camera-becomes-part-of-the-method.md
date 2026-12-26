# When the Camera Becomes Part of the Method

Imagine that one reconstruction contains a real handle on a cup. Another has a convincing picture of a handle painted on the side. I can spend a hundred frames approaching the cup from the front. Or I can move just far enough to see the background through the opening and slide a striped card behind it.

![Slide the striped card sideways. Through an opening the pattern shifts. A patch painted on the surface stays put.](figures/047.svg)

There is an assumption in my proposed experiment that is easy to miss. I have to be able to move the card *independently* of the handle. Paint the stripes onto the cup along with the opening and I can give you a lovely picture of the background showing through. I want to decide which way to slide the card after you have finished reconstructing the object.

![Watch the two handles while the stripes slide. Only the open handle lets the background move through it.](scenes/047-a.svg)

For the moment I am going to give the person who made the two models quite a bit of help. Let the input picture have a plain white background. Let the camera look exactly through the opening. Fill the hole in the second model with a flat white piece. Arrange the lighting so that I get the same picture. The farther I can get with this very bad model of the cup, the more interested I am in the camera.

## How far should I move?

In graphics and computer vision, the camera often appears as an input to a method or a way to show its result. The camera can serve as part of the scientific instrument. Its position, motion, field of view, and relation to the object determine which properties can be observed. Two methods that receive different views may be solving substantially different problems.

Consider a little variation in which I am allowed to make only one change. I have a striped wall behind the cup. The white piece filling the opening has a picture of the wall on it. It looks exactly right from where the camera is. I cannot touch the wall, but I can pick up the camera.

There is a curious way of spending an enormous amount of motion without getting much new information. Leave the center of the camera in the same place. Pan from one side of the table to the other. Look up, down, and through a long lens. I can make a very handsome film in which the cup travels the entire width of the frame. To the extent that each image records light arriving at the same point, I am looking through the opening along the same set of lines. My little piece of painted scenery has a good chance of surviving the tour.

Step to the side. The edge of the handle now covers a different part of the wall. The paint on the white piece is in a bad position to keep up with that change. I could discover something about the depth of the scene in the few frames it took me to find a more comfortable place to stand.

How far I need to go depends partly on the pattern I chose for the wall. I can be spectacularly unlucky with a striped card. Move just far enough for one stripe to replace the next and from a comparison of the first and last frames I may have considerable difficulty discovering that anything happened. I would be inclined to put a little mark on one of the stripes. A fairly substantial part of the method in this example is an instruction to the person making the background.

![One stripe can replace another exactly. Put a mark on a single stripe and follow it through the opening.](scenes/047-b.svg)

For a paper on reconstruction I would be interested in two different experiments. In the first, decide on a set of views before you see any results. This gives me an idea of how frequently the method succeeds on those views. In the second, put two plausible reconstructions next to each other and let me spend my entire camera budget trying to get them to disagree.

## The photograph a method asks for

We could choose a withheld viewpoint specifically because two plausible reconstructions would produce different images from that position. Such a view is more informative than another view chosen merely for its visual appeal. It tests a consequence of the proposed structure rather than asking whether the method can make one more convincing picture.

It is worth making a further distinction here. Am I allowed to look at the new photograph and revise the reconstruction? If I am, I might have a very interesting method for acquiring an object with a small number of views. I can use the first picture to decide where to spend the second. If I then put the second photograph next to a rendering of my revised model, I have made a somewhat different demonstration from the one I promised when I said I was going to withhold a view.

There is a particularly attractive experiment in which two methods each get to ask for one more picture. One asks for a view through the handle. The other asks to see the bottom of the cup. By the time I compare the resulting models I have given the two programs different information about the world. I can learn something about the value of each choice by exchanging the two pictures and letting the programs try again from the original input. Perhaps both reconstruct a better handle when given the first view. Perhaps only the method that thought of asking for the bottom knows how to make much use of it.

I would be interested in that last result. The camera position has become a fairly intelligible account of a difference between the two algorithms. Show me which edges one of them was able to follow from the original picture to the view of the base. The maker has a particularly good reason to tell me how they represented the object now.

I would be reluctant to report the fraction of failures in the second experiment as the error rate of the method on ordinary photographs. I went to considerable trouble to find an unusual photograph. I may have learned something about the method that I would have had a hard time learning any other way.

This might also give me a reason to be skeptical of the apparent advantage of my favorite camera. A close view of the opening may tell me everything I wanted to know about the handle on this cup. It may tell me nothing about the bottom of any cup. If I get to decide the distribution of the views used to judge the two methods, I have a fairly effective way of deciding which method is going to look good by deciding what the audience of my paper is going to be interested in.

This sounds sinister until I remember that a person designing a hook to hang the cup by its handle and a person choosing a cup to put on a shelf have genuinely different reasons to look at the object. I would be happy to be told that a particular camera position represented one of those interests. I would be much less happy to have to discover it from a disagreement about the average score.

## Where to end the film

There is a complication in the use of my card for some very good methods in graphics. I might have built a system for synthesizing another view of a scene as I found it. Replacing the background is an edit to the scene. I should be pleased if my method lets me make the edit, but it seems a little unreasonable to demand it as a condition of accepting an account of what a new camera could see. For that experiment I would leave the striped wall where it was and take the step to the side.

If the paper promises an object I can take out of the scene and put on my own table, I am much more interested in being able to slide the card. I could put a very small movie in the paper for this purpose. Hold the camera still, hold the object still, and let me see the mark pass through the opening. After all this discussion about where to put the camera, it would be satisfying if the most informative film in the paper could be made without moving it at all.

And even the moving stripes have earned me a fairly modest conclusion. A system could draw a perfectly convincing opening in response to the new background and give me nothing through which I could pass a finger. If the claim is that I can pick up the cup by its handle, I am going to need another experiment.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** H. Graphics, vision, and perception | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: structure from motion, multi-view geometry, and novel-view synthesis evaluation. Compare a known input view with a withheld view in a specific reconstruction paper. This draft concerns acquisition and inspection geometry, not the general argument for visual evidence in draft 01.

</details>
