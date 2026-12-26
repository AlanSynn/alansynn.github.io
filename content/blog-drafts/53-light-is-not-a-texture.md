# Light Is Not a Texture

The simplest relighting demonstration I can think of requires a white card, a gray stripe painted on the card, and a strip of paper that casts a narrow shadow. Arrange the shadow so it falls precisely over the paint. Take a photograph and put the card away.

How many stripes should there be when I move the lamp?

![A single dark band can be entirely paint, entirely shadow, or a combination. Moving the lamp leaves one fixed stripe, one shifted stripe, or two lighter stripes.](figures/053.svg)

If you saw me set up the demonstration, you have a good answer. Someone who has only the photograph has a difficult problem. Under a simple model, the light that reaches the camera depends on how much light arrives at the surface and how much the material reflects toward us. Reducing either can darken the same patch. An artist making a texture for a fixed shot could decide to put all the darkness into the paint and obtain a beautiful reproduction.

## A small freedom in a dark pixel

Suppose the stripe in the original photograph sends us a quarter of the light that we receive from the white paper next to it. I am talking about light here. I would have to know something about the camera before interpreting a gray value of 64 in a photograph as a quarter of a gray value of 255. For the moment assume the white part is lit uniformly and the paper looks much the same from different directions. What does one quarter tell us about the paint?

I could take a paint that reflects a quarter as much light as the paper. I could leave the paper white and arrange for only a quarter of the illumination to reach it. Or I could pick a paint that reflects half as much and a shadow that leaves half the illumination. The last multiplication gives us the bottom row of the drawing. When I move the shadow onto white paper, I will have two bands, each of which gives me half of what I receive from an unmarked, fully lit part of the sheet.

![The lamp moves. The painted stripe stays put as a second stripe slides away from it.](scenes/053-a.svg)

A common response to this little exercise is that we could tell a great deal from the shape of the stripe. One edge of a shadow might be softer than an edge of the paint. The stripe might turn a corner and follow something printed elsewhere on the paper. We could look for the piece of paper that cast it. I agree. I have gone to some trouble to keep the useful evidence out of the example. I am interested in which part of the answer came from the value I measured and which part had to come from somewhere else.

One of the easiest ways to get into difficulty here is to judge the answer by multiplying the two estimates back together. Give the paint twice as much credit for returning light and cut the estimated illumination in half. Within the range for which both of these quantities make sense, the photograph may be indifferent to my mistake.

## Taking the card out of the studio

Let us say that my job is to photograph the card today so somebody else can put it into a new scene next month. Is the mistake still going to be difficult to see?

It depends on what my colleague does with the shadow. If I have painted it into the surface, it travels with the card. My colleague may build a perfect account of the lights in the new room and discover a little dark stripe that follows the card from the window to the door. If they bring along the strip of paper and let it cast a new shadow, there are now two places on the card where one object has managed to keep the light from reaching it.

There are occasions when I would actually ask for this. Suppose I am making a little paper theater. I want the shadows to look as though somebody brushed them on the scenery. I would take considerable pleasure in making a character step neatly over its own shadow and walk away from it. The difficulty arises if I have to remove the brushstroke in order to get an ordinary moving shadow back. I may need to invent the surface under it before I can even begin to change the lighting.

This is one of the reasons I am interested in the task in [Birth and Death of a Rose](https://arxiv.org/html/2412.05278v2). The authors want to give us a changing object whose material and illumination we can work with separately. As the flower changes, we might like to walk around it, change the lighting, and look again. The usefulness of an account of the surface becomes much easier to appreciate as soon as we ask for a picture we have never seen.

A flower introduces a particularly beautiful complication. Imagine that I put a small dot on a petal and follow it as the flower opens. A fold that was almost closed is gradually exposed. The dot gets brighter. Did something happen to its color?

![Find the marked spot as the flower opens. The lamp has stayed still.](scenes/053-b.svg)

There are several reasons to hesitate. The patch may have turned toward the source. Another petal may have moved out of the way. Even if my lamp stayed perfectly still, I have performed a small lighting experiment simply by waiting. If the color of the petal can also change while I wait, the convenience of following the same point comes with an additional unknown.

This is where I would have a difficult time deciding what to spend a limited number of photographs on. Another view taken at the same instant might tell me about the orientation of the fold. A second light from a different direction could help me see into it. A later photograph would tell me something about how far it opens. The photograph most useful to somebody making an animation of a flower opening may be different from the one most useful to somebody who needs to light the opening flower from below.

## Which change should the model get right?

I would be disappointed if a system rendered the flower beautifully under a hundred new lights but always made the same petal turn brown when it moved behind another. An average over the whole image might give the offending petal very little influence. A person looking for the moment at which the flower begins to fade could spend most of their time looking at precisely that petal.

There is a modest test I would like an artist to be able to perform while working. Freeze the movement, change the light, and choose a place where the result looks odd. Now put the light back and run the movement through the same instant a few times. Is the mark tied to a place on the petal, to the edge of the other petal, or to a place in the image? I might discover something specific to ask of the model long before I can describe the appearance of the entire flower.

There are two things I could reasonably ask of a generated rose. I might want the freedom to light it for a film. I might want a reconstruction faithful enough to tell me something about a particular flower. An artist can sometimes grant me the first freedom by making a good guess. For the second claim, I would want an observation the guess had to predict.

I would bring the card back and photograph the instant the stripes separate. Where did the shadow go? How much gray stayed behind? I suspect I could spend a long time admiring the first image without discovering how much of my experiment was still in the drawer.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** H. Graphics, vision, and perception | **Candidate tags:** computer-science, philosophy-of-science

Checked: [RoSE4D paper](https://arxiv.org/html/2412.05278v2) and [project](https://chen-geng.com/rose4d/); the essay uses the task definition, not a new performance claim. Reading leads: intrinsic images and inverse rendering under ambiguous illumination.

</details>
