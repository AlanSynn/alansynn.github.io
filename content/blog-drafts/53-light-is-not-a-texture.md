# Light Is Not a Texture

**Status:** English working draft | **Theme:** H. Graphics, vision, and perception | **Candidate tags:** computer-science, philosophy-of-science

A texture containing a dark patch can make an object look as though it is in shadow. A rendering of a uniformly colored object under a particular light can produce the same appearance. Moving the light gives us a useful way to distinguish the two accounts of the scene.

The choice becomes visible when the lamp moves. If the original shadow was encoded in the texture, it may remain where it was even though the new lighting should remove it. A representation that separates material and illumination supports a different set of operations.

This helps explain the problem addressed by [Birth and Death of a Rose](https://arxiv.org/html/2412.05278v2) interesting. The work concerns evolving object properties, including material, rather than only the appearance of an object in a video. The possibility of changing the lighting while examining the evolving object is part of the intended capability.

A successful relighting demonstration does not guarantee that the recovered material is physically correct. Inverse rendering can admit several explanations of an observed image, and a generative system may supply a plausible explanation rather than identify a unique physical one. A method should be evaluated in relation to the property it claims to recover or generate.

Suppose I paint a gray stripe on a white card and let a narrow shadow fall precisely over it. In the first image I can make a fairly persuasive argument for either a dark material or a deep shadow. Slide the lamp. Part of the darkness travels and part stays home.

I would save the instant when the two stripes first separate. A model can be very good at moving shadows and very bad at leaving the right amount of gray behind. A single judgment of whether the new picture looks convincing can be surprisingly forgiving of that mistake.

## Editorial source notes

Checked: [RoSE4D paper](https://arxiv.org/html/2412.05278v2) and [project](https://chen-geng.com/rose4d/); the essay uses the task definition, not a new performance claim. Reading leads: intrinsic images and inverse rendering under ambiguous illumination.
