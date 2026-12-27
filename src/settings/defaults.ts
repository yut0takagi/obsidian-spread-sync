import { SpreadSyncSettings } from "./types";

export const DEFAULT_SETTINGS: SpreadSyncSettings = {
  encryptedRefreshToken: null,
  tokenExpiresAt: null,
  accountEmail: null,
  aliases: {},
  staleTTLMinutes: 5,
  staleWhileRevalidate: true,
  fetchOnOpen: true,
  refetchOnOnline: false,
  debugLog: false,
  apiEndpointOverride: null,
  oauthClientId: "",
  oauthClientSecret: "",
};

export const SHEETS_ENDPOINT = "https://sheets.googleapis.com/v4/spreadsheets";

/** The access token is sent to the endpoint, so only Google's API hosts over HTTPS are allowed. */
export function isGoogleEndpoint(url: string): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname.endsWith(".googleapis.com") && !u.username && !u.password;
  } catch {
    return false;
  }
}

/** The endpoint to use for a saved override; one that is not allowed is ignored. */
export function sheetsEndpoint(override: string | null): string {
  return override && isGoogleEndpoint(override) ? override : SHEETS_ENDPOINT;
}

export const DRIVE_ENDPOINT = (override: string | null) =>
  override ?? "https://www.googleapis.com/drive/v3/files";

export const OAUTH_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";
export const OAUTH_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";

export const OAUTH_SCOPES = [
  "https://www.googleapis.com/auth/spreadsheets",
  "https://www.googleapis.com/auth/drive.metadata.readonly",
];
