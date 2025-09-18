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
};

type MyContext = {
  SYNC_SERVICE_SID?: string;
};

/**
 * public twilio function exposed on the /listmaps path.
 * protected via flex token (any user).
 * returns an object with a JSON array of the maps that hold callbacks for this system.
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
    if (event.TokenResult === undefined) {
      return callback(
        null,
        response("Error, missing token result from event", 400)
      );
    }

    //bug check context
    if (context.SYNC_SERVICE_SID === undefined) {
      return callback(null, response("Error, missing keys from context", 500));
    }

    // parse identity, check roles
    const userRoles = event.TokenResult.roles;
    if (
      !Array.isArray(userRoles) ||
      userRoles.findIndex((e) => e === "admin" || e === "supervisor") === -1
    ) {
      return callback(
        null,
        response("Permission denied: admin / supervisor role missing", 403)
      );
    }

    //all good, is admin or supervisor (return results)
    const client = context.getTwilioClient();
    try {
      const callbackMapResult = await client.sync
        .services(context.SYNC_SERVICE_SID)
        .documents("CallbackMaps")
        .fetch();

      const callbackMaps =
        callbackMapResult &&
        callbackMapResult.data &&
        callbackMapResult.data.callbackMaps
          ? callbackMapResult.data.callbackMaps
          : [];

      return callback(null, response({ callbackMaps }, 200));
    } catch (e) {
      //bad
      callback(e);
    }
  }
);
