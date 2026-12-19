'use client';

import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  RefreshCw,
  ShieldAlert,
  WifiOff,
} from 'lucide-react';
import {
  formatDeviceLabel,
  formatDeviceLabelCapitalized,
  type CallErrorInfo,
} from './error-utils';

interface CallErrorStateProps {
  error: CallErrorInfo;
  roomCode?: string;
  onRetry?: () => void;
}

export function CallErrorState({
  error,
  roomCode,
  onRetry,
}: CallErrorStateProps) {
  const content = getErrorPresentation(error);
  const Icon = content.icon;
  const showRetry = Boolean(onRetry) && error.kind !== 'invalid_room';

  return (
    <main className="relative flex min-h-dvh-safe flex-col items-center justify-center overflow-y-auto bg-cream-100 safe-area-inset">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-sage-100/70 blur-3xl" />
        <div className="absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-warmamber-100/80 blur-3xl" />
      </div>

      <div className="relative flex w-full max-w-xl justify-center px-5 py-8">
        <section
          role="alert"
          aria-live="assertive"
          className="w-full rounded-3xl border border-cream-300 bg-cream-50 p-6 shadow-card sm:p-8"
        >
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-warmamber-100 text-warmamber-600">
            <Icon className="h-8 w-8" aria-hidden="true" />
          </div>

          {roomCode ? (
            <span className="mb-2 inline-flex items-center rounded-full border border-cream-300 bg-cream-100 px-3.5 py-1 text-sm font-semibold text-ink-muted">
              Rumkode: {roomCode}
            </span>
          ) : null}

          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {content.title}
          </h1>

          <p className="mt-3 max-w-md text-base leading-relaxed text-ink-muted sm:text-lg">
            {content.description}
          </p>
        </div>

        {error.kind === 'missing_env' ? (
          <div className="mt-6 rounded-2xl border border-cream-300 bg-cream-100 p-4 text-left">
            <p className="text-sm font-semibold text-ink">
              Manglende miljøvariabler i <code className="font-mono">.env.local</code>:
            </p>
            {error.missingVars && error.missingVars.length > 0 ? (
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {error.missingVars.map((variableName) => (
                  <li
                    key={variableName}
                    className="rounded-xl border border-cream-300 bg-cream-50 px-3 py-1.5 font-mono text-xs font-semibold text-ink sm:text-sm"
                  >
                    {variableName}
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              Tilføj nøglerne fra dit LiveKit-projekt i filen{' '}
              <code className="font-mono font-semibold text-ink">.env.local</code>{' '}
              i projektets rodmappe, og genstart derefter serveren.
            </p>
          </div>
        ) : null}

        {error.kind === 'permission_denied' ? (
          <div className="mt-6 rounded-2xl border border-cream-300 bg-cream-100 p-4 text-left">
            <p className="text-sm font-semibold text-ink">
              Sådan giver du tilladelse i Safari på iPad:
            </p>
            <ol className="mt-2.5 flex flex-col gap-2 text-sm leading-relaxed text-ink-muted">
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-warmamber-100 text-xs font-bold text-warmamber-600">
                  1
                </span>
                <span>
                  Tryk på <strong>aA</strong> eller sideindstillinger i
                  adressefeltet i Safari (eller åbn{' '}
                  <strong>Indstillinger → Safari → Kamera / Mikrofon</strong> på
                  din iPad).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-warmamber-100 text-xs font-bold text-warmamber-600">
                  2
                </span>
                <span>
                  Vælg <strong>Tillad</strong> for både kamera og mikrofon.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-warmamber-100 text-xs font-bold text-warmamber-600">
                  3
                </span>
                <span>
                  Tryk på <strong>Prøv igen</strong> herunder for at starte
                  opkaldet.
                </span>
              </li>
            </ol>
          </div>
        ) : null}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {showRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl bg-sage-600 px-6 py-3.5 text-lg font-semibold text-white shadow-soft transition hover:bg-sage-700 active:scale-[0.98] touch-manipulation"
            >
              <RefreshCw className="h-5 w-5" aria-hidden="true" />
              <span>Prøv igen</span>
            </button>
          ) : null}

          <Link
            href="/"
            className={`inline-flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl px-6 py-3.5 text-lg font-semibold transition active:scale-[0.98] touch-manipulation ${
              showRetry
                ? 'border-2 border-cream-300 bg-cream-50 text-ink hover:bg-cream-200'
                : 'bg-sage-600 text-white shadow-soft hover:bg-sage-700'
            }`}
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            <span>Tilbage til forsiden</span>
          </Link>
        </div>
        </section>
      </div>
    </main>
  );
}

function getErrorPresentation(error: CallErrorInfo): {
  title: string;
  description: string;
  icon: typeof AlertCircle;
} {
  switch (error.kind) {
    case 'invalid_room':
      return {
        title: 'Ugyldig rumkode',
        description:
          'Rumkoden skal bestå af 4–6 bogstaver eller tal (A–Z og 0–9). Gå tilbage til forsiden og indtast rumkoden igen.',
        icon: AlertCircle,
      };
    case 'missing_env':
      return {
        title: 'LiveKit mangler opsætning',
        description:
          error.message ||
          'Serveren mangler LiveKit-nøgler i .env.local, før videoopkald kan starte.',
        icon: ShieldAlert,
      };
    case 'invalid_input':
      return {
        title: 'Kunne ikke åbne opkaldsrummet',
        description:
          error.message ||
          'Kontrollér venligst dit navn og rumkoden, og prøv igen.',
        icon: AlertCircle,
      };
    case 'permission_denied':
      return {
        title: `Adgang til ${formatDeviceLabel(error.deviceKind)} blev afvist`,
        description:
          'ParentTalk har brug for adgang til kamera og mikrofon, så I kan se og høre hinanden i opkaldet.',
        icon: ShieldAlert,
      };
    case 'device_not_found':
      return {
        title: `${formatDeviceLabelCapitalized(error.deviceKind)} blev ikke fundet`,
        description:
          'Vi kunne ikke finde et tilsluttet kamera eller en mikrofon på enheden. Tjek at udstyret er tilsluttet og aktivt, og prøv igen.',
        icon: AlertCircle,
      };
    case 'device_in_use':
      return {
        title: `${formatDeviceLabelCapitalized(error.deviceKind)} bruges af en anden app`,
        description:
          'Luk andre apps eller browserfaner, der bruger kameraet eller mikrofonen, og prøv derefter igen.',
        icon: AlertCircle,
      };
    case 'connection':
    default:
      return {
        title: 'Kunne ikke oprette forbindelse',
        description:
          error.message ||
          'Vi kunne ikke forbinde til videoopkaldet. Tjek din internetforbindelse og prøv igen om et øjeblik.',
        icon: WifiOff,
      };
  }
}
