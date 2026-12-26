# When an Optimization Becomes an Interface

Before rewriting a service to make it faster, I would try a slightly mischievous experiment on the old one. When two results are ready together and the written rules permit either order, reverse the usual choice for a test client. Find out who complains before committing to a new implementation.

Here is a little client I would expect to pass a great many tests against the old service. It sends two pictures to be resized, receives the results and lays them out on a page in the order they come back. The old service processes a batch together and returns the results in the order it received them.

| On the page | Left, before repair | Right, after repair |
| --- | --- | --- |
| Sent to the service | Broken joint | Repaired joint |
| Returned in order | Broken joint | Repaired joint |
| Smaller file first | Repaired joint | Broken joint |

Suppose the repaired joint happens to be the smaller file. I have introduced a streaming implementation, made the first picture available considerably sooner and produced a rather unflattering account of the repair.

It would be easy for me, as the person responsible for the service, to point out that the client was wrong all along. I might even be able to find the paragraph in the documentation that says so. As the person responsible for the article, I would still like to know how many of my illustrations I need to check.

![The repaired joint arrives first. Reading from left to right makes the repair look like damage.](scenes/092-a.svg)

## How to discover what I promised without knowing it

There is a version of this story in which the author of the client has made a perfectly reasonable engineering decision. They wrote the client and the service together. The code that hands out the pictures is thirty lines long. You can see the loop that goes through the original list and puts the results back in order. Whenever somebody has asked how to use the service, the author has sent them the client.

Who would look at that arrangement and conclude that we had no particular intention of returning things in order?

I could have a good reason to leave the order unspecified in a public description of the service. At the time I wrote it, I might already have had plans to change the implementation. But there is a price to keeping an option open in the documentation and then going to considerable trouble in every example to behave as though we had made up our minds.

What would I do differently if I wanted to keep the option?

For a start, the example I give new users could include one pair of pictures that comes back in the other order. I am tempted to put a large photograph into the first slot and a small one into the second to make this happen. That would be a fairly poor example. The next person who comes along with a particularly good method of processing large pictures could make it stop working.

I could arrange the example myself, explicitly returning the second answer first, and let the person using it watch the program put both pictures in their proper places. Now the work of understanding why there are two numbers beside each request is done at a point when the person reading the program has a good reason to care. I could keep all of this in a test even while running the old implementation. In a curious way I have begun using the freedom I would like to preserve several years before I have a good technical use for it.

## The person who never complains

There is something unsatisfactory about my original experiment in looking for a complaint. Put yourself in the position of the person publishing the illustration. With the broken joint on the right, you have a good pair of pictures of a mechanism. If you have never seen the machine you might conclude that the author chose a particularly unfortunate example to demonstrate the use of a repair kit. I would be surprised if you wrote to the people who maintain the service that resizes the photographs.

I think I would start with a more troublesome client. Let it request twenty pictures taken at different stages of a repair and put them in a little movie. Ask somebody to drag a slider until the part is in place. How likely are they to discover that two adjacent steps are in the wrong order? If I leave the last picture where it belongs and exchange two in the middle, I might even have a test that visits the first and last frames and reports a successful afternoon.

There is a further difficulty for somebody trying to make a change to a widely used service. I might have access to the requests and the responses without any access at all to the pages on which the pictures finally appear. If nobody tells me the captions are wrong, I can congratulate myself on a remarkably smooth transition. In this example the information I need to judge the consequences of changing the service is in a place where I would ordinarily have very little reason to look.

It is a little sobering to imagine giving an agent a test suite that insists on exactly one answer for each request and verifies the contents of every picture it gets back. The client can fail spectacularly while the service passes every test.

## How long do we keep the old behavior?

Suppose we find a dozen clients that rely on the order. I would have a difficult time justifying the decision to keep every future client waiting for a large picture on the grounds that somebody once wrote a short example the wrong way. I would have an equally difficult time justifying the decision to put a number of plausible errors into other people's work on the grounds that I left myself the right to do so.

One possibility is to make delivery as results become ready something a client has to ask for. A client that does nothing continues to get its pictures in order. The first group of people who ask for the change give us an interesting collection of programs to study. How did they make sense of a missing picture in the middle of a page? Do they let the reader begin working on the part that arrived? If they wait for the entire collection anyway, how much did they gain from the new service?

This comes at a cost I can name precisely in the little example. I still have to keep enough of the old arrangement to put pictures back in order for the old clients. I have acquired a second behavior to explain, demonstrate, test and eventually decide whether to keep. If the main benefit of the new implementation was that I could throw away the work of putting pictures in order, I might have to go back and reconsider the proposal.

I do think the trade becomes easier to understand if I can identify exactly what the clients need. If they need the first picture first, I have learned something about the job of the service. If all they need is to be able to tell the pictures apart, we have a considerably less expensive way to take care of one another.

I would look for the first version of the client that attached a caption *before* it had reason to know which picture it was looking at. That is where I would like to try my small experiment in reversing the order. If the client can preserve the association when either picture arrives first, I can begin to imagine retiring the old implementation.

There is a less expensive promise the service could make. Give each request a number and return that number with the picture. The page can put the first result on the right while it waits for the one on the left. Once the client knows how to do that, I finally get to show the reader a picture sooner.

![Give each picture a number and the repaired joint can appear on the right while the left side is still blank.](scenes/092-b.svg)

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: Hyrum's Law, API compatibility, batching and queueing, and dependency management. Use a documented example of clients relying on unintended behavior; the switch from batched delivery to streaming is hypothetical.

</details>
