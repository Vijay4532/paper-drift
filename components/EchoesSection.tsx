"use client";

import { FormEvent, useState } from "react";
import { Loader2, MapPin, MessageCircle, Send } from "lucide-react";
import type { NewReplyInput, Reply } from "@/types/letter";

interface EchoesSectionProps {
  letterId: string;
  letterCity: string;
  replies: Reply[];
  isLoading?: boolean;
  theme: "warm" | "midnight";
  compact?: boolean;
  onAddReply: (input: NewReplyInput) => Promise<void>;
}

export function EchoesSection({
  letterId,
  letterCity,
  replies,
  isLoading = false,
  theme,
  compact = false,
  onAddReply,
}: EchoesSectionProps) {
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(!compact);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedCity = city.trim();
    const trimmedCountry = country.trim();
    const trimmedContent = content.trim();

    if (!trimmedCity || !trimmedCountry || !trimmedContent) {
      setError("Please share your city, country, and a brief note back.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      await onAddReply({
        letterId,
        city: trimmedCity,
        country: trimmedCountry,
        content: trimmedContent,
      });
      setCity("");
      setCountry("");
      setContent("");
      if (compact) {
        setShowForm(false);
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Could not send your echo right now. Please try again.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      aria-label="Echoes from Afar"
      className={compact ? "mt-10 pt-8 border-t" : "mt-10"}
      style={compact ? { borderColor: "var(--border-subtle)" } : undefined}
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2">
          <MessageCircle
            className="h-4 w-4"
            style={{ color: "var(--accent)" }}
            strokeWidth={1.6}
          />
          <h3 className="font-serif text-[20px] font-normal tracking-[-0.01em] text-[var(--text-primary)]">
            Echoes from Afar
          </h3>
          <span
            className="rounded-full border px-2 py-0.5 text-[11px] font-medium tabular-nums theme-transition"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-muted)",
            }}
          >
            {replies.length}
          </span>
        </div>

        {compact && (
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="text-[12.5px] font-medium text-[var(--accent)] hover:opacity-80 transition-opacity cursor-pointer"
          >
            {showForm ? "Hide reply form" : "Send an echo →"}
          </button>
        )}
      </div>

      <p className="mt-1.5 text-[13px] text-[var(--text-muted)]">
        Anonymous replies drifting back toward {letterCity}.
      </p>

      {/* Replies List */}
      <div className="mt-5 space-y-4">
        {isLoading ? (
          <div
            className="rounded-xl border px-5 py-6 text-center text-[13px] text-[var(--text-muted)] animate-pulse"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
            }}
          >
            Listening for echoes...
          </div>
        ) : replies.length > 0 ? (
          replies.map((reply) => (
            <div
              key={reply.id}
              className="rounded-xl border px-5 py-4 theme-transition"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
                  <MapPin className="h-3 w-3" strokeWidth={1.6} />
                  {reply.city}, {reply.country}
                </span>
                <time>{reply.date}</time>
              </div>
              <p className="mt-2.5 font-serif text-[16px] leading-[1.72] text-[var(--text-primary)] opacity-95 whitespace-pre-line">
                {reply.content}
              </p>
            </div>
          ))
        ) : (
          <div
            className="rounded-xl border border-dashed px-5 py-6 text-center text-[13.5px] font-serif italic text-[var(--text-muted)]"
            style={{
              backgroundColor: "var(--bg-elevated)",
              borderColor: "var(--border-strong)",
            }}
          >
            No echoes have reached this letter yet — send a quiet reply across
            the map.
          </div>
        )}
      </div>

      {/* Add Reply Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-xl border p-5 sm:p-6 space-y-4 theme-transition"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <p className="font-serif text-[15.5px] text-[var(--text-primary)]">
            Leave an anonymous echo
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor={`echo-city-${letterId}`}
                className="block text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]"
              >
                Your City
              </label>
              <input
                id={`echo-city-${letterId}`}
                type="text"
                value={city}
                disabled={isSubmitting}
                onChange={(e) => {
                  setCity(e.target.value);
                  if (error) setError("");
                }}
                placeholder="e.g. Delhi"
                className="mt-1.5 w-full rounded-lg border px-3 py-2 text-[13.5px] placeholder:text-[var(--text-muted)] theme-transition focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            <div>
              <label
                htmlFor={`echo-country-${letterId}`}
                className="block text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]"
              >
                Your Country
              </label>
              <input
                id={`echo-country-${letterId}`}
                type="text"
                value={country}
                disabled={isSubmitting}
                onChange={(e) => {
                  setCountry(e.target.value);
                  if (error) setError("");
                }}
                placeholder="e.g. India"
                className="mt-1.5 w-full rounded-lg border px-3 py-2 text-[13.5px] placeholder:text-[var(--text-muted)] theme-transition focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={`echo-content-${letterId}`}
              className="block text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--text-muted)]"
            >
              Message
            </label>
            <textarea
              id={`echo-content-${letterId}`}
              rows={3}
              value={content}
              disabled={isSubmitting}
              onChange={(e) => {
                setContent(e.target.value);
                if (error) setError("");
              }}
              placeholder="Write a gentle line back to the sender..."
              className="mt-1.5 w-full resize-y rounded-lg border px-3.5 py-2.5 font-serif text-[15.5px] leading-[1.65] placeholder:font-sans placeholder:text-[13px] placeholder:text-[var(--text-muted)] theme-transition focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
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
              className="rounded-lg px-3 py-2 text-[12.5px]"
              style={{
                backgroundColor: "var(--heart-soft)",
                color: "var(--heart-active)",
              }}
            >
              {error}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium transition-all duration-200 hover:opacity-92 active:scale-[0.98] disabled:opacity-65 cursor-pointer"
              style={{
                backgroundColor: "var(--accent)",
                color: theme === "warm" ? "#FAF7F2" : "#12141C",
              }}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Sending echo...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5 -rotate-12" strokeWidth={1.8} />
                  <span>Send Echo</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
