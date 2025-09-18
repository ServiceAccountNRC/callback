import "@twilio-labs/serverless-runtime-types";
import {
  EnvironmentVariables,
  ServerlessCallback,
  ServerlessFunctionSignature,
  TwilioResponse,
} from "@twilio-labs/serverless-runtime-types/types";
import { validator } from "twilio-flex-token-validator";
import {
  BaseContext,
  FlexTokenEvent,
  FlexTokenValidationResponse,
} from "../types";

export function response(
  body?: string | Record<string, unknown>,
  statusCode?: number
): TwilioResponse {
  // Create a custom Twilio Response
  // Set the CORS headers to allow Flex to make an HTTP request to the Twilio Function
  const response = new Twilio.Response();
  response.appendHeader("Access-Control-Allow-Origin", "*");
  response.appendHeader("Access-Control-Allow-Headers", "Content-Type");
  response.appendHeader("Access-Control-Allow-Methods", "OPTIONS,POST,GET");

  if (body) {
    if (typeof body === "string") {
      response.appendHeader("Content-Type", "text/plain");
    } else if (typeof body === "object") {
      response.appendHeader("Content-Type", "application/json");
    } else {
      throw new Error("unsupported body type");
    }
    response.setBody(body);
  }

  if (statusCode) {
    response.setStatusCode(statusCode);
  }
  return response;
}

export const withPreflightCheck = <C extends EnvironmentVariables, E>(
  serverlessFunction: ServerlessFunctionSignature<C, E>
): ServerlessFunctionSignature<C, E> => {
  return (context, event, callback) => {
    if (Object.keys(event).length === 0) return callback(null, response());

    return serverlessFunction(context, event, callback);
  };
};

export const validateFlexToken = async <T>(
  context: BaseContext,
  event: FlexTokenEvent<T>,
  callback: ServerlessCallback
): Promise<FlexTokenValidationResponse | void> => {
  if (!event.Token || event.Token.trim().length === 0) {
    return callback(null, response(undefined, 401));
  }

  const { ACCOUNT_SID, AUTH_TOKEN } = context;

  try {
    const validationResult = (await validator(
      event.Token,
      ACCOUNT_SID,
      AUTH_TOKEN
    )) as FlexTokenValidationResponse;

    if (validationResult.valid) {
      return validationResult;
    } else {
      return callback(null, response(undefined, 403));
    }
  } catch (error) {
    return callback(null, response(undefined, 403));
  }
};

export const backoff = (waitTime: number = 1000): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, waitTime));
}
