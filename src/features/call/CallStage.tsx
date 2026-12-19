'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  isTrackReference,
  RoomAudioRenderer,
  StartAudio,
  useConnectionState,
  useIsSpeaking,
  useTracks,
  VideoTrack,
  type TrackReferenceOrPlaceholder,
} from '@livekit/components-react';
import {
  ConnectionState,
  ParticipantEvent,
  Track,
  type Participant,
} from 'livekit-client';
import {
  AlertCircle,
  Check,
  Copy,
  Loader2,
  MicOff,
  Users,
  Video,
  VideoOff,
} from 'lucide-react';
import { CallControls } from './CallControls';
import { getParticipantInitials, type MediaNotice } from './error-utils';

interface CallStageProps {
  roomCode: string;
  participantName: string;
  mediaNotice: MediaNotice | null;
  onDismissMediaNotice: () => void;
  onMediaNotice: (notice: MediaNotice | null) => void;
  onPrepareEndCall?: () => void;
  onEndCall: () => void;
  /**
   * Reserved split-screen slot for Fase 2 (fælles tegnetavle / spil)
   * rendered beside the video layout without modifying LiveKit connection logic.
   */
  activityPanel?: ReactNode;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea fallback for restricted Safari contexts.
    }
  }

  if (typeof document === 'undefined') return false;

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export function CallStage({
  roomCode,
  participantName,
  mediaNotice,
  onDismissMediaNotice,
  onMediaNotice,
  onPrepareEndCall,
  onEndCall,
  activityPanel,
}: CallStageProps) {
  const connectionState = useConnectionState();
  const cameraTracks = useTracks(
    [{ source: Track.Source.Camera, withPlaceholder: true }],
    { onlySubscribed: false },
  );

  const [copiedCode, setCopiedCode] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleCopyRoomCode() {
    const ok = await copyTextToClipboard(roomCode);
    if (!ok) return;

    setCopiedCode(true);
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = setTimeout(() => {
      setCopiedCode(false);
    }, 2500);
  }

  const localTrack = cameraTracks.find((track) => track.participant.isLocal);
  const remoteTracks = cameraTracks.filter(
    (track) => !track.participant.isLocal,
  );
  const totalParticipants = Math.max(cameraTracks.length, 1);
  const isConnecting =
    connectionState === ConnectionState.Connecting && cameraTracks.length === 0;
  const isReconnecting =
    connectionState === ConnectionState.Reconnecting ||
    connectionState === ConnectionState.SignalReconnecting;
  const isWaitingAlone = remoteTracks.length === 0;
  const orderedTiles = [...remoteTracks, ...(localTrack ? [localTrack] : [])];

  return (
    <div className="flex h-dvh-safe w-full flex-col overflow-hidden bg-[#232A25] text-cream-50">
      {/* Real remote audio output + Safari/iPadOS autoplay unlock button */}
      <RoomAudioRenderer />

      {/* Top status bar */}
      <header className="flex shrink-0 items-center justify-between gap-3 pt-safe-top pt-safe-x pb-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="hidden items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 backdrop-blur-sm sm:inline-flex">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sage-600 text-white">
              <Video className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold tracking-tight text-cream-50">
              ParentTalk
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyRoomCode}
            title="Kopiér rumkode"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-sm font-semibold text-cream-50 backdrop-blur-sm transition hover:bg-white/15 active:scale-[0.98] touch-manipulation"
          >
            <span className="text-cream-200/80">Rumkode:</span>
            <span className="font-mono text-base font-bold tracking-widest text-white">
              {roomCode}
            </span>
            {copiedCode ? (
              <Check
                className="h-4 w-4 text-sage-200"
                aria-label="Rumkode kopieret"
              />
            ) : (
              <Copy
                className="h-4 w-4 text-cream-200/80"
                aria-hidden="true"
              />
            )}
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-cream-50 backdrop-blur-sm">
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 rounded-full ${
                connectionState === ConnectionState.Connected
                  ? 'bg-emerald-400'
                  : 'animate-pulse bg-warmamber-500'
              }`}
            />
            <span>
              {isReconnecting
                ? 'Genopretter...'
                : connectionState === ConnectionState.Connected
                  ? 'Forbundet'
                  : 'Forbinder...'}
            </span>
          </span>

          <span className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-cream-50 backdrop-blur-sm sm:inline-flex">
            <Users className="h-4 w-4 text-sage-200" aria-hidden="true" />
            <span>
              {totalParticipants}{' '}
              {totalParticipants === 1 ? 'deltager' : 'deltagere'}
            </span>
          </span>
        </div>
      </header>

      {/* Safari / iPadOS audio unlock button (automatically hidden when audio is allowed) */}
      <div className="pointer-events-none flex shrink-0 justify-center pt-safe-x">
        <StartAudio
          label="Tryk for at slå lyden til"
          className="pointer-events-auto my-1.5 inline-flex min-h-[52px] items-center justify-center gap-2 !rounded-full !border-2 !border-warmamber-600 !bg-warmamber-500 !px-6 !py-2.5 !text-base !font-bold !text-white !shadow-card transition hover:!bg-warmamber-600 active:scale-[0.98] touch-manipulation"
        />
      </div>

      {/* Non-crashing Danish notice when camera or microphone fails/is denied */}
      {mediaNotice ? (
        <div className="shrink-0 pt-safe-x pb-2">
          <div
            role="status"
            aria-live="polite"
            className="mx-auto flex max-w-4xl items-start justify-between gap-3 rounded-2xl border border-warmamber-200 bg-warmamber-50 px-4 py-3 text-ink shadow-soft"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-warmamber-600"
                aria-hidden="true"
              />
              <div className="text-sm leading-snug sm:text-base">
                <p className="font-bold text-ink">{mediaNotice.title}</p>
                <p className="mt-0.5 text-ink-muted">
                  {mediaNotice.description}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onDismissMediaNotice}
              className="shrink-0 rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2 text-sm font-semibold text-ink transition hover:bg-cream-200 touch-manipulation"
            >
              Luk
            </button>
          </div>
        </div>
      ) : null}

      {/* Main extensible call stage (Fase 2 split-screen ready) */}
      <main className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden py-2 pt-safe-x lg:flex-row">
        <section
          aria-label="Videodeltagere"
          className="relative flex min-h-0 min-w-0 flex-1 overflow-hidden"
        >
          {isConnecting ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-4 rounded-3xl border border-white/10 bg-[#2F3832] p-6 text-center">
              <Loader2
                className="h-10 w-10 animate-spin text-sage-200"
                aria-hidden="true"
              />
              <div>
                <p className="text-xl font-bold text-cream-50">
                  Forbinder til rum {roomCode}...
                </p>
                <p className="mt-1 text-base text-cream-200/80">
                  Et øjeblik, så starter videoopkaldet.
                </p>
              </div>
            </div>
          ) : isWaitingAlone ? (
            <div className="grid h-full w-full min-h-0 grid-cols-1 grid-rows-2 gap-3 sm:gap-4 landscape:grid-cols-2 landscape:grid-rows-1 md:grid-cols-2 md:grid-rows-1">
              {localTrack ? (
                <ParticipantTile
                  trackRef={localTrack}
                  fallbackLocalName={participantName}
                />
              ) : (
                <LocalFallbackTile name={participantName} />
              )}

              <WaitingForParticipantCard
                roomCode={roomCode}
                copiedCode={copiedCode}
                onCopyCode={handleCopyRoomCode}
              />
            </div>
          ) : (
            <div
              className={`grid h-full w-full min-h-0 gap-3 sm:gap-4 ${
                orderedTiles.length === 2
                  ? 'grid-cols-1 grid-rows-2 landscape:grid-cols-2 landscape:grid-rows-1 md:grid-cols-2 md:grid-rows-1'
                  : 'auto-rows-fr grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {orderedTiles.map((trackRef) => (
                <ParticipantTile
                  key={`${trackRef.participant.sid || trackRef.participant.identity}-${trackRef.source}`}
                  trackRef={trackRef}
                  fallbackLocalName={participantName}
                />
              ))}
            </div>
          )}
        </section>

        {/* Reserved Fase 2 split-screen activity panel container */}
        {activityPanel ? (
          <aside
            aria-label="Fælles aktivitet"
            className="flex min-h-0 flex-1 overflow-hidden rounded-3xl border border-cream-300 bg-cream-50 text-ink shadow-card lg:max-w-[50%]"
          >
            {activityPanel}
          </aside>
        ) : null}
      </main>

      {/* Bottom large child-friendly call controls */}
      <footer className="shrink-0 pt-2 pt-safe-x pt-safe-bottom">
        <div className="mx-auto w-full max-w-3xl">
          <CallControls
            onPrepareEndCall={onPrepareEndCall}
            onEndCall={onEndCall}
            onMediaNotice={onMediaNotice}
          />
        </div>
      </footer>
    </div>
  );
}

