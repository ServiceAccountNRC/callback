interface ApiResponse<T> {
  statusCode: number;
  responseObj?: T;
  error?: string;
}

async function callTwilioFunction<T>(
  functionName: string,
  flexAccessToken: string,
  // eslint-disable-next-line @typescript-eslint/ban-types
  requestData?: object,
  skipReadingResponseBody?: boolean
): Promise<ApiResponse<T>> {
  try {
    const searchParams = new URLSearchParams({
      Token: flexAccessToken,
    });

    if (requestData) {
      Object.keys(requestData).forEach((key) => {
        if (Object.prototype.hasOwnProperty.call(requestData, key)) {
          console.log(key)
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          searchParams.set(
            `${key[0].toUpperCase()}${key.substring(1)}`,
            (requestData as any)[key]
          );
        }
      });
    }


    const res = await fetch(
      `${process.env.REACT_APP_API_BASE_URL}/${functionName}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        },
        body: searchParams,
      }
    );

    if (res.ok) {
      try {
        const resData = skipReadingResponseBody
          ? undefined
          : ((await res.json()) as T); //NOTE: not runtime safe
        return {
          statusCode: res.status,
          responseObj: resData,
        };
      } catch (err) {
        console.error(err);
        return {
          statusCode: res.status,
          error: "failed to parse response returned by server",
        };
      }
    } else {
      return {
        statusCode: res.status,
        error: `${res.status} - ${res.statusText || ""}`,
      };
    }
  } catch (err) {
    let errorMessage = "failed to call api";
    if (
      typeof err === "object" &&
      Object.prototype.hasOwnProperty.call(err, "message")
    ) {
      errorMessage = `${errorMessage} - ${err.message}`;
    }
    return {
      statusCode: 0,
      error: errorMessage,
    };
  }
}

export function recycleCallback(
  flexAccessToken: string,
  mapId: string,
  mapItemId: string,
  toNumberWithCountry: string
): Promise<ApiResponse<void>> {
  return callTwilioFunction(
    "recycle-callback",
    flexAccessToken,
    {
      mapId,
      mapItemId,
      toNumberWithCountry,
    },
    true
  );
}
