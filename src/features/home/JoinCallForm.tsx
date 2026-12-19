'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, KeyRound, Shuffle, User, Video } from 'lucide-react';
import {
  PARTICIPANT_NAME_MAX_LENGTH,
  ROOM_CODE_MAX_LENGTH,
  generateRandomRoomCode,
  isValidParticipantName,
  isValidRoomCode,
  normalizeParticipantName,
  normalizeRoomCode,
} from '@/lib/room-code';

const SESSION_NAME_KEY = 'parenttalk:name';

interface FormErrors {
  name?: string;
  roomCode?: string;
}

function sanitizeRoomCodeInput(rawValue: string): string {
  return rawValue
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, ROOM_CODE_MAX_LENGTH);
}

export function JoinCallForm() {
  const router = useRouter();
  const nameInputRef = useRef<HTMLInputElement>(null);
  const roomCodeInputRef = useRef<HTMLInputElement>(null);

  const [participantName, setParticipantName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [generatedAnnouncement, setGeneratedAnnouncement] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    try {
      const savedName = window.sessionStorage.getItem(SESSION_NAME_KEY);
      if (savedName) {
        const normalized = normalizeParticipantName(savedName).slice(
          0,
          PARTICIPANT_NAME_MAX_LENGTH,
        );
        if (normalized) {
          setParticipantName(normalized);
        }
      }
    } catch {
      // Private Safari mode can restrict sessionStorage access.
    }

    function handlePageShow(event: PageTransitionEvent) {
      if (event.persisted) {
        setIsSubmitting(false);
      }
    }

    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, []);

  function handleNameChange(value: string) {
    setParticipantName(value);
    if (errors.name) {
      setErrors((prev) => ({ ...prev, name: undefined }));
    }
  }

  function handleRoomCodeChange(value: string) {
    const formatted = sanitizeRoomCodeInput(value);
    setRoomCode(formatted);
    if (errors.roomCode) {
      setErrors((prev) => ({ ...prev, roomCode: undefined }));
    }
  }

  function handleGenerateCode() {
    const nextCode = generateRandomRoomCode();
    setRoomCode(nextCode);
    setErrors((prev) => ({ ...prev, roomCode: undefined }));
    setGeneratedAnnouncement(`Ny rumkode lavet: ${nextCode}`);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const normalizedName = normalizeParticipantName(participantName);
    const normalizedCode = normalizeRoomCode(roomCode);
    const nextErrors: FormErrors = {};

    if (!normalizedName) {
      nextErrors.name = 'Skriv venligst dit navn, så den anden kan se, hvem der er med.';
    } else if (!isValidParticipantName(normalizedName)) {
      nextErrors.name = `Navnet må højst være ${PARTICIPANT_NAME_MAX_LENGTH} tegn.`;
    }

    if (!normalizedCode) {
      nextErrors.roomCode =
        'Skriv en rumkode på 4–6 tal eller bogstaver, eller tryk på "Lav tilfældig kode".';
    } else if (!isValidRoomCode(normalizedCode)) {
      nextErrors.roomCode = 'Rumkoden skal bestå af 4–6 tal eller bogstaver (A–Z og 0–9).';
    }

    if (nextErrors.name || nextErrors.roomCode) {
      setErrors(nextErrors);
      if (nextErrors.name) {
        nameInputRef.current?.focus();
      } else if (nextErrors.roomCode) {
        roomCodeInputRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      window.sessionStorage.setItem(SESSION_NAME_KEY, normalizedName);
    } catch {
      // Private Safari mode can block sessionStorage writes.
    }

    router.push(
      `/room/${encodeURIComponent(normalizedCode)}?name=${encodeURIComponent(normalizedName)}`,
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-5 sm:gap-6"
      aria-label="Start et videoopkald"
    >
      {/* Dit navn */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="participant-name"
          className="flex items-center gap-2 text-base font-semibold text-ink"
        >
          <User className="h-4 w-4 text-sage-600" aria-hidden="true" />
          <span>Dit navn</span>
        </label>
        <input
          ref={nameInputRef}
          id="participant-name"
          name="participantName"
          type="text"
          value={participantName}
          onChange={(event) => handleNameChange(event.target.value)}
          placeholder="F.eks. Mor, Far eller Emma"
          maxLength={PARTICIPANT_NAME_MAX_LENGTH}
          autoComplete="name"
          enterKeyHint="next"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'participant-name-error' : undefined}
          className={`min-h-14 w-full touch-manipulation rounded-2xl border bg-white px-4 text-lg text-ink placeholder:text-ink-muted/70 transition-colors focus:outline-none focus:ring-4 ${
            errors.name
              ? 'border-[#c84b3e] focus:border-[#c84b3e] focus:ring-[#c84b3e]/20'
              : 'border-cream-300 hover:border-sage-200 focus:border-sage-600 focus:ring-sage-500/20'
          }`}
        />
        {errors.name ? (
          <p
            id="participant-name-error"
            role="alert"
            className="flex items-start gap-2 text-sm font-medium text-[#b53d31]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errors.name}</span>
          </p>
        ) : null}
      </div>

      {/* Rumkode + Lav tilfældig kode */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label
            htmlFor="room-code"
            className="flex items-center gap-2 text-base font-semibold text-ink"
          >
            <KeyRound className="h-4 w-4 text-sage-600" aria-hidden="true" />
            <span>Rumkode</span>
          </label>
          <span id="room-code-hint" className="text-sm text-ink-muted">
            4–6 tal eller bogstaver
          </span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <input
            ref={roomCodeInputRef}
            id="room-code"
            name="roomCode"
            type="text"
            inputMode="text"
            value={roomCode}
            onChange={(event) => handleRoomCodeChange(event.target.value)}
            placeholder="F.eks. 4829"
            maxLength={ROOM_CODE_MAX_LENGTH}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="characters"
            spellCheck={false}
            enterKeyHint="go"
            aria-invalid={Boolean(errors.roomCode)}
            aria-describedby={
              errors.roomCode ? 'room-code-hint room-code-error' : 'room-code-hint'
            }
            className={`min-h-14 w-full min-w-0 flex-1 touch-manipulation rounded-2xl border bg-white px-4 text-lg font-semibold uppercase tracking-[0.2em] text-ink placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-muted/70 transition-colors focus:outline-none focus:ring-4 ${
              errors.roomCode
                ? 'border-[#c84b3e] focus:border-[#c84b3e] focus:ring-[#c84b3e]/20'
                : 'border-cream-300 hover:border-sage-200 focus:border-sage-600 focus:ring-sage-500/20'
            }`}
          />

          <button
            type="button"
            onClick={handleGenerateCode}
            className="inline-flex min-h-14 shrink-0 touch-manipulation items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl border border-sage-200 bg-sage-50 px-5 text-base font-semibold text-sage-800 transition-colors hover:bg-sage-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sage-500/25 active:bg-sage-200/80"
          >
            <Shuffle className="h-5 w-5 text-sage-700" aria-hidden="true" />
            <span>Lav tilfældig kode</span>
          </button>
        </div>

        {errors.roomCode ? (
          <p
            id="room-code-error"
            role="alert"
            className="flex items-start gap-2 text-sm font-medium text-[#b53d31]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errors.roomCode}</span>
          </p>
        ) : null}

        <span className="sr-only" aria-live="polite">
          {generatedAnnouncement}
        </span>
      </div>

      {/* Start opkald */}
      <div className="pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[60px] w-full touch-manipulation items-center justify-center gap-3 rounded-2xl bg-sage-600 px-6 text-lg font-semibold text-white shadow-soft transition-colors hover:bg-sage-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sage-500/35 active:bg-sage-800 disabled:cursor-wait disabled:opacity-80"
        >
          <Video className="h-6 w-6" aria-hidden="true" />
          <span>{isSubmitting ? 'Åbner opkald...' : 'Start opkald'}</span>
        </button>
      </div>
    </form>
  );
}
