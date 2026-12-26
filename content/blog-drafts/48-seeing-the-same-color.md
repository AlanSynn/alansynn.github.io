# Seeing the Same Color

**Status:** English working draft | **Theme:** H. Graphics, vision, and perception | **Candidate tags:** computer-science, philosophy-of-science

Carry a white sheet of paper from a brightly lit window into a darker room. The light reflected from it changes, but we can continue to recognize the paper as white. Graphics needs to distinguish the physical conditions of an observation from the appearance a person experiences and the material properties the representation is meant to preserve.

Color makes the difference between the input and the perceived scene particularly visible. Consider the photographs people have disagreed about because they interpret the illumination differently. They are looking at the same pixels. They may have a different experience of the colors those pixels represent.

For a graphics researcher, several questions follow. Do we want to reproduce the light measured at a sensor, the appearance someone experiences in a particular setting, or an estimate of the material that remains stable as the lighting changes? Those goals can lead to different representations and different methods. A color correction that helps with one goal may work against another.

Suppose a rendering reproduces the measured color of a surface under one lamp. A representation of the material should support a different claim: when the lamp changes, the new image should respond appropriately. An appearance model might instead aim to reproduce a viewer's perception under the changed conditions. These three claims can require different observations.

We can study these differences quantitatively, and many useful models of color perception do exactly that. We should still be careful about moving from an average judgment to the claim that the image has one appearance for everyone. Differences in viewing conditions, visual systems, and experience can matter.

Put a painted wooden apple beside a real one in a scene. A maker asks me to keep them the same color when I move the lamp. I could give the two apples the same value in the file. I could let the maker adjust one until they look alike in the new picture. I could save a different adjustment for every lighting cue in a performance.

The last solution sounds like cheating until I remember what the maker actually asked me to do. For a stage designer those cues may be the work. For someone choosing paint to be shipped across the country, I would have to start the experiment again.

## Editorial source notes

Reading leads: color constancy and individual differences, including Lafer-Sousa et al., Striking individual differences in color perception uncovered by the dress photograph (Current Biology, 2015). Verify the experimental conditions and interpretation. Avoid using the dress example as proof that physical measurements are subjective.