interface ParticipantTileProps {
  trackRef: TrackReferenceOrPlaceholder;
  fallbackLocalName: string;
}

function useParticipantMicrophoneEnabled(participant: Participant): boolean {
  const [isEnabled, setIsEnabled] = useState<boolean>(
    () => participant.isMicrophoneEnabled,
  );

  useEffect(() => {
    const sync = () => {
      setIsEnabled(participant.isMicrophoneEnabled);
    };

    sync();

    participant.on(ParticipantEvent.TrackMuted, sync);
    participant.on(ParticipantEvent.TrackUnmuted, sync);
    participant.on(ParticipantEvent.TrackPublished, sync);
    participant.on(ParticipantEvent.TrackUnpublished, sync);
    participant.on(ParticipantEvent.LocalTrackPublished, sync);
    participant.on(ParticipantEvent.LocalTrackUnpublished, sync);

    return () => {
      participant.off(ParticipantEvent.TrackMuted, sync);
      participant.off(ParticipantEvent.TrackUnmuted, sync);
      participant.off(ParticipantEvent.TrackPublished, sync);
      participant.off(ParticipantEvent.TrackUnpublished, sync);
      participant.off(ParticipantEvent.LocalTrackPublished, sync);
      participant.off(ParticipantEvent.LocalTrackUnpublished, sync);
    };
  }, [participant]);

  return isEnabled;
}

