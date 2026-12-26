# A Button Is a Promise

Close the laptop the instant the word “Saved” appears. Open the project on a second machine. If it is missing, ask the designer to finish the sentence the button began.

![As the train goes into the tunnel the first laptop has a picture. Open the other one and the folder is empty.](scenes/077-a.svg)

“Saved on this laptop” might be exactly the assurance I wanted before a train entered a tunnel. “Available to my collaborator” is the assurance I needed before telling them to start work. There is a moment when the first sentence is true and the second is a promise about an uncertain future. A few extra words in the interface could give me my last chance to stay on the platform.

There is a fairly ordinary engineering reason for the temptation to say “Saved” a little early. I would like to give you an immediate response. You have pressed a button and deserve some indication that I noticed. The trouble starts when you use my response to decide what to do next.

![The laptop has a copy before the train enters the tunnel. The shared copy is still waiting when the connection goes away.](figures/077.svg)

## The reply I missed

There are two different afternoons I could have on that train. In one, the last piece of the file is still on my laptop when the connection goes away. In the other, the service has the whole thing and the last message it tried to send me is sitting somewhere on the other side of the tunnel.

In both cases I am looking at a little circle that goes round and round.

As the person implementing the button I have a perfectly good reason to keep the circle moving. I would like a reply before I say we are finished. I might be able to come up with a good estimate of how long to wait before I become concerned about the absence of a reply. An excellent estimate of that time still leaves me in some difficulty if I have to tell you, in the middle of the tunnel, whether your colleague can see the drawing.

As the person with the laptop I can imagine being satisfied with the same answer in both cases. I have a copy, and when the connection comes back the program will take care of the rest. I can start working on the next page.

Change the operation a little. Instead of storing the drawing for my colleague, send it to the workshop and ask for a copy to be cut. If the reply never comes, should I press the button again?

![The first order already reached the workshop. Sending a fresh order can leave two copies on the bench.](scenes/077-b.svg)

My interest in the moving circle has suddenly increased considerably. Did the workshop get the order? If I ask again, can anybody at the shop tell whether I want a second copy or an answer to my first question? If they can, I am quite interested in what I need to take with me into the tunnel to be able to ask about the same order on the other side.

## What I would like to keep

Imagine that each order has a number. The client gives it one before it goes out, keeps a copy, and uses the same number to ask about it when the connection comes back. The workshop can return the status of an existing order when it sees the same request twice. On my way out of the station I could take a picture of the number and spend the rest of the trip comfortably without my laptop.

There is something easy to miss about the timing of the number. Give me an order number *after* you have accepted the job and you have solved the problem for a customer who needs to ask about it tomorrow. If the message that disappeared in the tunnel was the one carrying the number, you have left me with much the same difficulty on the train.

I can imagine making that mistake in the design of a form. I would look at a successful order, see a number on the receipt and give the customer a convenient place to type it. I would have to go back and look at an order that left the customer without a receipt to find out how early in the process I needed to give the transaction a name.

There is still a question of how far that arrangement goes. If the number belongs to the website that takes the orders, what happens between that website and the person who cuts the wood? I could have an excellent record of a single order while two copies of the instructions are sitting beside the saw. I could have a message saying my order was canceled from a person who has yet to find out that the wood has been cut.

This is why I find a small piece of an interface such a good place to start looking at a system. It takes me from a decision about the wording of a button to a conversation with the person standing at the machine about the last moment at which they could set my order aside. I am going to have a difficult time keeping a promise about cancellation if I have no way of learning when that moment passed.

I have some sympathy for the person designing the button. I do not particularly want to know the sequence of operations through which a document finds its way onto somebody else's desk. I would find a detailed account of that sequence after every keystroke almost unbearable.

What I would like to know is whether I can leave.

## What an assistant could ask

This becomes more consequential with agents. A person can ask a system to arrange several things without seeing each operation. The response “Done” may cover actions that have succeeded, actions awaiting approval, and actions the system merely intends to perform. Fluency can obscure differences that a conventional interface would have exposed through separate states.

Suppose I tell an assistant I am about to get on a train and ask it to send the latest drawing to a colleague. Here I think the assistant has an advantage over the button. I have already told it a great deal about which part of the process matters to me. Even if it takes a while to finish, it can tell me that the file still has to leave my laptop.

It might even notice something I have overlooked. Yesterday I shared a folder with the person I am writing to. Today I have a choice between sending them a copy of a file and asking them to work in that folder. In the latter case they may begin immediately with the version from yesterday. If I am asking them to supply a missing dimension on a drawing, whether the part changed overnight is likely to matter more than how many bytes remain to be sent.

I would be delighted with an assistant that asked whether I wanted my colleague to see the version on my screen or begin working on the one we both had yesterday. I would find the question irritating every time I saved a file. It is useful at this particular moment because I am about to leave one of the machines on which we could settle the difference.

There is a cost to keeping the word *Saved* for a condition that is unnecessarily strong, too. If I have been writing on the train with no intention of sharing my notes, I may spend the entire journey staring at an indication that something has gone wrong. I might copy everything into a second program just in case. The designer who decided to be conservative about claiming success has given me remarkably little confidence in the one copy of the work I actually care about.

In evaluating how quickly such a system responds, I would be interested in two times. When did I hear back from the computer? When could I reasonably start walking toward the train?

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** K. Interaction, delegation, and responsibility | **Candidate tags:** participatory-design, computer-science

Reading leads: distributed-system acknowledgment semantics, Norman's design of everyday things, feedback and system status in HCI. Compare specific interface responses to actual operation states; avoid requiring exhaustive status details for simple tasks.

</details>
