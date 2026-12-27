"use client";

import { useState } from "react";
import { Heart, MapPin, MessageCircle } from "lucide-react";
import { Letter } from "@/types/letter";
import { getMoodColorVar } from "@/lib/letterUtils";

interface LetterCardProps {
  letter: Letter;
  index: number;
  replyCount?: number;
  onOpen: (letter: Letter) => void;
  onToggleResonate: (id: string) => void;
}

export function LetterCard({
  letter,
  index,
  replyCount = 0,
  onOpen,
  onToggleResonate,
}: LetterCardProps) {
  const [pulsing, setPulsing] = useState(false);

  const isQuoteCard =
    letter.mood === "Soft Quotes" || letter.content.trim().length < 280;

  const handleHeartClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onToggleResonate(letter.id);
    setPulsing(true);
    window.setTimeout(() => setPulsing(false), 360);
  };

  // Subtle vertical padding rhythm for an organic editorial masonry feel
  const paddingVariants = ["p-6 sm:p-7", "p-6 sm:p-8", "p-6 sm:p-[26px]"];
  const cardPadding = isQuoteCard
    ? "px-7 py-9 sm:px-9 sm:py-11"
    : paddingVariants[index % paddingVariants.length];

  return (
    <article
      onClick={() => onOpen(letter)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(letter);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Read letter: ${letter.title} from ${letter.city}, ${letter.country}`}
      className={`group animate-letter-rise break-inside-avoid mb-6 cursor-pointer rounded-xl border ${cardPadding} theme-transition hover:-translate-y-[3px]`}
      style={{
        backgroundColor: isQuoteCard
          ? "var(--quote-surface)"
          : "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
        boxShadow: "var(--shadow-card)",
        animationDelay: `${Math.min(index * 45, 360)}ms`,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = "var(--shadow-card-hover)";
        e.currentTarget.style.borderColor = "var(--border-strong)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = "var(--shadow-card)";
        e.currentTarget.style.borderColor = "var(--border-subtle)";
      }}
    >
      {/* Top metadata: Mood tag + subtle stamp code */}
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium tracking-[0.02em] text-[var(--text-secondary)]">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: getMoodColorVar(letter.mood) }}
          />
          {letter.mood}
        </span>

        {letter.stampCode && (
          <span
            className="font-mono text-[10px] tracking-[0.12em] uppercase px-2 py-0.5 rounded border theme-transition"
            style={{
              color: "var(--text-muted)",
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-elevated)",
            }}
          >
            {letter.stampCode}
          </span>
        )}
      </div>

      {isQuoteCard ? (
        /* Frame-worthy centered poetic quote card layout */
        <div className="my-7 text-center">
          <span
            aria-hidden="true"
            className="block font-serif text-[34px] leading-none select-none"
            style={{ color: "var(--accent)", opacity: 0.45 }}
          >
            &ldquo;
          </span>

          <p className="mt-2 font-serif italic text-[20.5px] sm:text-[22px] font-normal leading-[1.62] tracking-[-0.01em] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors duration-300">
            {letter.content.trim()}
          </p>

          <div
            className="mx-auto mt-6 h-px w-8"
            style={{ backgroundColor: "var(--border-strong)" }}
            aria-hidden="true"
          />

          <h2 className="mt-4 font-serif text-[13.5px] font-normal tracking-[0.01em] text-[var(--text-muted)]">
            {letter.title}
          </h2>
        </div>
      ) : (
        /* Standard literary letter card layout */
        <>
          <h2 className="mt-4 font-serif text-[21px] sm:text-[22px] font-normal leading-[1.3] tracking-[-0.015em] text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors duration-200">
            {letter.title}
          </h2>

          <p className="mt-3 line-clamp-3 font-serif text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
            {letter.content}
          </p>
        </>
      )}

      {/* Bottom hairline + Origin & actions */}
      <div
        className="mt-6 flex items-center justify-between gap-3 border-t pt-4 theme-transition"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="inline-flex items-center gap-1.5 min-w-0 text-[12px] text-[var(--text-muted)]">
          <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.6} />
          <span className="truncate">
            {letter.city}, {letter.country}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {replyCount > 0 && (
            <span
              className="inline-flex items-center gap-1 text-[11.5px] tabular-nums text-[var(--text-muted)]"
              title={`${replyCount} ${replyCount === 1 ? "echo" : "echoes"}`}
            >
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>{replyCount}</span>
            </span>
          )}

          <button
            type="button"
            onClick={handleHeartClick}
            aria-pressed={Boolean(letter.hasResonated)}
            aria-label={
              letter.hasResonated
                ? `Remove resonance (${letter.resonates})`
                : `Resonate with this letter (${letter.resonates})`
            }
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] tabular-nums transition-all duration-200 cursor-pointer"
            style={
              letter.hasResonated
                ? {
                    backgroundColor: "var(--heart-soft)",
                    borderColor: "transparent",
                    color: "var(--heart-active)",
                  }
                : {
                    backgroundColor: "transparent",
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-muted)",
                  }
            }
          >
            <Heart
              className={`h-3.5 w-3.5 transition-transform ${
                pulsing ? "animate-heart-pulse" : ""
              }`}
              fill={letter.hasResonated ? "currentColor" : "none"}
              strokeWidth={1.7}
            />
            <span>{letter.resonates}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
