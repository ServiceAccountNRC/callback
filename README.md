# NRC Colombia Flex
## Introduction 
This repo contains the Twilio Flex enhancements for NRC Colombia. This includes a 'callback' mechanism triggered on a predefined beneficary wait time that asks whether instead of sitting and queueing, if they would like to log details and receive a call back from an agent.

The information collected currently is the beneficaries name (as a voicemail recording), their phone number and the queue they entered.

These callbacks are stored within Sync maps and displayed inside Flex using the callbacks and recycling tables.

## Setup

> ### Taskrouter

1. The Flex Taskrouter workspace should contain the various queues based on the requirements. An additional `callbacks ` queue should be added with a worker expression of `1 == 0`.

2. Each queue should have a related workflow. A `callback` filter should be added to these queues. This filter should match tasks where `initialQueue == <Queue-Name>`.<br /><br />
The first step should have the task wait in the related queue. The timeout of this should be set to how long a beneficiary should wait before the offer of a callback.<br /><br />
The second step should move the task to the newly created `callbacks` queue. Timeout is not significant.

![Example filter on IclaOriente queue](/docs/images/callbackFilter.PNG)

3. Event callbacks should be set up on this workspace. The `Task Queue Entered` is the only event that is needed to be listened to. The Callback Url should be the url of your deployed `trEventStream` function in the `functions-service`

![Event callback setup](/docs/images/eventCallback.PNG)

> ### Studio

1. In the studio flow, a send to Flex widget exists for every workflow for each queue. This remains the same but two attributes are added to the created task. the attributes json is ```{"initialQueue": "<Queue_Name>", "queueSkill": "<Queue_Skill>"}```.

![Send to Flex Widget IclaOriente](/docs/images/sendToFlexWidget.PNG)

> ### Sync

1. A new Sync Service `Callbacks Service` should be created to store the logged callbacks.

2. This should have a document `CallbackMaps` with the following json ```{
  "callbackMaps": [
    {
      "friendlyName": "Callbacks Map",
      "uniqueName": "Callbacks Map"
    }
  ]
}```

![Callbacks Service Sync Document](docs/images/CallbackSyncDoc.PNG)

3. A map should be created that matches the name of the worker skill for the relevant task queues. This is used for identifying which maps a worker has access to.

![Callback Maps Example](docs/images/callbackMaps.PNG)

> ### Functions

1. The `functions-service` should be deployed. These are the functions for triggering the callback offer and collecting/logging the necessary information.

2. The `callbacks-functions` should be deployed. These are the functions for rendering & manipulating callbacks inside the Flex plugins and the related permissions.

> ### Plugins

1. All 3 plugins should be deployed to the Flex instance.

- plugin-callbacks-sync - The sync connector for map permissions and loading in of callback data to the callback & recycling tables.
- plugin-nrc-colombia-flex - This plugin contains the main callbacks table in the agent desktop view.
- plugin-recycling-bin - Recycling bin version of the callbacks table.

## Changing the callback timeout.

In the current implementation, a beneficiary will be asked if they would like to log a callback after 90 seconds of waiting. This can be modified on a per queue basis by changing the timeout value on the first step of the `callback filter` in the associated workflow.

![Callback timeout value location](/docs/images/callbackTimeout.PNG)

## Adding a new queue

New queues can be added to Flex if required. To do so follow the steps below.

1. The task queue should be created inside the taskrouter workspace.

2. A workflow should be created that is associated with this workflow. The filter should be applied in the same way as above in the setup.

3. The new route should be added to the Studio IVR with the send to Flex widget sending to your newly created workflow and again with the task attributes as above.

4. A new sync map should be created in the `callbacks service` under the same name as the worker skill required for this queue.