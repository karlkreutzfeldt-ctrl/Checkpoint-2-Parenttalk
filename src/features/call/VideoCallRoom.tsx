'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LiveKitRoom } from '@livekit/components-react';
import {
  DisconnectReason,
  type MediaDeviceFailure,
  type RoomOptions,
} from 'livekit-client';
import { Loader2 } from 'lucide-react';
import {
  isValidParticipantName,
  normalizeParticipantName,
} from '@/lib/room-code';
import type {
  TokenErrorResponse,
  TokenRequest,
  TokenResponse,
} from '@/lib/types';
import { CallErrorState } from './CallErrorState';
import { CallStage } from './CallStage';
import { PreJoinNamePrompt } from './PreJoinNamePrompt';
import {
  isMediaPermissionOrDeviceError,
  mapDisconnectReasonToDanish,
  mapMediaDeviceFailureToNotice,
  mapMediaErrorToNotice,
  type CallErrorInfo,
  type MediaNotice,
} from './error-utils';

const STORAGE_NAME_KEY = 'parenttalk:name';

const ROOM_OPTIONS: RoomOptions = {
  adaptiveStream: true,
  dynacast: true,
};

interface VideoCallRoomProps {
  roomCode: string;
  initialName?: string;
}

function readStoredName(): string {
  try {
    const stored = window.sessionStorage.getItem(STORAGE_NAME_KEY);
    if (!stored) return '';
    const normalized = normalizeParticipantName(stored);
    return isValidParticipantName(normalized) ? normalized : '';
  } catch {
    return '';
  }
}

function saveStoredName(name: string): void {
  try {
    window.sessionStorage.setItem(STORAGE_NAME_KEY, name);
  } catch {
    // Safari private mode or restricted storage should never block joining.
  }
}

