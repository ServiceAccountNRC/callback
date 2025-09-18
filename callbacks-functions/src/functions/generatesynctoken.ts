// Imports global types
import "@twilio-labs/serverless-runtime-types";
// Fetches specific types
import {
  Context,
  ServerlessCallback,
  ServerlessFunctionSignature,
} from "@twilio-labs/serverless-runtime-types/types";
import AccessToken, { SyncGrant } from "twilio/lib/jwt/AccessToken";

import { BaseContext, FlexTokenEvent } from "../types";
import { response, validateFlexToken } from "../util";

export const handler: ServerlessFunctionSignature<BaseContext, FlexTokenEvent> =
async (
    context: Context<BaseContext>,
    event: FlexTokenEvent,
    callback: ServerlessCallback
  ) => {
    const validatedToken = await validateFlexToken(context, event, callback);
    if (validatedToken) {
      const syncGrant = new SyncGrant({
        serviceSid: context.SYNC_SERVICE_SID,
      });

      console.log(context.ACCOUNT_SID);
      console.log(context.SYNC_API_KEY);
      console.log(context.SYNC_API_SECRET);
      const token = new AccessToken(
        context.ACCOUNT_SID,
        context.SYNC_API_KEY,
        context.SYNC_API_SECRET
      );
      token.addGrant(syncGrant);
      token.identity = "flexInstance";

      return callback(null, response({ Token: token.toJwt() }, 200));
    } else {
      return callback(null, response(undefined, 500));
    }
  };
