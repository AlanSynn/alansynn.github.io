# A Dataset Has a History

**Status:** English working draft | **Theme:** M. Research as a practice | **Candidate tags:** computer-science, ethics

A collection of successful robot grasps contains evidence about the way the objects were grasped. It may also contain evidence of instructions that the people collecting the data gave to participants. To understand what a model can learn from a dataset, we need to know something about the activity through which the examples were produced.

Consider a dataset of objects being picked up from a table. Some people may have been instructed to use only one hand. Some objects may have been selected because the camera could observe them easily. Failed attempts may have been excluded to provide cleaner examples. All of these choices can be reasonable for collecting examples of successful grasping. A system learning to recover from mistakes may need observations that this procedure excluded.

When datasets become widely reused, it is easy to forget the original activity through which they were produced. A model trained on demonstrations of successful grasps may encounter a person who expects it to recover from an unsuccessful grasp. The evidence it needs for that second task may have been removed during collection.

This is why the history of a dataset can be scientifically valuable. It helps another researcher identify what was observed, why it was observed that way, and which other situations remain open. It also helps people decide whether a new use of the data is appropriate for the people who provided it.

Suppose the archive contains ninety successful lifts of a wooden block and ten of a small cup. Perhaps the team tried each object a hundred times. Perhaps they stopped after the first success on each of a hundred objects and owned ninety blocks.

The photographs in those two archives could be identical. In one I have a reason to investigate the cup. In the other I have learned something about the contents of a cupboard. I would ask the person collecting the images for a second, surprisingly short file. What made you move on to the next object?

## Editorial source notes

Reading leads: Gebru et al., Datasheets for Datasets; data documentation, dataset lineage, and collection protocols. The grasp dataset is hypothetical. Extend using an actual datasheet and one downstream task.
