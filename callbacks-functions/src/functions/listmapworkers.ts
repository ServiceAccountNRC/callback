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
  MapId?: string;
};

type MyContext = {
  SYNC_SERVICE_SID?: string;
};

/**
 * public twilio function exposed on the /listmapworkers path.
 * protected via flex token, (admin/supervisors only).
 * returns an object with a JSON array of the worker identitys that can access the given map id.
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
    if (event.TokenResult === undefined || event.MapId === undefined) {
      return callback(null, response("Error, missing fields from event", 400));
    }

    //bug check context
    if (context.SYNC_SERVICE_SID === undefined) {
      return callback(null, response("Error, missing keys from context", 500));
    }

    // parse identity, check roles from request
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
      const client = context.getTwilioClient();

      const permissions = await client.sync
        .services(context.SYNC_SERVICE_SID)
        .syncMaps(event.MapId)
        .syncMapPermissions.list();

      const workerIdentities = permissions.map((e) => e.identity) || [];

      return callback(null, response({ workerIdentities }, 200));
    } catch (e) {
      //bad
      callback(e);
    }
  }
);
