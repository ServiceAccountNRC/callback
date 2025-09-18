// Imports global types
import "@twilio-labs/serverless-runtime-types";
// Fetches specific types
import { ServerlessFunctionSignature } from "@twilio-labs/serverless-runtime-types/types";
import moment from "moment-timezone";

import { BaseContext } from "../types";
import { response } from "../util";

type OutOfHoursEvent = {
  name: string;
};

// Calculates whether the current time is during the opening hours
// of NRC Colombia
export const handler: ServerlessFunctionSignature<
  BaseContext,
  OutOfHoursEvent
> = (context, event, callback) => {
  const currentTime = new Date();

  const timeInET = Number(moment.tz(currentTime, "America/Bogota").format("H"));
  const dayInET = Number(moment.tz(currentTime, "America/Bogota").format("d"));
  console.log("Current time in ET is: " + timeInET);

  // Between 8am & 6pm on Monday to Saturday
  if (timeInET >= 8 && timeInET <= 18 && dayInET > 0 && dayInET <= 6) {
    callback(null, response("true", 200));
  } else {
    callback(null, response("false", 200));
  }
};
