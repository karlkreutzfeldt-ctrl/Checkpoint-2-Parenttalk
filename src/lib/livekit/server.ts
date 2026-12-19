import { randomUUID } from 'node:crypto';
import { AccessToken, type VideoGrant } from 'livekit-server-sdk';
import type { TokenResponse } from '@/lib/types';

/**
 * Server-only LiveKit configuration and JWT token minting utilities.
 * Never import this module from any Client Component (`'use client'`).
 */

export const REQUIRED_LIVEKIT_ENV_VARS = [
  'LIVEKIT_API_KEY',
  'LIVEKIT_API_SECRET',
  'NEXT_PUBLIC_LIVEKIT_URL',
] as const;

export type LiveKitEnvVar = (typeof REQUIRED_LIVEKIT_ENV_VARS)[number];

export interface LiveKitServerConfig {
  apiKey: string;
  apiSecret: string;
  serverUrl: string;
}

export interface CreateLiveKitTokenParams {
  roomName: string;
  participantName: string;
}

const MISSING_ENV_MESSAGE =
  'LiveKit-nøgler mangler i .env.local. Udfyld LIVEKIT_API_KEY, LIVEKIT_API_SECRET og NEXT_PUBLIC_LIVEKIT_URL, og genstart derefter serveren.';

const INVALID_URL_MESSAGE =
  'NEXT_PUBLIC_LIVEKIT_URL i .env.local er ugyldig. Den skal begynde med wss:// eller ws://, og serveren skal derefter genstartes.';

const TOKEN_TTL = '4h';

export class LiveKitConfigError extends Error {
  readonly code = 'MISSING_ENV' as const;
  readonly missingVars: LiveKitEnvVar[];

  constructor(message: string, missingVars: LiveKitEnvVar[]) {
    super(message);
    this.name = 'LiveKitConfigError';
    this.missingVars = missingVars;
  }
}

function assertServerContext(): void {
  if (typeof window !== 'undefined') {
    throw new Error('src/lib/livekit/server.ts må kun bruges på serveren.');
  }
}

function isValidLiveKitUrl(value: string): boolean {
  if (!value.startsWith('wss://') && !value.startsWith('ws://')) {
    return false;
  }

  try {
    const parsed = new URL(value);
    return (
      (parsed.protocol === 'wss:' || parsed.protocol === 'ws:') &&
      parsed.hostname.length > 0
    );
  } catch {
    return false;
  }
}

/**
 * Reads and validates LiveKit credentials strictly from server `process.env`.
 */
export function getLiveKitServerConfig(): LiveKitServerConfig {
  assertServerContext();

  const apiKey = process.env.LIVEKIT_API_KEY?.trim() ?? '';
  const apiSecret = process.env.LIVEKIT_API_SECRET?.trim() ?? '';
  const serverUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL?.trim() ?? '';

  const missingVars: LiveKitEnvVar[] = [];
  if (apiKey.length === 0) missingVars.push('LIVEKIT_API_KEY');
  if (apiSecret.length === 0) missingVars.push('LIVEKIT_API_SECRET');
  if (serverUrl.length === 0) missingVars.push('NEXT_PUBLIC_LIVEKIT_URL');

  if (missingVars.length > 0) {
    throw new LiveKitConfigError(MISSING_ENV_MESSAGE, missingVars);
  }

  if (!isValidLiveKitUrl(serverUrl)) {
    throw new LiveKitConfigError(INVALID_URL_MESSAGE, [
      'NEXT_PUBLIC_LIVEKIT_URL',
    ]);
  }

  return {
    apiKey,
    apiSecret,
    serverUrl,
  };
}

/**
 * Generates a unique, LiveKit-safe participant identity per join session so
 * two tabs or devices using the same display name never disconnect each other.
 */
export function createParticipantIdentity(participantName: string): string {
  const slug = participantName
    .toLowerCase()
    .replace(/æ/g, 'ae')
    .replace(/ø/g, 'oe')
    .replace(/å/g, 'aa')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24);

  const prefix = slug.length > 0 ? slug : 'deltager';
  const suffix = randomUUID().slice(0, 8);
  return `${prefix}-${suffix}`;
}

/**
 * Mints a real LiveKit JWT for joining a room with audio, video, and data
 * channel permissions (data publishing prepares Fase 2 shared activities).
 */
export async function createLiveKitToken({
  roomName,
  participantName,
}: CreateLiveKitTokenParams): Promise<TokenResponse> {
  const { apiKey, apiSecret, serverUrl } = getLiveKitServerConfig();
  const identity = createParticipantIdentity(participantName);

  const accessToken = new AccessToken(apiKey, apiSecret, {
    identity,
    name: participantName,
    ttl: TOKEN_TTL,
  });

  const grant: VideoGrant = {
    roomJoin: true,
    room: roomName,
    canPublish: true,
    canSubscribe: true,
    canPublishData: true,
  };

  accessToken.addGrant(grant);
  const token = await accessToken.toJwt();

  return {
    token,
    serverUrl,
    roomName,
    participantName,
  };
}
