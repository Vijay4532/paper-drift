"use client";

import { Feather, Shuffle } from "lucide-react";

interface HeroSectionProps {
  totalLetters: number;
  uniqueCities: number;
  isLoading?: boolean;
  onReadRandom: () => void;
  onOpenWriteModal: () => void;
}

export function HeroSection({
  totalLetters,
  uniqueCities,
  isLoading = false,
  onReadRandom,
  onOpenWriteModal,
}: HeroSectionProps) {
  return (
    <section
      id="top"
      className="mx-auto max-w-4xl px-5 pt-16 pb-12 sm:px-8 sm:pt-24 sm:pb-16 text-center"
    >
      {/* Subtle archival overline */}
      <div className="inline-flex items-center gap-2 text-[11.5px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
        <Feather className="h-3 w-3" strokeWidth={1.6} />
        <span>
          {isLoading
            ? "Opening the archive..."
            : `${totalLetters} ${totalLetters === 1 ? "letter" : "letters"} drifting from ${uniqueCities} ${uniqueCities === 1 ? "city" : "cities"}`}
        </span>
      </div>

      {/* Poetic serif headline */}
      <h1 className="mt-6 font-serif text-[clamp(2.35rem,5.4vw,4.1rem)] font-normal leading-[1.11] tracking-[-0.025em] text-[var(--text-primary)]">
        Pull up a chair.
        <br />
        <span className="italic text-[var(--accent)]">
          Someone left a letter open for you.
        </span>
      </h1>

      {/* Subheadline */}
      <p className="mx-auto mt-6 max-w-[34rem] text-[15.5px] sm:text-[16.5px] leading-[1.78] text-[var(--text-secondary)]">
        A quiet room full of handwritten notes, soft quotes, and late-night
        thoughts from strangers who understand how you feel. Read slowly, keep
        what lingers, and leave a page behind whenever you&apos;re ready.
      </p>

      {/* Quiet secondary actions */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <button
          type="button"
          onClick={onReadRandom}
          className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[var(--text-primary)] border-b pb-0.5 transition-colors hover:text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer"
          style={{ borderColor: "var(--border-strong)" }}
        >
          <Shuffle className="h-3.5 w-3.5" strokeWidth={1.7} />
          <span>Open a letter at random</span>
        </button>

        <span
          className="hidden sm:inline text-[var(--border-strong)]"
          aria-hidden="true"
        >
          ·
        </span>

        <button
          type="button"
          onClick={onOpenWriteModal}
          className="text-[13.5px] font-normal text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
        >
          Add your voice to the archive →
        </button>
      </div>
    </section>
  );
}
