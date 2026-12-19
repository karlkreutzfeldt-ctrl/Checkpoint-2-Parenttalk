'use client';

import { useState } from 'react';
import {
  useLocalParticipant,
  useRoomContext,
} from '@livekit/components-react';
import { Mic, MicOff, PhoneOff, Video, VideoOff } from 'lucide-react';
import { mapMediaErrorToNotice, type MediaNotice } from './error-utils';

interface CallControlsProps {
  onPrepareEndCall?: () => void;
  onEndCall: () => void;
  onMediaNotice: (notice: MediaNotice | null) => void;
}

export function CallControls({
  onPrepareEndCall,
  onEndCall,
  onMediaNotice,
}: CallControlsProps) {
  const room = useRoomContext();
  const { isMicrophoneEnabled, isCameraEnabled, localParticipant } =
    useLocalParticipant();

  const [isTogglingMic, setIsTogglingMic] = useState(false);
  const [isTogglingCam, setIsTogglingCam] = useState(false);
  const [isEndingCall, setIsEndingCall] = useState(false);

  async function handleToggleMicrophone() {
    if (isTogglingMic || isEndingCall) return;
    setIsTogglingMic(true);
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
      onMediaNotice(null);
    } catch (error) {
      onMediaNotice(mapMediaErrorToNotice(error, 'audioinput'));
    } finally {
      setIsTogglingMic(false);
    }
  }

  async function handleToggleCamera() {
    if (isTogglingCam || isEndingCall) return;
    setIsTogglingCam(true);
    try {
      await localParticipant.setCameraEnabled(!isCameraEnabled);
      onMediaNotice(null);
    } catch (error) {
      onMediaNotice(mapMediaErrorToNotice(error, 'videoinput'));
    } finally {
      setIsTogglingCam(false);
    }
  }

  async function handleEndCall() {
    if (isEndingCall) return;
    setIsEndingCall(true);
    onPrepareEndCall?.();
    try {
      await room.disconnect();
    } catch {
      // Even if disconnect throws while already closing, continue navigating out cleanly.
    } finally {
      onEndCall();
    }
  }

  return (
    <nav
      aria-label="Opkaldsknapper"
      className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
    >
      {/* Microphone toggle */}
      <button
        type="button"
        onClick={handleToggleMicrophone}
        disabled={isTogglingMic || isEndingCall}
        aria-pressed={isMicrophoneEnabled}
        className={`inline-flex min-h-[60px] min-w-[168px] flex-1 items-center justify-center gap-3 rounded-2xl border-2 px-5 py-3 text-base font-bold shadow-soft transition active:scale-[0.98] disabled:opacity-60 touch-manipulation select-none sm:min-h-[64px] sm:flex-none sm:px-7 sm:text-lg ${
          isMicrophoneEnabled
            ? 'border-cream-300 bg-cream-50 text-ink hover:bg-cream-200'
            : 'border-warmamber-600 bg-warmamber-500 text-white hover:bg-warmamber-600'
        }`}
      >
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            isMicrophoneEnabled
              ? 'bg-sage-100 text-sage-700'
              : 'bg-white/20 text-white'
          }`}
        >
          {isMicrophoneEnabled ? (
            <Mic className="h-5 w-5" aria-hidden="true" />
          ) : (
            <MicOff className="h-5 w-5" aria-hidden="true" />
          )}
        </span>
        <span>
          {isMicrophoneEnabled ? 'Slå mikrofon fra' : 'Slå mikrofon til'}
        </span>
      </button>

      {/* Camera toggle */}
      <button
        type="button"
        onClick={handleToggleCamera}
        disabled={isTogglingCam || isEndingCall}
        aria-pressed={isCameraEnabled}
        className={`inline-flex min-h-[60px] min-w-[168px] flex-1 items-center justify-center gap-3 rounded-2xl border-2 px-5 py-3 text-base font-bold shadow-soft transition active:scale-[0.98] disabled:opacity-60 touch-manipulation select-none sm:min-h-[64px] sm:flex-none sm:px-7 sm:text-lg ${
          isCameraEnabled
            ? 'border-cream-300 bg-cream-50 text-ink hover:bg-cream-200'
            : 'border-warmamber-600 bg-warmamber-500 text-white hover:bg-warmamber-600'
        }`}
      >
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            isCameraEnabled
              ? 'bg-sage-100 text-sage-700'
              : 'bg-white/20 text-white'
          }`}
        >
          {isCameraEnabled ? (
            <Video className="h-5 w-5" aria-hidden="true" />
          ) : (
            <VideoOff className="h-5 w-5" aria-hidden="true" />
          )}
        </span>
        <span>{isCameraEnabled ? 'Slå kamera fra' : 'Slå kamera til'}</span>
      </button>

      {/* End call */}
      <button
        type="button"
        onClick={handleEndCall}
        disabled={isEndingCall}
        className="inline-flex min-h-[60px] min-w-[176px] flex-1 items-center justify-center gap-3 rounded-2xl border-2 border-[#AD3B2F] bg-[#C84B3E] px-6 py-3 text-base font-bold text-white shadow-soft transition hover:bg-[#AD3B2F] active:scale-[0.98] disabled:opacity-70 touch-manipulation select-none sm:min-h-[64px] sm:flex-none sm:px-8 sm:text-lg"
      >
        <PhoneOff className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>{isEndingCall ? 'Afslutter...' : 'Afslut opkald'}</span>
      </button>
    </nav>
  );
}