function ParticipantTile({
  trackRef,
  fallbackLocalName,
}: ParticipantTileProps) {
  const { participant } = trackRef;
  const isLocal = participant.isLocal;
  const displayName =
    participant.name?.trim() || (isLocal ? fallbackLocalName : 'Deltager');
  const isMicEnabled = useParticipantMicrophoneEnabled(participant);
  const isSpeaking = useIsSpeaking(participant);

  const hasActiveVideo =
    isTrackReference(trackRef) &&
    !trackRef.publication.isMuted &&
    Boolean(trackRef.publication.track);

  return (
    <div
      className={`relative flex h-full min-h-0 w-full min-w-0 items-center justify-center overflow-hidden rounded-3xl border-2 bg-[#2F3832] transition-colors ${
        isSpeaking ? 'border-sage-500' : 'border-white/10'
      }`}
    >
      {hasActiveVideo && isTrackReference(trackRef) ? (
        <VideoTrack
          trackRef={trackRef}
          playsInline
          className={`h-full w-full object-cover ${isLocal ? '-scale-x-100' : ''}`}
        />
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-sage-200/30 bg-sage-700/80 text-3xl font-bold text-cream-50 shadow-soft sm:h-28 sm:w-28 sm:text-4xl">
            {getParticipantInitials(displayName)}
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <p className="text-xl font-bold text-cream-50 sm:text-2xl">
              {displayName}
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/30 px-3.5 py-1 text-sm font-medium text-cream-200">
              <VideoOff className="h-4 w-4" aria-hidden="true" />
              <span>Kamera er slukket</span>
            </span>
          </div>
        </div>
      )}

      {/* Subtle bottom gradient for badge legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/55 to-transparent"
      />

      {/* Name & microphone state badge */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
        <span className="inline-flex max-w-[75%] items-center gap-2 truncate rounded-full bg-black/55 px-4 py-1.5 text-sm font-bold text-white backdrop-blur-md sm:text-base">
          <span className="truncate">
            {displayName}
            {isLocal ? ' (Dig)' : ''}
          </span>
        </span>

        {!isMicEnabled ? (
          <span
            aria-label={`${displayName} har slået mikrofonen fra`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-warmamber-500 px-3 py-1.5 text-xs font-bold text-white shadow-soft sm:text-sm"
          >
            <MicOff className="h-4 w-4" aria-hidden="true" />
            <span>Lydløs</span>
          </span>
        ) : null}
      </div>
    </div>
  );
}

function LocalFallbackTile({ name }: { name: string }) {
  return (
    <div className="relative flex h-full min-h-0 w-full min-w-0 flex-col items-center justify-center gap-3 overflow-hidden rounded-3xl border-2 border-white/10 bg-[#2F3832] p-6 text-center">
      <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-sage-200/30 bg-sage-700/80 text-3xl font-bold text-cream-50 shadow-soft sm:h-28 sm:w-28 sm:text-4xl">
        {getParticipantInitials(name)}
      </div>
      <p className="text-xl font-bold text-cream-50">{name} (Dig)</p>
      <span className="inline-flex items-center gap-1.5 rounded-full bg-black/30 px-3.5 py-1 text-sm font-medium text-cream-200">
        <VideoOff className="h-4 w-4" aria-hidden="true" />
        <span>Klargør kamera...</span>
      </span>
    </div>
  );
}

interface WaitingForParticipantCardProps {
  roomCode: string;
  copiedCode: boolean;
  onCopyCode: () => void;
}

function WaitingForParticipantCard({
  roomCode,
  copiedCode,
  onCopyCode,
}: WaitingForParticipantCardProps) {
  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col items-center justify-center overflow-y-auto rounded-3xl border border-cream-300 bg-cream-50 p-5 text-center text-ink shadow-card sm:p-8">
      <div className="flex max-w-md flex-col items-center gap-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-sage-100 px-4 py-1.5 text-sm font-semibold text-sage-800">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 animate-pulse rounded-full bg-sage-600"
          />
          <span>Klar i rummet</span>
        </div>

        <div className="w-full rounded-2xl border-2 border-cream-300 bg-cream-100 px-6 py-4">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-muted sm:text-sm">
            Rumkode
          </p>
          <p className="mt-1 font-mono text-4xl font-extrabold tracking-[0.22em] text-ink sm:text-5xl">
            {roomCode}
          </p>
        </div>

        <p className="text-lg font-semibold leading-snug text-ink sm:text-xl">
          Venter på at den anden deltager kommer ind...
        </p>

        <p className="text-sm leading-relaxed text-ink-muted sm:text-base">
          Indtast rumkoden <strong>{roomCode}</strong> på den anden iPad eller
          enhed for at starte opkaldet sammen.
        </p>

        <button
          type="button"
          onClick={onCopyCode}
          className={`inline-flex min-h-[56px] w-full max-w-xs items-center justify-center gap-2.5 rounded-2xl px-6 py-3 text-lg font-bold shadow-soft transition active:scale-[0.98] touch-manipulation ${
            copiedCode
              ? 'bg-sage-700 text-white'
              : 'bg-sage-600 text-white hover:bg-sage-700'
          }`}
        >
          {copiedCode ? (
            <>
              <Check className="h-5 w-5" aria-hidden="true" />
              <span>Kode kopieret!</span>
            </>
          ) : (
            <>
              <Copy className="h-5 w-5" aria-hidden="true" />
              <span>Kopiér kode</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
