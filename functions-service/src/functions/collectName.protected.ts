// Imports global types
import "@twilio-labs/serverless-runtime-types";
// Fetches specific types
import { ServerlessFunctionSignature } from "@twilio-labs/serverless-runtime-types/types";

import { BaseContext } from "../types";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const fetch = require("node-fetch");

type CallbackEvent = {
  from: string;
  taskSid: string;
  queue: string;
  queueSkill: string;
  RecordingUrl?: string;
};

// This function catches the recording of the users name.
// all data is received. Now log the request
export const handler: ServerlessFunctionSignature<BaseContext, CallbackEvent> =
  (context, event, callback) => {
    const client = context.getTwilioClient();
    const domain = "https://" + context.DOMAIN_NAME;

    const twiml = new Twilio.twiml.VoiceResponse();

    console.log("from: " + event.from);
    console.log("taskSid: " + event.taskSid);
    console.log("queue: " + event.queue);
    console.log("queueSkill: " + event.queueSkill);
    console.log("recordingUrl: " + event.RecordingUrl);

    client.taskrouter
      .workspaces(context.WORKSPACE_SID)
      .tasks(event.taskSid)
      .remove()
      .then(async () => {
        console.log("Task " + event.taskSid + " Removed successfully");

        const result = await fetch(
          domain +
            `/logCallback?name=${event.RecordingUrl}&phoneNumber=${event.from}&queue=${event.queue}&mapName=${event.queueSkill}`
        );

        if (result.ok) {
          twiml.say(
            { voice: "Polly.Lupe-Neural", language: "es-US" },
            "Tu solicitud ha sido registrada con éxito. Uno de nuestros asistentes se comunicará contigo en la brevedad posible. Gracias."
          );
        } else {
          twiml.say(
            { voice: "Polly.Lupe-Neural", language: "es-US" },
            "Lo sentimos. Ha ocurrido un error. Por favor, vuelve a comunicarte. Gracias."
          );
        }

        twiml.hangup();
        callback(null, twiml);
      })
      .catch((err) => {
        console.error("Failed to remove task " + event.taskSid + ": " + err);
        twiml.say(
          { voice: "Polly.Lupe-Neural", language: "es-US" },
          "Lo sentimos. Ha ocurrido un error. Por favor, vuelve a comunicarte. Gracias. "
        );
        callback(null, twiml);
      });
  };