export function VideoCallRoom({ roomCode, initialName }: VideoCallRoomProps) {
  const router = useRouter();

  const normalizedInitialName = normalizeParticipantName(initialName ?? '');
  const hasValidInitialName = isValidParticipantName(normalizedInitialName);

  const [participantName, setParticipantName] = useState<string>(
    hasValidInitialName ? normalizedInitialName : '',
  );
  const [nameResolved, setNameResolved] = useState<boolean>(
    hasValidInitialName,
  );
  const [session, setSession] = useState<TokenResponse | null>(null);
  const [isLoadingToken, setIsLoadingToken] = useState<boolean>(false);
  const [fatalError, setFatalError] = useState<CallErrorInfo | null>(null);
  const [mediaNotice, setMediaNotice] = useState<MediaNotice | null>(null);
  const [attemptId, setAttemptId] = useState<number>(0);

  const isIntentionalLeaveRef = useRef<boolean>(false);
  const hasNavigatedOutRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Resolve participant name from query param or sessionStorage on client mount.
  useEffect(() => {
    if (hasValidInitialName) {
      saveStoredName(normalizedInitialName);
      setParticipantName(normalizedInitialName);
      setNameResolved(true);
      return;
    }

    const storedName = readStoredName();
    if (storedName) {
      setParticipantName(storedName);
    }
    setNameResolved(true);
  }, [hasValidInitialName, normalizedInitialName]);

  // Fetch a real LiveKit token from POST /api/token once we have a valid name.
  useEffect(() => {
    if (!nameResolved || !participantName) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    async function fetchToken() {
      setIsLoadingToken(true);
      setFatalError(null);
      setMediaNotice(null);
      setSession(null);

      try {
        const payload: TokenRequest = {
          roomCode,
          participantName,
        };

        const response = await fetch('/api/token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
          cache: 'no-store',
          signal: controller.signal,
        });

        let data: unknown = null;
        try {
          data = await response.json();
        } catch {
          data = null;
        }

        if (!active || controller.signal.aborted) return;

        if (!response.ok) {
          const errorBody = (data ?? {}) as Partial<TokenErrorResponse>;

          if (errorBody.code === 'MISSING_ENV') {
            setFatalError({
              kind: 'missing_env',
              message: errorBody.error,
              missingVars: errorBody.missingVars,
            });
            return;
          }

          if (errorBody.code === 'INVALID_INPUT') {
            setFatalError({
              kind: 'invalid_input',
              message: errorBody.error,
            });
            return;
          }

          setFatalError({
            kind: 'connection',
            message:
              errorBody.error ||
              'Kunne ikke oprette forbindelse til opkaldsserveren. Prøv igen om et øjeblik.',
          });
          return;
        }

        const tokenData = data as Partial<TokenResponse> | null;
        if (
          !tokenData ||
          typeof tokenData.token !== 'string' ||
          tokenData.token.length === 0 ||
          typeof tokenData.serverUrl !== 'string' ||
          tokenData.serverUrl.length === 0
        ) {
          setFatalError({
            kind: 'connection',
            message:
              'Serveren returnerede et ufuldstændigt opkaldssvar. Prøv venligst igen.',
          });
          return;
        }

        setSession({
          token: tokenData.token,
          serverUrl: tokenData.serverUrl,
          roomName: tokenData.roomName ?? roomCode,
          participantName: tokenData.participantName ?? participantName,
        });
      } catch (error) {
        if (!active || controller.signal.aborted) return;
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }

        setFatalError({
          kind: 'connection',
          message:
            'Kunne ikke få kontakt til serveren. Tjek din internetforbindelse og prøv igen.',
        });
      } finally {
        if (active && !controller.signal.aborted) {
          setIsLoadingToken(false);
        }
      }
    }

    void fetchToken();

    return () => {
      active = false;
      controller.abort();
    };
  }, [nameResolved, participantName, roomCode, attemptId]);

  const navigateHomeAfterEnd = useCallback(() => {
    if (hasNavigatedOutRef.current) return;
    hasNavigatedOutRef.current = true;
    router.push('/?ended=1');
  }, [router]);

  const handlePrepareEndCall = useCallback(() => {
    isIntentionalLeaveRef.current = true;
  }, []);

  const handleEndCall = useCallback(() => {
    isIntentionalLeaveRef.current = true;
    navigateHomeAfterEnd();
  }, [navigateHomeAfterEnd]);

  const handleRetry = useCallback(() => {
    isIntentionalLeaveRef.current = false;
    hasNavigatedOutRef.current = false;
    setFatalError(null);
    setMediaNotice(null);
    setSession(null);
    setAttemptId((prev) => prev + 1);
  }, []);

  const handleNameSubmit = useCallback((submittedName: string) => {
    saveStoredName(submittedName);
    setParticipantName(submittedName);
    setFatalError(null);
  }, []);

  const handleMediaDeviceFailure = useCallback(
    (failure?: MediaDeviceFailure, kind?: MediaDeviceKind) => {
      if (!isMountedRef.current) return;
      setMediaNotice(mapMediaDeviceFailureToNotice(failure, kind));
    },
    [],
  );

  const handleRoomError = useCallback((error: Error) => {
    if (!isMountedRef.current) return;

    if (isMediaPermissionOrDeviceError(error)) {
      setMediaNotice(mapMediaErrorToNotice(error));
      return;
    }

    setFatalError({
      kind: 'connection',
      message:
        'Kunne ikke oprette forbindelse til LiveKit-serveren. Tjek din internetforbindelse og dine indstillinger i .env.local, og prøv igen.',
    });
  }, []);

  const handleRoomDisconnected = useCallback(
    (reason?: DisconnectReason) => {
      if (!isMountedRef.current) return;

      if (isIntentionalLeaveRef.current) {
        navigateHomeAfterEnd();
        return;
      }

      if (reason === DisconnectReason.CLIENT_INITIATED) {
        return;
      }

      setFatalError({
        kind: 'connection',
        message: mapDisconnectReasonToDanish(reason),
      });
    },
    [navigateHomeAfterEnd],
  );

  const handleDismissMediaNotice = useCallback(() => {
    setMediaNotice(null);
  }, []);

  if (!nameResolved) {
    return (
      <LoadingScreen
        title="Gør rummet klar..."
        subtitle={`Rumkode ${roomCode}`}
      />
    );
  }

  if (!participantName) {
    return (
      <PreJoinNamePrompt roomCode={roomCode} onSubmit={handleNameSubmit} />
    );
  }

  if (fatalError) {
    return (
      <CallErrorState
        error={fatalError}
        roomCode={roomCode}
        onRetry={handleRetry}
      />
    );
  }

  if (isLoadingToken || !session) {
    return (
      <LoadingScreen
        title="Forbinder til opkaldet..."
        subtitle={`Gør klar til rum ${roomCode} som ${participantName}`}
      />
    );
  }

  return (
    <LiveKitRoom
      key={`${session.roomName}-${attemptId}`}
      token={session.token}
      serverUrl={session.serverUrl}
      connect
      video
      audio
      options={ROOM_OPTIONS}
      onMediaDeviceFailure={handleMediaDeviceFailure}
      onError={handleRoomError}
      onDisconnected={handleRoomDisconnected}
      className="h-dvh-safe w-full overflow-hidden"
    >
      <CallStage
        roomCode={roomCode}
        participantName={session.participantName}
        mediaNotice={mediaNotice}
        onDismissMediaNotice={handleDismissMediaNotice}
        onMediaNotice={setMediaNotice}
        onPrepareEndCall={handlePrepareEndCall}
        onEndCall={handleEndCall}
      />
    </LiveKitRoom>
  );
}

function LoadingScreen({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <main className="flex min-h-dvh-safe flex-col items-center justify-center bg-cream-100 safe-area-inset text-center">
      <div className="flex w-full max-w-md flex-col items-center px-5 py-8">
        <div className="flex w-full flex-col items-center gap-4 rounded-3xl border border-cream-300 bg-cream-50 p-8 shadow-card">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-100 text-sage-700">
            <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            {title}
          </h1>
          <p className="text-base text-ink-muted">{subtitle}</p>
        </div>
      </div>
    </main>
  );
}
