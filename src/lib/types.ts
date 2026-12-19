export type TokenErrorCode = 'MISSING_ENV' | 'INVALID_INPUT' | 'SERVER_ERROR';

export interface TokenRequest {
  roomCode: string;
  participantName: string;
}

export interface TokenResponse {
  token: string;
  serverUrl: string;
  roomName: string;
  participantName: string;
}

export interface TokenErrorResponse {
  error: string;
  code: TokenErrorCode;
  missingVars?: string[];
}
