// Imports global types
import "@twilio-labs/serverless-runtime-types";
// Fetches specific types
import { ServerlessFunctionSignature } from "@twilio-labs/serverless-runtime-types/types";

import { BaseContext } from "../types";
import { response } from "../util";

import { v4 as uuidv4 } from "uuid";

type IvrCompleteEvent = {
  channelSid: string;
  name: string;
  phoneNumber: string;
  queue: string;
  mapName: string;
};

// Logs a callback request from a user calling in
export const handler: ServerlessFunctionSignature<
  BaseContext,
  IvrCompleteEvent
> = async (context, event, callback) => {
  if (!event.name || !event.phoneNumber) {
    return callback(null, response(undefined, 400));
  }

  if (context.SYNC_SERVICE_SID === undefined) {
    return callback(null, response(undefined, 500));
  }

  const client = context.getTwilioClient();

  const syncService = client.sync.services(context.SYNC_SERVICE_SID);

  try {
    await syncService.syncMaps(event.mapName).syncMapItems.create({
      key: uuidv4(),
      data: {
        initialCallDate: new Date().toISOString(),
        channelSid: event.channelSid,
        name: event.name,
        phoneNumber: event.phoneNumber,
        queue: event.queue,
        beenContacted: false,
        completed: false,
        completedBy: "",
        completedAt: "",
      },
    });
  } catch (err) {
    console.log(err);
    return callback(null, response(undefined, 500));
  }

  return callback(null, response(undefined, 201));
};
