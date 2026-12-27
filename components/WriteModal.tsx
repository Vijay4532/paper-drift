"use client";

import { FormEvent, useEffect, useState } from "react";
import { ChevronDown, Feather, Loader2, Send, X } from "lucide-react";
import { LetterMood, MOOD_OPTIONS } from "@/types/letter";
import type { NewLetterInput } from "@/lib/supabase";

interface WriteModalProps {
  isOpen: boolean;
  theme: "warm" | "midnight";
  onClose: () => void;
  onSubmitLetter: (input: NewLetterInput) => Promise<void>;
}

export function WriteModal({
  isOpen,
  theme,
  onClose,
  onSubmitLetter,
}: WriteModalProps) {
  const [title, setTitle] = useState("");
  const [mood, setMood] = useState<LetterMood>("Unsent Letters");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const wordCount = content.trim()
    ? content.trim().split(/\s+/).filter(Boolean).length
    : 0;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedTitle = title.trim();
    const trimmedCity = city.trim();
    const trimmedCountry = country.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle || !trimmedCity || !trimmedCountry || !trimmedContent) {
      setError(
        "Please fill in the title, origin city and country, and your letter before sending."
      );
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      await onSubmitLetter({
        title: trimmedTitle,
        genre: mood,
        city: trimmedCity,
        country: trimmedCountry,
        content: trimmedContent,
      });
      setTitle("");
      setMood("Unsent Letters");
      setCity("");
      setCountry("");
      setContent("");
      onClose();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while sending your letter. Please try again.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="write-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Dimmed backdrop */}
      <div
        onClick={() => {
          if (!isSubmitting) onClose();
        }}
        className="animate-backdrop fixed inset-0 backdrop-blur-[3px]"
        style={{ backgroundColor: "var(--backdrop)" }}
      />

      {/* Stationery sheet */}
      <div
        className="animate-modal-paper relative z-10 flex max-h-[90vh] w-full max-w-[620px] flex-col overflow-hidden rounded-2xl border theme-transition"
        style={{
          backgroundColor: "var(--bg-modal)",
          borderColor: "var(--border-strong)",
          boxShadow: "var(--shadow-modal)",
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between border-b px-6 py-4 sm:px-8 theme-transition"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex items-center gap-2.5">
            <Feather
              className="h-4 w-4"
              style={{ color: "var(--accent)" }}
              strokeWidth={1.6}
            />
            <h2
              id="write-modal-title"
              className="font-serif text-[20px] font-normal text-[var(--text-primary)]"
            >
              Write a Letter
            </h2>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Close write modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border theme-transition hover:border-[var(--border-strong)] disabled:opacity-50 cursor-pointer"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            <X className="h-4 w-4" strokeWidth={1.7} />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="modal-scroll flex flex-col overflow-y-auto px-6 py-6 sm:px-8 sm:py-7 space-y-5"
        >
          <p className="text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
            No account, no follower count. Leave a thought anonymously for a
            stranger somewhere across the map.
          </p>

          {/* Title */}
          <div>
            <label
              htmlFor="letter-title"
              className="block text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]"
            >
              Title
            </label>
            <input
              id="letter-title"
              type="text"
              value={title}
              disabled={isSubmitting}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError("");
              }}
              placeholder="e.g. To the quiet café at the end of the line"
              className="mt-2 w-full rounded-lg border px-3.5 py-2.5 font-serif text-[16px] placeholder:font-sans placeholder:text-[13.5px] placeholder:text-[var(--text-muted)] theme-transition focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          {/* Mood dropdown */}
          <div>
            <label
              htmlFor="letter-mood"
              className="block text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]"
            >
              Genre / Mood
            </label>
            <div className="relative mt-2">
              <select
                id="letter-mood"
                value={mood}
                disabled={isSubmitting}
                onChange={(e) => setMood(e.target.value as LetterMood)}
                className="w-full appearance-none rounded-lg border px-3.5 py-2.5 pr-10 text-[14px] theme-transition focus:border-[var(--accent)] focus:outline-none disabled:opacity-60 cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                  appearance: "none",
                  WebkitAppearance: "none",
                  MozAppearance: "none",
                }}
              >
                {MOOD_OPTIONS.map((option) => (
                  <option
                    key={option}
                    value={option}
                    style={{
                      backgroundColor:
                        theme === "warm" ? "#FCF9F4" : "#181B25",
                      color: theme === "warm" ? "#262320" : "#EAE6DF",
                    }}
                  >
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                strokeWidth={1.7}
              />
            </div>
          </div>

          {/* Origin: City & Country */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="letter-city"
                className="block text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]"
              >
                City
              </label>
              <input
                id="letter-city"
                type="text"
                value={city}
                disabled={isSubmitting}
                onChange={(e) => {
                  setCity(e.target.value);
                  if (error) setError("");
                }}
                placeholder="e.g. Kyoto"
                className="mt-2 w-full rounded-lg border px-3.5 py-2.5 text-[14px] placeholder:text-[var(--text-muted)] theme-transition focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            <div>
              <label
                htmlFor="letter-country"
                className="block text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]"
              >
                Country
              </label>
              <input
                id="letter-country"
                type="text"
                value={country}
                disabled={isSubmitting}
                onChange={(e) => {
                  setCountry(e.target.value);
                  if (error) setError("");
                }}
                placeholder="e.g. Japan"
                className="mt-2 w-full rounded-lg border px-3.5 py-2.5 text-[14px] placeholder:text-[var(--text-muted)] theme-transition focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              />
            </div>
          </div>

          {/* Letter Content */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="letter-content"
                className="block text-[12px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]"
              >
                Letter Content
              </label>
              <span className="text-[11.5px] tabular-nums text-[var(--text-muted)]">
                {wordCount} {wordCount === 1 ? "word" : "words"}
              </span>
            </div>
            <textarea
              id="letter-content"
              rows={7}
              value={content}
              disabled={isSubmitting}
              onChange={(e) => {
                setContent(e.target.value);
                if (error) setError("");
              }}
              placeholder="Take your time. Say the thing you've been carrying..."
              className="mt-2 w-full resize-y rounded-lg border px-4 py-3 font-serif text-[16.5px] leading-[1.72] placeholder:font-sans placeholder:text-[13.5px] placeholder:text-[var(--text-muted)] theme-transition focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-primary)",
              }}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg border px-3.5 py-2.5 text-[13px]"
              style={{
                backgroundColor: "var(--heart-soft)",
                borderColor: "transparent",
                color: "var(--heart-active)",
              }}
            >
              {error}
            </p>
          )}

          {/* Footer actions */}
          <div
            className="flex items-center justify-between gap-4 border-t pt-5 theme-transition"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="text-[13.5px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13.5px] font-medium transition-all duration-200 hover:opacity-92 active:scale-[0.98] disabled:opacity-70 cursor-pointer"
              style={{
                backgroundColor: "var(--accent)",
                color: theme === "warm" ? "#FAF7F2" : "#12141C",
              }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5 -rotate-12" strokeWidth={1.8} />
                  <span>Post to the Archive</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
