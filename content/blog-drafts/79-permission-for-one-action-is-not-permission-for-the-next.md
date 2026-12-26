# Permission for One Action Is Not Permission for the Next

Asking someone to retrieve a notebook from a drawer gives them a reason to open the drawer. It does not give them a reason to examine everything they find there. When an agent receives access to a collection of files, an equivalent distinction needs to survive the way its technical permissions are implemented.

Imagine asking the same assistant a week later for a birthday present idea. It suggests something wonderfully apt, learned from a page it happened to see while fetching the notebook. The retrieval was authorized. The surprise is how long the drawer stayed open in the assistant's account of me.

Suppose we could replay the errand and stop the assistant at several points. Where would you stop it?

| During the errand | One week later |
| --- | --- |
| Look at the covers | Remember where I keep notebooks |
| Check a name on the first page | Remember whose notebook it was |
| Notice a list of books beside the name | Recommend one as a gift |

I hesitate over even the first row. If I have hired someone to help me organize my office, I would be surprised to find them searching every drawer again tomorrow. If I have asked a visitor to pass me something while I am on the phone, the drawer is unlikely to figure in our relationship again. The duration of the relationship matters as much as the contents of the drawer.

## What was necessary for the errand?

The second row makes me less comfortable. If the notebook was mine and I asked somebody to find it, surely the name on the first page is a fairly good thing to look at. Now suppose my colleague and I have the same taste in notebooks. To find mine, the assistant has just opened theirs.

I could have been more specific. Mine has a blue cover and a small tear on the bottom right. If that is sufficient to distinguish the two books, I have given the assistant a way of doing the job without opening either of them. In a physical office I might arrive at this description naturally. Somebody leans out of the doorway with a book in each hand and asks me which one I meant.

![Two closed notebooks in a drawer. A torn lower corner is enough to identify one of them.](scenes/079-a.svg)

It is easy to leave that little negotiation out of the design of an agent. I ask it to find a notebook. It is good at finding notebooks. It reads the first page of every one it can reach, finds my name and brings back an excellent answer in a fraction of the time it would have taken to show me the covers.

A person could give that agent a good evaluation. Ask how many notebooks it found correctly and how often it bothered the user for information that was already available to it. I might even be a little impatient with the system that asked about the tear. I knew perfectly well my name was on the first page. I had no occasion to find out how many other names it saw on the way.

This is a particularly interesting relationship between capability and privacy to me. As my assistant gets better at making sense of what it sees, it has fewer reasons of its own to come back to me. Some of those reasons used to give *me* an opportunity to narrow the search.

There is a limit to how much help I can get from the analogy with a visitor in my office. I cannot ask a person to go back to the state of knowing nothing about the book on my desk, and it would be an odd condition to put on a favor. I can ask the person writing an application why a service that helps me buy presents was ever given the contents of a page I opened with another program.

The fact that the two services have the same name and speak to me in the same voice makes the second question surprisingly easy to overlook. I can think of good reasons to have one assistant across both jobs. I want to decide how much of an office the two jobs share.

## Two different ways to ask

Requiring confirmation for every small operation would make delegation exhausting. We need ways to express permissions that travel with a purpose, expire when that purpose is fulfilled, and can be changed when a new situation arises. How these arrangements work in practice is an HCI problem as well as a security problem.

There is a version of the question that I would be willing to answer. “I can tell the notebooks apart if you describe the cover. Otherwise I will have to look inside.” It tells me which bit of information I can supply and what I can spare somebody else by supplying it.

![A description of the cover can spare the assistant a look inside the book.](scenes/079-b.svg)

Compare that with a question about whether I will allow the assistant to read files in a particular folder. As an engineer I may need to ask the latter too. It names something the computer has a means of enforcing. As the owner of a folder that has acquired a few years of documents from several projects, I find it hard to answer on the basis of what I know at the moment the question appears. I might be able to name every notebook I want the assistant to bring me and have a poor recollection of what else went into the drawer.

There is a great deal to be said for making the initial errand small enough that the assistant has no occasion to see the rest of the contents. Send the covers. Ask for a choice. Then provide the one notebook. The person I am thinking of when I say this is my colleague. I can be relaxed about my own notes and still have very little standing to make the same decision about theirs.

## After the notebook arrives

There is a particularly difficult case for a helpful assistant. Imagine it discards the page and keeps only a sentence about my taste in books. If I later ask it to forget what it saw in the notebook, can it find that sentence? What if half the evidence for it came from a conversation in which I explicitly asked for recommendations?

I think there is an important difference between keeping a record that I asked for a particular book and carrying around a portable description of me assembled in the course of finding it. I might have a good reason to keep the record. If my colleague asks tomorrow whether somebody opened their notebook, I would like to have a better answer than that the assistant is designed to forget.

There is a cost even to that rather modest wish. A list of the documents I was looking for, with dates and the names of the people who shared them with me, can be a revealing piece of writing. I would like to know who gets to read it, how long we need it and what happens if I ask for a copy of my own history. I have some sympathy for a designer who finds the demand to forget and the demand to account for an action difficult to satisfy together.

One place I would start is with the next invitation I give the assistant to help me. Put the notebook on the desk. A week later ask for a gift idea. Can I tell which books the assistant is drawing on and bring another one into the conversation if I want to? I may actually want a recommendation from the list on the first page. I would like to be the person who thinks of going back for it.

A useful question for the person buying such a system is whether a task can end. I want to be able to keep the notebook on my desk while letting the errand, and what the assistant saw on the way, come to a close.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** K. Interaction, delegation, and responsibility | **Candidate tags:** ethics, computer-science, participatory-design

Reading leads: least privilege, capability security, contextual integrity, and authorization in agentic systems. Use a concrete workflow to separate purpose, access, retention, and onward disclosure. Do not propose a single policy for all environments.

</details>
