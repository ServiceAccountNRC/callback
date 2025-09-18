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
  TASKROUTER_WORKSPACE_SID?: string;
};

/**
 * public twilio function exposed on the /listworkers path.
 * protected via flex token (any user).
 * returns an object with a JSON array of the workers in the task router workspace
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
      return callback(null, response("Error, missing fields from event", 400));
    }

    //bug check context
    if (context.TASKROUTER_WORKSPACE_SID === undefined) {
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

    try {
      //all good, is admin or supervisor (return results)
      const client = context.getTwilioClient();

      const workers = await client.taskrouter
        .workspaces(context.TASKROUTER_WORKSPACE_SID)
        .workers.list();

      return callback(null, response({ workers }, 200));
    } catch (e) {
      //bad
      callback(e);
    }
  }
);
