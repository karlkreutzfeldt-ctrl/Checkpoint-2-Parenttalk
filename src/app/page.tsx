import { HeartHandshake, Video } from 'lucide-react';
import { CallEndedBanner } from '@/features/home/CallEndedBanner';
import { JoinCallForm } from '@/features/home/JoinCallForm';

interface HomePageProps {
  searchParams?: Promise<{
    ended?: string | string[];
  }>;
}

const STEPS = [
  'Skriv dit navn, så I let kan kende hinanden.',
  'Indtast den samme rumkode på begge enheder — eller lav en ny.',
  'Tryk på Start opkald og sig hej i ro og mag.',
] as const;

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedSearchParams = (await searchParams) ?? {};
  const endedParam = Array.isArray(resolvedSearchParams.ended)
    ? resolvedSearchParams.ended[0]
    : resolvedSearchParams.ended;
  const showCallEndedBanner = endedParam === '1';

  return (
    <main className="relative flex min-h-dvh min-h-dvh-safe flex-col justify-center overflow-x-hidden bg-cream-100 safe-area-inset">
      {/* Subtle warm ambient background shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-sage-100/70 blur-3xl" />
        <div className="absolute -bottom-28 -right-20 h-96 w-96 rounded-full bg-warmamber-100/80 blur-3xl" />
      </div>

      <div className="relative mx-auto flex w-full max-w-5xl flex-col gap-5 px-5 py-6 sm:px-8 md:py-8">
        {showCallEndedBanner ? <CallEndedBanner initialVisible /> : null}

        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-8 lg:gap-10">
          {/* Left column: calm welcome & orientation for iPad landscape */}
          <section className="flex flex-col gap-5 md:col-span-5">
            <div className="inline-flex w-fit items-center gap-2.5 rounded-full border border-cream-300 bg-cream-50/90 px-4 py-2 shadow-soft">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sage-600 text-white">
                <Video className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-base font-bold tracking-tight text-ink">
                ParentTalk
              </span>
            </div>

            <div className="flex flex-col gap-3">
              <h1 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                Rolige videoopkald for forældre og børn
              </h1>
              <p className="text-base leading-relaxed text-ink-muted sm:text-lg">
                Mød hinanden i et trygt og roligt opkaldsrum — helt enkelt og
                uden forstyrrelser.
              </p>
            </div>

            <div className="rounded-3xl border border-cream-300/80 bg-cream-50/80 p-5 shadow-soft">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-sage-800">
                <HeartHandshake className="h-4 w-4 text-sage-600" aria-hidden="true" />
                <span>Sådan kommer I i gang</span>
              </div>
              <ol className="flex flex-col gap-2.5 text-sm leading-snug text-ink-muted sm:text-base">
                {STEPS.map((step, index) => (
                  <li key={step} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-warmamber-100 text-xs font-bold text-warmamber-600">
                      {index + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Right column: focused join card */}
          <section
            aria-labelledby="join-call-heading"
            className="rounded-3xl border border-cream-300 bg-cream-50 p-6 shadow-card sm:p-8 md:col-span-7"
          >
            <div className="mb-6 flex flex-col gap-1">
              <h2
                id="join-call-heading"
                className="text-2xl font-bold tracking-tight text-ink"
              >
                Klar til opkald
              </h2>
              <p className="text-base text-ink-muted">
                Udfyld navn og rumkode for at træde ind i rummet.
              </p>
            </div>

            <JoinCallForm />
          </section>
        </div>
      </div>
    </main>
  );
}
