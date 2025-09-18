// Imports global types
import "@twilio-labs/serverless-runtime-types";
// Fetches specific types
import {
  Context,
  ServerlessCallback,
  ServerlessFunctionSignature,
} from "@twilio-labs/serverless-runtime-types/types";

import { response } from "../util";
import { fetchAndRemoveMapItem } from "../services/syncService";

type MyEvent = {
  MapId?: string;
  MapItemId?: string;
  TokenResult?: any;
};

type MyContext = {
  SYNC_SERVICE_SID?: string;
  WORKSPACE_SID?: string;
};

/**
 * public twilio function exposed on the /completecallback path.
 * marks the mapItem as complete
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
      event.MapId === undefined ||
      event.MapItemId === undefined ||
      event.TokenResult === undefined
    ) {
      callback(
        null,
        response("Missing fields in event for complete callback", 400)
      );
      return;
    }

    //bug check context
    if (
      context.SYNC_SERVICE_SID === undefined ||
      context.WORKSPACE_SID === undefined
    ) {
      return callback(
        null,
        response("Missing fields in context for complete callback", 500)
      );
    }

    //get client
    const client = context.getTwilioClient();

    //call function
    const goodResult = await fetchAndRemoveMapItem(
      client,
      context.SYNC_SERVICE_SID,
      event.MapId,
      event.MapItemId,
      event.TokenResult.identity
    );

    if (goodResult) {
      return callback(null, response(undefined, 200));
    } else {
      return callback(null, response("Failed to complete callback", 500));
    }
  }
);
