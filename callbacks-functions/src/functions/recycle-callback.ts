// Imports global types
import "@twilio-labs/serverless-runtime-types";
// Fetches specific types
import {
  Context,
  ServerlessCallback,
  ServerlessFunctionSignature,
} from "@twilio-labs/serverless-runtime-types/types";

import { response } from "../util";
import { fetchAndRecycleMapItem } from "../services/syncService";

type MyEvent = {
  MapId?: string;
  MapItemId?: string;
};

type MyContext = {
  SYNC_SERVICE_SID: string;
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
    if (!event.MapId || !event.MapItemId) {
      return callback(
        null,
        response("Missing fields in event for recycle callback", 400)
      );
    }

    //bug check context
    if (!context.SYNC_SERVICE_SID) {
      return callback(
        null,
        response("Missing fields in context for recycle callback", 500)
      );
    }

    //get client
    const client = context.getTwilioClient();

    //call function
    const goodResult = await fetchAndRecycleMapItem(
      client,
      context.SYNC_SERVICE_SID,
      event.MapId,
      event.MapItemId
    );

    if (goodResult.success) {
      return callback(null, response(undefined, 200));
    } else if (goodResult.error === "New request submitted") {
      return callback(null, response({ error: goodResult }, 403));
    } else {
      return callback(null, response("Failed to recycle callback", 500));
    }
  }
);
