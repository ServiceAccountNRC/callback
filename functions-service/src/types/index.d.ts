export type BaseContext = {
  ACCOUNT_SID: string;
  AUTH_TOKEN: string;
  WORKSPACE_SID: string;
  SYNC_SERVICE_SID: string;
  DOMAIN_NAME: string;
};

export type FlexTokenEvent<T> = {
  Token?: string;
} & T;

export type ParsedFlexTokenEvent<T> = {
  parsedToken: FlexTokenValidationResponse;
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
