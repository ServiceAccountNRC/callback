export type BaseContext = {
  ACCOUNT_SID: string;
  AUTH_TOKEN: string;
  SYNC_SERVICE_SID: string;
  SYNC_API_KEY: string;
  SYNC_API_SECRET: string;
};

export type FlexTokenEvent<T = void> = {
  Token: string;
} & T;

export type FlexTokenValidationResponse = {
  code: number;
  worker_sid: string;
  roles: string[];
  realm_user_id: unknown | null;
  valid: boolean;
  expiration: Date;
  message: string | null;
  identity: string;
};
