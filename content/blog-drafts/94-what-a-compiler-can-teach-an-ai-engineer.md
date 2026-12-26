# What a Compiler Can Teach an AI Engineer

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, ai

A compiler can make a difficult transformation easier to reason about by representing a program in a form suited to that transformation. An intermediate representation gives the compiler a particular set of properties it can examine and operations it can apply. This provides a useful starting point for thinking about the architecture of an AI agent.

Consider how that choice of representation might matter to a language-model-based agent. Consider an agent that receives a request, interprets it, and produces an action. The entire process could occur within a model. It could also produce an intermediate description that another component can inspect or execute.

The value of such a description depends on what it preserves. A structured plan might make it easier to check whether certain operations are authorized. A geometric representation might support a test of whether a motion is feasible. A poorly chosen intermediate representation can make useful distinctions unavailable to the next component.

Consider a plan that separates the object a robot should move, the location it should reach, and the constraints that govern the movement. A geometric test could examine one part of the plan without having to resolve every ambiguity in the original request. If the person changes the purpose of the task, the representation must also support reconsidering the earlier interpretation.

Suppose the request is to move every red block except the one holding the bridge up. A plan listing the blocks to move may look satisfyingly explicit. I want a place in the plan for the word *except*. Otherwise, when a second camera reveals a red block that the first one missed, the system has to recover a constraint it once had in plain English.

A useful intermediate form can keep a prohibition alive across a change in what the machine knows. I would test the representation by adding the missing block halfway through planning and asking the checker to point to the reason for leaving it alone.

## Editorial source notes

Reading leads: compiler intermediate representations and invariants; program synthesis and tool-using agents. Ground the analogy in one compiler transformation and one agent workflow. Do not claim learned internal representations have compiler-style formal guarantees.
