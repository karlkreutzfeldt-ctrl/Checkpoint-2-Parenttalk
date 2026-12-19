'use client';

import { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';

interface CallEndedBannerProps {
  initialVisible: boolean;
}

export function CallEndedBanner({ initialVisible }: CallEndedBannerProps) {
  const [visible, setVisible] = useState(initialVisible);

  if (!visible) {
    return null;
  }

  function handleDismiss() {
    setVisible(false);
    try {
      if (typeof window !== 'undefined' && window.location.search.includes('ended=1')) {
        window.history.replaceState(null, '', '/');
      }
    } catch {
      // Ignore history API restrictions in embedded or private browsing contexts.
    }
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-between gap-3 rounded-2xl border border-sage-200 bg-sage-50 px-4 py-3 text-sage-800 shadow-soft"
    >
      <div className="flex items-center gap-3">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-sage-600" aria-hidden="true" />
        <p className="text-sm font-medium leading-snug sm:text-base">
          Opkaldet blev afsluttet. Klar til et nyt opkald når I vil.
        </p>
      </div>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Luk besked"
        className="flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-xl text-sage-700 transition-colors hover:bg-sage-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sage-600 focus-visible:ring-offset-2 focus-visible:ring-offset-sage-50 active:bg-sage-200/70"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
