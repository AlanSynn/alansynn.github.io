# Permission for One Action Is Not Permission for the Next

Asking someone to retrieve a notebook from a drawer gives them a reason to open the drawer. It does not give them a reason to examine everything they find there. When an agent receives access to a collection of files, an equivalent distinction needs to survive the way its technical permissions are implemented.

Imagine asking the same assistant a week later for a birthday present idea. It suggests something wonderfully apt, learned from a page it happened to see while fetching the notebook. The retrieval was authorized. The surprise is how long the drawer stayed open in the assistant's account of me.

Suppose we could replay the errand and stop the assistant at several points. Where would you stop it?

| During the errand | One week later |
| --- | --- |
| Look at the covers | Remember where I keep notebooks |
| Check a name on the first page | Remember whose notebook it was |
| Notice a list of books beside the name | Recommend one as a gift |

I hesitate over even the first row. If I have hired someone to help me organize my office, I would be quite surprised to find them searching every drawer again tomorrow. If I have asked a visitor to pass me something while I am on the phone, the drawer is unlikely to figure in our relationship again. The duration of the relationship matters as much as the contents of the drawer.

Requiring confirmation for every small operation would make delegation exhausting. We need ways to express permissions that travel with a purpose, expire when that purpose is fulfilled, and can be changed when a new situation arises. How these arrangements work in practice is an HCI problem as well as a security problem.

There is a particularly difficult case for a helpful assistant. Imagine it discards the page and keeps only a sentence about my taste in books. If I later ask it to forget what it saw in the notebook, can it find that sentence? What if half the evidence for it came from a conversation in which I explicitly asked for recommendations?

A useful question for the person buying such a system is whether a task can end. I want to be able to keep the notebook on my desk while letting the errand, and what the assistant saw on the way, come to a close.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** K. Interaction, delegation, and responsibility | **Candidate tags:** ethics, computer-science, participatory-design

Reading leads: least privilege, capability security, contextual integrity, and authorization in agentic systems. Use a concrete workflow to separate purpose, access, retention, and onward disclosure. Do not propose a single policy for all environments.

</details>
