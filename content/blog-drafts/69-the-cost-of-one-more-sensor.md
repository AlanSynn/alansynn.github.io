# The Cost of One More Sensor

**Status:** English working draft | **Theme:** J. Robotics, control, and situated intelligence | **Candidate tags:** robotics, computer-science

Adding a sensor to a robot changes what the robot can know. It also changes the equipment someone must maintain, the observations the software must reconcile, and sometimes the information people sharing its environment must disclose. A laboratory comparison can establish the first benefit while making the other changes difficult to see.

Imagine adding a camera to see behind an arm. In the lab the second view settles an ambiguity every few seconds. At the next site somebody has mounted the same camera on a door. Each time the door closes in a slightly different position, the camera offers a beautifully sharp contradiction of the first view.

I would watch the first five minutes after somebody moves that door. Who notices? Who has the means to put the two views back into agreement? For that person we have delivered a second instrument along with a new job.

A meaningful comparison begins with the uncertainty that the extra sensor is supposed to resolve. Suppose a robot occasionally needs to know the precise position of an object. It might carry another sensor everywhere. It might also move to a better observation point when the information is needed. These approaches distribute complexity differently between the hardware and the behavior of the robot.

For a task performed only occasionally, acquiring an additional observation on demand may be sufficient. In a rapidly changing interaction, waiting to move the camera could be too costly. The decision depends on when the missing information is needed, rather than simply on which sensing arrangement can supply more detailed data.

This suggests a useful kind of comparison. We could examine what the robot must observe, which situations make the current observations insufficient, and what each proposed sensing arrangement requires to remain useful over time.

Whether to add another sensor should depend on the information needed for particular decisions and the cost of obtaining that information over time. Sometimes an extra camera is the simplest useful solution. Sometimes a different observation strategy provides the necessary evidence with fewer obligations. Evaluating the alternatives requires an account of the system that will live with the sensor.

## Editorial source notes

Reading leads: sensor fusion, active perception, observability, calibration and sensor maintenance, privacy in HRI. Compare actual sensor arrangements and lifecycle obligations rather than claiming a universal preference for fewer sensors.
