// Imports global types
import "@twilio-labs/serverless-runtime-types";
// Fetches specific types
import { ServerlessFunctionSignature } from "@twilio-labs/serverless-runtime-types/types";

import { BaseContext } from "../types";

type CallbackEvent = {
  taskSid: string;
  queue: string;
  workflowSid: string;
  queueSkill: string;
  from?: string;
  Digits?: string;
};

// This function asks users entering the callbacks task queue whether
// they would instead like to log a callback rather than wait
export const handler: ServerlessFunctionSignature<BaseContext, CallbackEvent> =
  (context, event, callback) => {
    const domain = "https://" + context.DOMAIN_NAME;

    const twiml = new Twilio.twiml.VoiceResponse();

    // Ask user for decision
    if (!event.Digits) {
      let attempts = 0;
      // If a user does not input digits then the twiml will be repeated
      // to a maximum of 3 times before hang up
      do {
        const gather = twiml.gather({
          input: ["dtmf"],
          timeout: 5,
          action: encodeURI(
            domain +
              `/requestCallback?from=${event.from}&taskSid=${event.taskSid}&workflowSid=${event.workflowSid}&queue=${event.queue}&queueSkill=${event.queueSkill}`
          ),
        });
        gather.say(
          { voice: "Polly.Lupe-Neural", language: "es-US" },
          "En este momento, nuestro equipo se encuentra ocupado. Si deseas que te devolvamos la llamada, presiona 1 y déjanos tus datos. Si deseas seguir esperando, presiona 2."
        );
        attempts += 1;
      } while (attempts < 3);

      callback(null, twiml);
    } else {
      // Will log callback, check number
      if (event.Digits === "1") {
        let attempts = 0;
        do {
          const gather = twiml.gather({
            input: ["dtmf"],
            timeout: 5,
            action: encodeURI(
              domain +
                `/collectNumber?from=${event.from}&taskSid=${event.taskSid}&queue=${event.queue}&queueSkill=${event.queueSkill}`
            ),
          });
          gather.say(
            { voice: "Polly.Lupe-Neural", language: "es-US" },
            "Si deseas que te devolvamos la llamada al número desde el cual nos llamas, presiona 1. Si deseas ingresar un número diferente, presiona 2. "
          );
          attempts += 1;
        } while (attempts < 3);

        callback(null, twiml);
      } else {
        // Push the user back to the workflow they came from. Up the priority
        // by one so that the user doesn't get placed behind callers that have
        // entered the queue since they left. The additional attribute tells
        // taskrouter to not request again as they have declined.
        twiml
          .enqueue({ workflowSid: event.workflowSid })
          .task({ priority: 2 }, JSON.stringify({ callback_offerred: "true" }));
        callback(null, twiml);
      }
    }
  };
