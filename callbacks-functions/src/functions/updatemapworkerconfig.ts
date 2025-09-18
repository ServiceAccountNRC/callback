// Imports global types
import "@twilio-labs/serverless-runtime-types";
// Fetches specific types
import {
  Context,
  ServerlessCallback,
  ServerlessFunctionSignature,
} from "@twilio-labs/serverless-runtime-types/types";
import { response } from "../util";

type MyEvent = {
  TokenResult?: any;
  PlaySoundOnMapItemAdded?: string;
};

type MyContext = {
  SYNC_SERVICE_SID?: string;
};

/**
 * public twilio function exposed on the /updatemapworkerconfig path.
 * updates the workers config/sync doc
 * @param {*} context
 * @param {*} event
 * @param {*} callback
 */

const TokenValidator = require("twilio-flex-token-validator").functionValidator;

export const handler: ServerlessFunctionSignature = TokenValidator(
  async function (
    context: Context<MyContext>,
    event: MyEvent,
    callback: ServerlessCallback
  ) {
    //bug check event
    if (
      event.TokenResult === undefined ||
      event.PlaySoundOnMapItemAdded === undefined
    ) {
      return callback(null, response("Error, missing fields from event", 400));
    }

    //bug check context
    if (context.SYNC_SERVICE_SID === undefined) {
      return callback(null, response("Error, missing keys from context", 500));
    }

    //parse / convert event
    const playSoundOnMapItemAdded =
      event.PlaySoundOnMapItemAdded === "true" ? true : false;
    const workerIdentity = event.TokenResult.identity;

    if (!workerIdentity) {
      return callback(
        null,
        response("Invalid request: workerIdentity is missing")
      );
    }

    // get service + doc name
    const service = context
      .getTwilioClient()
      .sync.services(context.SYNC_SERVICE_SID);
    const docName = "CallbackMaps_" + workerIdentity;

    try {
      //fetch doc
      const doc = await service.documents(docName).fetch();

      //update config with event value
      if (!doc.data.config) {
        doc.data.config = {};
      }
      doc.data.config.playSoundOnMapItemAdded = playSoundOnMapItemAdded;

      //update doc
      await service.documents(docName).update({
        data: doc.data,
        ifMatch: doc.revision,
      });

      //good response if here
      return callback(null, response(undefined, 200));
    } catch (e) {
      //bad
      callback(e);
    }
  }
);
