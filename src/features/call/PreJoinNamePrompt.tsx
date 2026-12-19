'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, User, Video } from 'lucide-react';
import {
  isValidParticipantName,
  normalizeParticipantName,
  PARTICIPANT_NAME_MAX_LENGTH,
} from '@/lib/room-code';

interface PreJoinNamePromptProps {
  roomCode: string;
  onSubmit: (participantName: string) => void;
}

export function PreJoinNamePrompt({
  roomCode,
  onSubmit,
}: PreJoinNamePromptProps) {
  const [nameInput, setNameInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeParticipantName(nameInput);

    if (!isValidParticipantName(normalized)) {
      setValidationError('Skriv venligst dit navn, før du deltager i opkaldet.');
      return;
    }

    setValidationError(null);
    onSubmit(normalized);
  }

  return (
    <main className="relative flex min-h-dvh-safe flex-col items-center justify-center overflow-y-auto bg-cream-100 safe-area-inset">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-sage-100/70 blur-3xl" />
        <div className="absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-warmamber-100/80 blur-3xl" />
      </div>

      <div className="relative flex w-full max-w-lg justify-center px-5 py-8">
        <section
          aria-labelledby="prejoin-heading"
          className="w-full rounded-3xl border border-cream-300 bg-cream-50 p-6 shadow-card sm:p-8"
        >
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-100 text-sage-700">
            <Video className="h-7 w-7" aria-hidden="true" />
          </div>

          <span className="mb-2 inline-flex items-center rounded-full border border-cream-300 bg-cream-100 px-4 py-1 text-sm font-semibold text-sage-800">
            Rumkode: <span className="ml-1.5 tracking-widest">{roomCode}</span>
          </span>

          <h1
            id="prejoin-heading"
            className="text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            Hvad hedder du?
          </h1>
          <p className="mt-2 text-base text-ink-muted">
            Skriv dit navn, så den anden deltager kan se, hvem der er med i
            rummet.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label
              htmlFor="prejoin-name-input"
              className="flex items-center gap-2 text-base font-semibold text-ink"
            >
              <User className="h-4 w-4 text-sage-600" aria-hidden="true" />
              <span>Dit navn</span>
            </label>

            <input
              id="prejoin-name-input"
              name="participantName"
              type="text"
              autoComplete="name"
              autoFocus
              maxLength={PARTICIPANT_NAME_MAX_LENGTH}
              value={nameInput}
              onChange={(event) => {
                setNameInput(event.target.value);
                if (validationError) setValidationError(null);
              }}
              placeholder="F.eks. Mor, Far eller Emma"
              aria-invalid={Boolean(validationError)}
              aria-describedby={
                validationError ? 'prejoin-name-error' : undefined
              }
              className="min-h-[56px] w-full rounded-2xl border-2 border-cream-300 bg-white px-4 py-3 text-lg text-ink placeholder:text-ink-muted/60 focus:border-sage-600 focus:outline-none focus:ring-4 focus:ring-sage-100"
            />

            {validationError ? (
              <p
                id="prejoin-name-error"
                role="alert"
                className="text-sm font-medium text-[#C84B3E]"
              >
                {validationError}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[60px] w-full items-center justify-center gap-2.5 rounded-2xl bg-sage-600 px-6 py-3.5 text-lg font-bold text-white shadow-soft transition hover:bg-sage-700 active:scale-[0.98] touch-manipulation"
          >
            <Video className="h-5 w-5" aria-hidden="true" />
            <span>Deltag i opkald</span>
          </button>

          <Link
            href="/"
            className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl border border-cream-300 bg-cream-100/70 px-5 py-3 text-base font-semibold text-ink-muted transition hover:bg-cream-200 hover:text-ink touch-manipulation"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Tilbage til forsiden</span>
          </Link>
        </form>
        </section>
      </div>
    </main>
  );
}
