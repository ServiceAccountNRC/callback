// Imports global types
import "@twilio-labs/serverless-runtime-types";
// Fetches specific types
import { ServerlessFunctionSignature } from "@twilio-labs/serverless-runtime-types/types";

import { BaseContext } from "../types";

type CallbackEvent = {
  EventType: string;
  TaskQueueName: string;
  WorkflowSid: string;
  TaskSid: string;
  TaskAttributes: string;
};

// Taskrouter workspace event callback listener. Currently listening if tasks
// time out and enter the callbacks queue
export const handler: ServerlessFunctionSignature<BaseContext, CallbackEvent> =
  (context, event, callback) => {
    const response = new Twilio.Response();
    response.setStatusCode(204);

    const client = context.getTwilioClient();
    const domain = "https://" + context.DOMAIN_NAME;

    // Check if correct event callback
    if (event.EventType === "task-queue.entered") {
      // Callers will enter the callback queue if waiting beyond a given
      // number of seconds
      if (event.TaskQueueName === "ColaDeDevolucionesDeLlamada") {
        const taskSid = event.TaskSid;
        const taskAttributes = JSON.parse(event.TaskAttributes);
        // We're listening on task queue entered so need to keep track of the queue
        // it came from for logging the item
        const initialQueue = taskAttributes.initialQueue;
        const queueSkill = taskAttributes.queueSkill;
        const callSid = taskAttributes.call_sid;

        client
          .calls(callSid)
          .update({
            method: "POST",
            url: encodeURI(
              domain +
                `/requestCallback?taskSid=${taskSid}&queue=${initialQueue}&workflowSid=${event.WorkflowSid}&queueSkill=${queueSkill}&from=${taskAttributes.from}`
            ),
          })
          .then(() => {
            console.log("Call transferred to callback request");
            return callback(null, response);
          })
          .catch((err) => {
            console.error("Error on transferring to callback: " + err);
            response.setStatusCode(500);
            return callback(null, response);
          });
      } else {
        return callback(null, response);
      }
    } else {
      return callback(null, response);
    }
  };
