import { NextResponse } from 'next/server';
import {
  createLiveKitToken,
  LiveKitConfigError,
} from '@/lib/livekit/server';
import {
  isValidParticipantName,
  isValidRoomCode,
  normalizeParticipantName,
  normalizeRoomCode,
} from '@/lib/room-code';
import type {
  TokenErrorResponse,
  TokenRequest,
  TokenResponse,
} from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
};

function jsonError(
  body: TokenErrorResponse,
  status: number,
): NextResponse<TokenErrorResponse> {
  return NextResponse.json(body, {
    status,
    headers: NO_STORE_HEADERS,
  });
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function POST(
  request: Request,
): Promise<NextResponse<TokenResponse | TokenErrorResponse>> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonError(
      {
        error: 'Ugyldig forespørgsel. Prøv venligst igen.',
        code: 'INVALID_INPUT',
      },
      400,
    );
  }

  if (!isPlainObject(rawBody)) {
    return jsonError(
      {
        error: 'Ugyldig forespørgsel. Indtast både dit navn og en rumkode.',
        code: 'INVALID_INPUT',
      },
      400,
    );
  }

  const body = rawBody as Partial<Record<keyof TokenRequest, unknown>>;
  const rawRoomCode = typeof body.roomCode === 'string' ? body.roomCode : '';
  const rawParticipantName =
    typeof body.participantName === 'string' ? body.participantName : '';

  const normalizedRoomCode = normalizeRoomCode(rawRoomCode);
  const normalizedParticipantName = normalizeParticipantName(rawParticipantName);

  const validRoomCode = isValidRoomCode(normalizedRoomCode);
  const validParticipantName = isValidParticipantName(
    normalizedParticipantName,
  );

  if (!validParticipantName && !validRoomCode) {
    return jsonError(
      {
        error:
          'Indtast både dit navn og en gyldig rumkode på 4–6 bogstaver eller tal.',
        code: 'INVALID_INPUT',
      },
      400,
    );
  }

  if (!validParticipantName) {
    return jsonError(
      {
        error: 'Indtast et gyldigt navn på mellem 1 og 40 tegn.',
        code: 'INVALID_INPUT',
      },
      400,
    );
  }

  if (!validRoomCode) {
    return jsonError(
      {
        error: 'Rumkoden skal bestå af 4–6 bogstaver eller tal (A–Z, 0–9).',
        code: 'INVALID_INPUT',
      },
      400,
    );
  }

  try {
    const tokenPayload = await createLiveKitToken({
      roomName: normalizedRoomCode,
      participantName: normalizedParticipantName,
    });

    return NextResponse.json(tokenPayload, {
      status: 200,
      headers: NO_STORE_HEADERS,
    });
  } catch (error) {
    if (error instanceof LiveKitConfigError) {
      return jsonError(
        {
          error: error.message,
          code: error.code,
          missingVars: error.missingVars,
        },
        500,
      );
    }

    console.error('[api/token] Kunne ikke generere LiveKit-token.');
    return jsonError(
      {
        error:
          'Kunne ikke oprette forbindelse til opkaldsserveren. Prøv igen om et øjeblik.',
        code: 'SERVER_ERROR',
      },
      500,
    );
  }
}
