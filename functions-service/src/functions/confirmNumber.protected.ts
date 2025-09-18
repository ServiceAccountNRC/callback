// Imports global types
import "@twilio-labs/serverless-runtime-types";
// Fetches specific types
import { ServerlessFunctionSignature } from "@twilio-labs/serverless-runtime-types/types";

import { BaseContext } from "../types";
// eslint-disable-next-line @typescript-eslint/no-var-requires

type CallbackEvent = {
  from: string;
  taskSid: string;
  queue: string;
  queueSkill: string;
  Digits: string;
};

// This function catches a users input of the phone number
// to be called back on.
export const handler: ServerlessFunctionSignature<BaseContext, CallbackEvent> =
  (context, event, callback) => {
    const domain = "https://" + context.DOMAIN_NAME;

    const twiml = new Twilio.twiml.VoiceResponse();

    if (event.Digits === "1") {
      twiml.say(
        { voice: "Polly.Lupe-Neural", language: "es-US" },
        "Por favor, deja tu nombre completo después de la señal."
      );
      
      twiml.record({
        playBeep: true,
        action: encodeURI(
          domain +
            `/collectName?from=${event.from}&taskSid=${event.taskSid}&queue=${event.queue}&queueSkill=${event.queueSkill}`
        ),
        method: "POST",
        finishOnKey: "#",
        maxLength: 30,
      });
    } else {
      // Number is not correct. Gather the number they want to be called
      // back on again.
      let attempts = 0;
      do {
        const gather = twiml.gather({
          input: ["dtmf"],
          timeout: 20,
          finishOnKey: "#",
          action: encodeURI(
            domain +
              `/collectNewNumber?from=${event.from}&taskSid=${event.taskSid}&queue=${event.queue}&queueSkill=${event.queueSkill}&attempts=${++attempts}`
          ),
        });
        gather.say(
          { voice: "Polly.Lupe-Neural", language: "es-US" },
          "Por favor, ingresa el número al cual deseas que te devolvamos la llamada y finaliza con la tecla número."
        );
        attempts += 1;
      } while (attempts < 3);
    }

    callback(null, twiml);
  };
