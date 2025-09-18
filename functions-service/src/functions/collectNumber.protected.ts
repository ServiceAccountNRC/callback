// Imports global types
import "@twilio-labs/serverless-runtime-types";
// Fetches specific types
import { ServerlessFunctionSignature } from "@twilio-labs/serverless-runtime-types/types";

import { BaseContext } from "../types";

type CallbackEvent = {
  from: string;
  taskSid: string;
  queue: string;
  queueSkill: string;
  attempts?: string;
  Digits: string;
};

// This function catches a users decision on whether the number they have called
// on is the one to receive a callback on.
export const handler: ServerlessFunctionSignature<BaseContext, CallbackEvent> =
  (context, event, callback) => {
    const domain = "https://" + context.DOMAIN_NAME;

    const twiml = new Twilio.twiml.VoiceResponse();

    // The current number is correct. Collect their name by voicemail
    if (event.Digits === "1") {
      twiml.say(
        { voice: "Polly.Lupe-Neural", language: "es-US" },
        "Por favor, deja tu nombre nombre completo después de la señal."
      );
      twiml.record({
        playBeep: true,
        action: encodeURI(
          domain +
            `/collectName?from=${"+" + event.from}&taskSid=${
              event.taskSid
            }&queue=${event.queue}&queueSkill=${event.queueSkill}`
        ),
        method: "POST",
        finishOnKey: "#",
        maxLength: 30,
      });
    } else if (event.Digits === "2") {
      // Number is not the same. Gather the number they want to be called
      // back on.
      let attempts = 0;
      do {
      const gather = twiml.gather({
        input: ["dtmf"],
        timeout: 20,
        finishOnKey: "#",
        action: encodeURI(
          domain +
            `/collectNewNumber?from=${event.from}&taskSid=${event.taskSid}&queue=${event.queue}&queueSkill=${event.queueSkill}`
        ),
      });
      gather.say(
        { voice: "Polly.Lupe-Neural", language: "es-US" },
        "Por favor, ingresa el número al cual deseas que te devolvamos la llamada y finaliza con la tecla número."
      );
      attempts += 1;
      } while (attempts < 3);
    } else {
      // Was not an expected digit, try again
      let attempts = parseInt(event.attempts ?? "0");
      if (attempts < 2) {
        const gather = twiml.gather({
          input: ["dtmf"],
          timeout: 5,
          action: encodeURI(
            domain +
              `/collectNumber?from=${event.from}&taskSid=${event.taskSid}&queue=${event.queue}&queueSkill=${event.queueSkill}&attempts=${++attempts}`
          ),
        });
        gather.say(
          { voice: "Polly.Lupe-Neural", language: "es-US" },
          "Si deseas que te devolvamos la llamada al número desde el cual nos llamas, presiona 1. Si deseas ingresar un número diferente, presiona 2. "
        );
        attempts += 1;
      }
    }

    callback(null, twiml);
  };
