# When the Model and the Object Disagree

**Status:** English working draft | **Theme:** I. Craft, mechanisms, and fabrication | **Candidate tags:** computer-science, robotics

A digital model and a physical artifact can cease to describe the same object after the first hand adjustment. Someone sands a part so it moves more freely. The change can be a successful contribution to the design while leaving the original file unable to describe an important relationship in the resulting mechanism.

Many design tools are organized around the assumption that the file remains the source of the object. That assumption is reasonable when production is repeatable and the physical result closely follows the specification. It becomes less useful when people continually revise things by hand. A modification can be important even if it never enters the file.

Suppose the person wants to fabricate a second copy or change the length of a nearby part. The old model may no longer describe the object with which the new component must work. A scan can help capture the geometry, but geometry alone may not explain why a change was made. The maker may need a way to record the reason alongside the new shape.

A useful update could preserve the nominal dimension and record the measured dimension of the actual part. The nominal dimension may still be appropriate for future copies made under different conditions. The measured one may be necessary for fitting a new component to this particular object. Replacing one value with the other would discard a distinction the maker needs.

Imagine finding a pencil note on the drawing. “Take another half millimeter off this edge.” Did the maker discover that the drawing was wrong, compensate for one oversized neighbor, or make room for paint that will go on every copy?

I would ask which other part I could replace to make that instruction expire. If a new neighbor cancels the adjustment, the note belongs to a particular pair of parts. If the next coat of paint brings it back, I need to keep the finishing instructions close to the dimensions.

## Editorial source notes

Reading leads: as-built modeling, reverse engineering, digital twins, design provenance, and mixed-reality fabrication. Distinct from 59: that essay concerns material-led discovery; this one concerns representation after a physical change.
