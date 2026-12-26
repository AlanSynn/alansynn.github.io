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

It is a little sobering to imagine giving an agent a test suite that insists on exactly one answer for each request and verifies the contents of every picture it gets back. The client can fail spectacularly while the service passes every test.

I would look for the first version of the client that attached a caption *before* it had reason to know which picture it was looking at. That is where I would like to try my small experiment in reversing the order. If the client can preserve the association when either picture arrives first, I can begin to imagine retiring the old implementation.

There is a less expensive promise the service could make. Give each request a number and return that number with the picture. The page can put the first result on the right while it waits for the one on the left. Once the client knows how to do that, I finally get to show the reader a picture sooner.

<details>
<summary>Editorial source notes</summary>

**Status:** English working draft | **Theme:** L. Software, systems, and engineering judgment | **Candidate tags:** computer-science, philosophy-of-science

Reading leads: Hyrum's Law, API compatibility, batching and queueing, and dependency management. Use a documented example of clients relying on unintended behavior; the switch from batched delivery to streaming is hypothetical.

</details>
