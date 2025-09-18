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
  attempts?: string;
  Digits: string;
};

// This function catches a users input of the phone number
// to be called back on.
export const handler: ServerlessFunctionSignature<BaseContext, CallbackEvent> =
  (context, event, callback) => {
    const domain = "https://" + context.DOMAIN_NAME;

    const twiml = new Twilio.twiml.VoiceResponse();

    // number is gooood.
    if (event.Digits.length >= 10) {
      let beneficiaryNumber = event.Digits;
      // Add the country code if the beneficiary did not include this
      if (!beneficiaryNumber.startsWith("57")) {
        beneficiaryNumber = "57" + beneficiaryNumber; 
      }

      let attempts = 0;
      do {
        const gather = twiml.gather({
          input: ["dtmf"],
          timeout: 5,
          finishOnKey: "#",
          action: encodeURI(
            domain +
              `/confirmNumber?from=${beneficiaryNumber}&taskSid=${event.taskSid}&queue=${event.queue}&queueSkill=${event.queueSkill}`
          ),
        });
        gather.say(
          { voice: "Polly.Lupe-Neural", language: "es-US" },
          // Add spaces to the phone number for text to speech to interpret correctly.
          `El número ingresado es ${event.Digits.split('').join(' ')}. Si es correcto, marca uno. Si deseas modificarlos, marca dos.`
        );
        attempts += 1;
      } while (attempts < 3);
    } else {
      // Number is incorrectly formatted. Gather the number they want to be called
      // back on.
      let attempts = parseInt(event.attempts ?? "0");
      if (attempts < 2) {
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
          "El número ingresado no es válido. Por favor, inténtalo de nuevo. Recuerda: ingresa tu número de diez dígitos y finaliza con la tecla número. Si estás ingresando un número fijo, recuerda primero ingresar seis, cero, seguido del indicativo de tu ciudad y el número fijo."
        );
        attempts += 1;
      }
    }

    callback(null, twiml);
  };
