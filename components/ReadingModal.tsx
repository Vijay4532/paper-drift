"use client";

import { useEffect, useState } from "react";
import { Clock, Heart, MapPin, MessageCircle, X } from "lucide-react";
import { Letter, type NewReplyInput, type Reply } from "@/types/letter";
import { getMoodColorVar, getReadingTime } from "@/lib/letterUtils";
import { EchoesSection } from "@/components/EchoesSection";

interface ReadingModalProps {
  letter: Letter | null;
  replies: Reply[];
  isLoadingReplies?: boolean;
  theme: "warm" | "midnight";
  onClose: () => void;
  onToggleResonate: (id: string) => void;
  onAddReply: (input: NewReplyInput) => Promise<void>;
}

export function ReadingModal({
  letter,
  replies,
  isLoadingReplies = false,
  theme,
  onClose,
  onToggleResonate,
  onAddReply,
}: ReadingModalProps) {
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    if (!letter) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [letter, onClose]);

  if (!letter) return null;

  const paragraphs = letter.content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const handleResonate = () => {
    onToggleResonate(letter.id);
    setPulsing(true);
    window.setTimeout(() => setPulsing(false), 360);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reading-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10"
    >
      {/* Dimmed backdrop */}
      <div
        onClick={onClose}
        className="animate-backdrop fixed inset-0 backdrop-blur-[3px]"
        style={{ backgroundColor: "var(--backdrop)" }}
      />

      {/* Book-like reading sheet */}
      <div
        className="animate-modal-paper relative z-10 flex max-h-[88vh] w-full max-w-[700px] flex-col overflow-hidden rounded-2xl border theme-transition"
        style={{
          backgroundColor: "var(--bg-modal)",
          borderColor: "var(--border-strong)",
          boxShadow: "var(--shadow-modal)",
        }}
      >
        {/* Top chrome */}
        <div
          className="flex items-center justify-between gap-4 border-b px-6 py-4 sm:px-10 theme-transition"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--text-secondary)]">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: getMoodColorVar(letter.mood) }}
              />
              {letter.mood}
            </span>
            {letter.stampCode && (
              <span
                className="hidden sm:inline-block font-mono text-[10.5px] tracking-[0.12em] uppercase px-2 py-0.5 rounded border"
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

          <button
            type="button"
            onClick={onClose}
            aria-label="Close letter"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border theme-transition hover:border-[var(--border-strong)] cursor-pointer"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            <X className="h-4 w-4" strokeWidth={1.7} />
          </button>
        </div>

        {/* Scrollable book body */}
        <div className="modal-scroll overflow-y-auto px-6 py-9 sm:px-14 sm:py-12">
          <div className="mx-auto max-w-[54ch]">
            {/* Dateline */}
            <div
              className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[var(--text-muted)] ${
                letter.mood === "Soft Quotes" ? "justify-center" : ""
              }`}
            >
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3" strokeWidth={1.6} />
                {letter.city}, {letter.country}
              </span>
              <span aria-hidden="true">·</span>
              <time>{letter.date}</time>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" strokeWidth={1.6} />
                {getReadingTime(letter.content)}
              </span>
            </div>

            {letter.mood === "Soft Quotes" ? (
              <div className="my-10 text-center">
                <span
                  aria-hidden="true"
                  className="block font-serif text-[44px] leading-none select-none"
                  style={{ color: "var(--accent)", opacity: 0.45 }}
                >
                  &ldquo;
                </span>
                <div className="mt-3 space-y-5 font-serif italic text-[24px] sm:text-[27px] font-normal leading-[1.68] tracking-[-0.015em] text-[var(--text-primary)]">
                  {paragraphs.map((paragraph, i) => (
                    <p key={i} className="whitespace-pre-line">
                      {paragraph}
                    </p>
                  ))}
                </div>
                <div
                  className="mx-auto mt-8 h-px w-10"
                  style={{ backgroundColor: "var(--accent)", opacity: 0.45 }}
                  aria-hidden="true"
                />
                <h2
                  id="reading-modal-title"
                  className="mt-5 font-serif text-[16px] font-normal text-[var(--text-muted)]"
                >
                  {letter.title}
                </h2>
              </div>
            ) : (
              <>
                {/* Title */}
                <h2
                  id="reading-modal-title"
                  className="mt-5 font-serif text-[28px] sm:text-[35px] font-normal leading-[1.22] tracking-[-0.02em] text-[var(--text-primary)]"
                >
                  {letter.title}
                </h2>

                {/* Delicate ornament line */}
                <div className="my-8 flex items-center gap-3" aria-hidden="true">
                  <span
                    className="h-px w-12"
                    style={{ backgroundColor: "var(--accent)", opacity: 0.45 }}
                  />
                  <span
                    className="h-1 w-1 rounded-full"
                    style={{ backgroundColor: "var(--accent)", opacity: 0.45 }}
                  />
                </div>

                {/* Full letter prose */}
                <div className="space-y-6 font-serif text-[18.5px] sm:text-[19.5px] leading-[1.95] text-[var(--text-primary)]">
                  {paragraphs.map((paragraph, i) => (
                    <p key={i} className="whitespace-pre-line opacity-95">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </>
            )}

            {/* Subtle sign-off */}
            <p
              className={`mt-12 font-serif italic text-[16px] text-[var(--text-muted)] ${
                letter.mood === "Soft Quotes" ? "text-center" : ""
              }`}
            >
              — An anonymous sender in {letter.city}
            </p>

            {/* Anonymous Replies ("Echoes from Afar") */}
            <EchoesSection
              letterId={letter.id}
              letterCity={letter.city}
              replies={replies}
              isLoading={isLoadingReplies}
              theme={theme}
              compact
              onAddReply={onAddReply}
            />
          </div>
        </div>

        {/* Footer action bar */}
        <div
          className="flex flex-wrap items-center justify-between gap-4 border-t px-6 py-4 sm:px-10 theme-transition"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-surface)",
          }}
        >
          <div className="flex items-center gap-4 text-[12.5px] text-[var(--text-muted)]">
            <span>
              {letter.hasResonated
                ? "This letter stayed with you."
                : "Did these words reach you today?"}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 tabular-nums">
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.6} />
              {replies.length} {replies.length === 1 ? "echo" : "echoes"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleResonate}
            aria-pressed={Boolean(letter.hasResonated)}
            className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium tabular-nums transition-all duration-200 cursor-pointer"
            style={
              letter.hasResonated
                ? {
                    backgroundColor: "var(--heart-soft)",
                    borderColor: "transparent",
                    color: "var(--heart-active)",
                  }
                : {
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-subtle)",
                    color: "var(--text-primary)",
                  }
            }
          >
            <Heart
              className={`h-4 w-4 ${pulsing ? "animate-heart-pulse" : ""}`}
              fill={letter.hasResonated ? "currentColor" : "none"}
              strokeWidth={1.7}
            />
            <span>
              {letter.hasResonated ? "Resonated" : "Resonate"} ·{" "}
              {letter.resonates}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
