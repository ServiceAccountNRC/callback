// Imports global types
import "@twilio-labs/serverless-runtime-types";
// Fetches specific types
import {
  Context,
  ServerlessCallback,
  ServerlessFunctionSignature,
} from "@twilio-labs/serverless-runtime-types/types";
import { response } from "../util";
import { updateWorkerDocument } from "../services/syncService";

type MyEvent = {
  TokenResult?: any;
  MapId?: string;
  WorkerIdentity?: string;
  Action?: string;
};

type MyContext = {
  SYNC_SERVICE_SID?: string;
  TASKROUTER_WORKSPACE_SID?: string;
};

/**
 * public twilio function exposed on the /updatemapworker path.
 * protected via flex token, (admin/supervisors only).
 * adds/removes worker from given sync map and updates relevant sync document.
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
      event.MapId === undefined ||
      event.WorkerIdentity === undefined ||
      event.Action === undefined
    ) {
      return callback(null, response("Error, missing fields from event", 400));
    }

    //bug check context
    if (
      context.TASKROUTER_WORKSPACE_SID === undefined ||
      context.SYNC_SERVICE_SID === undefined
    ) {
      return callback(null, response("Error, missing keys from context", 500));
    }

    // parse identity, check roles and parse mapId/workerIdentity from request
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

    const service = context
      .getTwilioClient()
      .sync.services(context.SYNC_SERVICE_SID);

    if (event.Action === "add") {
      //for add, update permissions first, then trigger update on doc (to notify client need to sync new map)
      try {
        await service
          .syncMaps(event.MapId)
          .syncMapPermissions(event.WorkerIdentity)
          .update({ read: true, write: true, manage: false });

        await updateWorkerDocument(
          service,
          event.WorkerIdentity,
          event.MapId,
          "add"
        );
      } catch (e) {
        callback(e);
        return;
      }
    } else if (event.Action === "remove") {
      //for remove, update doc first (so active client will stop listening to map) and remove underlying permission
      try {
        await updateWorkerDocument(
          service,
          event.WorkerIdentity,
          event.MapId,
          "remove"
        );

        await service
          .syncMaps(event.MapId)
          .syncMapPermissions(event.WorkerIdentity)
          .remove();
      } catch (e) {
        callback(e);
        return;
      }
    } else {
      //if control gets here invalid action
      return callback(
        null,
        response(
          // eslint-disable-next-line quotes
          'Invalid request: action must be one of: "add" or "remove"',
          400
        )
      );
    }

    //if it gets to hear function has run successfully
    callback(null, response(undefined, 200));
  }
);
