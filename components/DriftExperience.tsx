"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Clock,
  Compass,
  Feather,
  Heart,
  Loader2,
  MapPin,
  RefreshCw,
  Wind,
} from "lucide-react";
import { MOCK_LETTERS } from "@/data/mockLetters";
import { MOCK_REPLIES } from "@/data/mockReplies";
import {
  Letter,
  LetterMood,
  MOOD_OPTIONS,
  type NewReplyInput,
  type Reply,
} from "@/types/letter";
import { isSupabaseConfigured, type NewLetterInput } from "@/lib/supabase";
import {
  createLetterInSupabase,
  createReplyInSupabase,
  fetchAllRepliesFromSupabase,
  fetchLettersFromSupabase,
  fetchRepliesForLetterFromSupabase,
  getResonatedIds,
  saveResonatedIds,
  updateLetterResonatesInSupabase,
} from "@/lib/lettersApi";
import {
  formatTodayDate,
  generateStampCode,
  getMoodColorVar,
  getReadingTime,
} from "@/lib/letterUtils";
import { usePaperDriftTheme } from "@/lib/theme";
import { Navbar } from "@/components/Navbar";
import { WorldDriftMap } from "@/components/WorldDriftMap";
import { EchoesSection } from "@/components/EchoesSection";
import { WriteModal } from "@/components/WriteModal";

function normalizeMood(genre: string): LetterMood {
  return MOOD_OPTIONS.includes(genre as LetterMood)
    ? (genre as LetterMood)
    : "Unsent Letters";
}

export function DriftExperience() {
  const { theme, toggleTheme } = usePaperDriftTheme();

  const [letters, setLetters] = useState<Letter[]>(() =>
    isSupabaseConfigured ? [] : MOCK_LETTERS
  );
  const [replies, setReplies] = useState<Reply[]>(() =>
    isSupabaseConfigured ? [] : MOCK_REPLIES
  );
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(
    isSupabaseConfigured
  );
  const [loadError, setLoadError] = useState<string | null>(null);

  const [caughtLetterId, setCaughtLetterId] = useState<string | null>(null);
  const [revealKey, setRevealKey] = useState(0);
  const [isCatching, setIsCatching] = useState(false);
  const [isLoadingCaughtReplies, setIsLoadingCaughtReplies] = useState(false);
  const [heartPulsing, setHeartPulsing] = useState(false);

  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const caughtSectionRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const loadData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLetters(MOCK_LETTERS);
      setReplies(MOCK_REPLIES);
      setIsInitialLoading(false);
      setLoadError(null);
      return;
    }

    setIsInitialLoading(true);
    setLoadError(null);
    try {
      const [remoteLetters, remoteReplies] = await Promise.all([
        fetchLettersFromSupabase(),
        fetchAllRepliesFromSupabase(),
      ]);
      setLetters(remoteLetters);
      setReplies(remoteReplies);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Could not load drifting letters right now.";
      setLoadError(message);
    } finally {
      setIsInitialLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let cancelled = false;

    Promise.all([fetchLettersFromSupabase(), fetchAllRepliesFromSupabase()])
      .then(([remoteLetters, remoteReplies]) => {
        if (!cancelled) {
          setLetters(remoteLetters);
          setReplies(remoteReplies);
          setLoadError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          const message =
            err instanceof Error
              ? err.message
              : "Could not load drifting letters right now.";
          setLoadError(message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsInitialLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const caughtLetter = useMemo(
    () => letters.find((l) => l.id === caughtLetterId) ?? null,
    [letters, caughtLetterId]
  );

  const caughtLetterReplies = useMemo(
    () =>
      caughtLetterId
        ? replies.filter((r) => r.letterId === caughtLetterId)
        : [],
    [replies, caughtLetterId]
  );

  const uniquePlacesCount = useMemo(() => {
    const places = new Set<string>();
    for (const l of letters) {
      places.add(`${l.city.trim().toLowerCase()}|${l.country.trim().toLowerCase()}`);
    }
    for (const r of replies) {
      places.add(`${r.city.trim().toLowerCase()}|${r.country.trim().toLowerCase()}`);
    }
    return places.size;
  }, [letters, replies]);

  const scrollToCaught = () => {
    window.setTimeout(() => {
      caughtSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 80);
  };

  const refreshRepliesForLetter = async (letterId: string) => {
    if (!isSupabaseConfigured) return;
    setIsLoadingCaughtReplies(true);
    try {
      const fresh = await fetchRepliesForLetterFromSupabase(letterId);
      setReplies((prev) => {
        const others = prev.filter((r) => r.letterId !== letterId);
        return [...others, ...fresh];
      });
    } catch {
      // Keep existing cached replies if refresh fails softly
    } finally {
      setIsLoadingCaughtReplies(false);
    }
  };

  const handleCatchRandomLetter = async () => {
    if (isCatching) return;
    setIsCatching(true);

    try {
      let pool = letters;
      if (isSupabaseConfigured) {
        try {
          const [freshLetters, freshReplies] = await Promise.all([
            fetchLettersFromSupabase(),
            fetchAllRepliesFromSupabase(),
          ]);
          if (freshLetters.length > 0) {
            pool = freshLetters;
            setLetters(freshLetters);
            setReplies(freshReplies);
            setLoadError(null);
          }
        } catch {
          // Fall back gracefully to already-loaded letters if transient refresh fails
        }
      }

      if (pool.length === 0) {
        showToast("The archive is empty right now — write the first letter.");
        return;
      }

      const candidates =
        pool.length > 1
          ? pool.filter((l) => l.id !== caughtLetterId)
          : pool;
      const picked = candidates[Math.floor(Math.random() * candidates.length)];

      setCaughtLetterId(picked.id);
      setRevealKey((prev) => prev + 1);
      scrollToCaught();
    } finally {
      setIsCatching(false);
    }
  };

  const handleSelectLetterFromMap = async (letter: Letter) => {
    setCaughtLetterId(letter.id);
    setRevealKey((prev) => prev + 1);
    scrollToCaught();
    await refreshRepliesForLetter(letter.id);
  };

  const handleToggleResonate = async (id: string) => {
    const target = letters.find((letter) => letter.id === id);
    if (!target) return;

    const wasResonated = Boolean(target.hasResonated);
    const previousCount = target.resonates;
    const nextResonated = !wasResonated;
    const nextCount = wasResonated
      ? Math.max(0, previousCount - 1)
      : previousCount + 1;

    setHeartPulsing(true);
    window.setTimeout(() => setHeartPulsing(false), 360);

    setLetters((prev) =>
      prev.map((letter) =>
        letter.id === id
          ? {
              ...letter,
              hasResonated: nextResonated,
              resonates: nextCount,
            }
          : letter
      )
    );

    const resonatedIds = getResonatedIds();
    if (nextResonated) {
      resonatedIds.add(id);
    } else {
      resonatedIds.delete(id);
    }
    saveResonatedIds(resonatedIds);

    if (!isSupabaseConfigured) return;

    try {
      await updateLetterResonatesInSupabase(id, nextCount);
    } catch {
      setLetters((prev) =>
        prev.map((letter) =>
          letter.id === id
            ? {
                ...letter,
                hasResonated: wasResonated,
                resonates: previousCount,
              }
            : letter
        )
      );
      const rollbackIds = getResonatedIds();
      if (wasResonated) {
        rollbackIds.add(id);
      } else {
        rollbackIds.delete(id);
      }
      saveResonatedIds(rollbackIds);
      showToast("Couldn't save your resonance. Please try again.");
    }
  };

  const handleAddReply = async (input: NewReplyInput) => {
    let createdReply: Reply;

    if (isSupabaseConfigured) {
      createdReply = await createReplyInSupabase(input);
    } else {
      createdReply = {
        id: `reply-local-${Date.now()}`,
        letterId: input.letterId,
        city: input.city,
        country: input.country,
        content: input.content,
        date: formatTodayDate(),
        createdAt: new Date().toISOString(),
      };
    }

    setReplies((prev) => [...prev, createdReply]);
    showToast(
      isSupabaseConfigured
        ? "Your echo has drifted across the map."
        : "Echo added to the local preview."
    );
  };

  const handleSubmitLetter = async (input: NewLetterInput) => {
    let createdLetter: Letter;

    if (isSupabaseConfigured) {
      createdLetter = await createLetterInSupabase(input);
    } else {
      createdLetter = {
        id: `local-${Date.now()}`,
        title: input.title,
        mood: normalizeMood(input.genre),
        city: input.city,
        country: input.country,
        date: formatTodayDate(),
        stampCode: generateStampCode(input.city),
        content: input.content,
        resonates: 0,
        hasResonated: false,
      };
    }

    setLetters((prev) => [createdLetter, ...prev]);
    setCaughtLetterId(createdLetter.id);
    setRevealKey((prev) => prev + 1);
    showToast(
      isSupabaseConfigured
        ? "Your letter is now drifting across the map."
        : "Your letter has joined the local preview map."
    );
    scrollToCaught();
  };

  const paragraphs = caughtLetter
    ? caughtLetter.content
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenWriteModal={() => setIsWriteModalOpen(true)}
      />

      <main className="flex-1">
        {/* Atmospheric Hero */}
        <section className="mx-auto max-w-4xl px-5 pt-14 pb-10 sm:px-8 sm:pt-20 sm:pb-12 text-center">
          <div className="inline-flex items-center gap-2 text-[11.5px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
            <Compass className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>
              {isInitialLoading
                ? "Charting drifting letters..."
                : `${letters.length} ${letters.length === 1 ? "letter" : "letters"} · ${replies.length} ${replies.length === 1 ? "echo" : "echoes"} · ${uniquePlacesCount} ${uniquePlacesCount === 1 ? "city" : "cities"}`}
            </span>
          </div>

          <h1 className="mt-5 font-serif text-[clamp(2.25rem,5vw,3.75rem)] font-normal leading-[1.1] tracking-[-0.025em] text-[var(--text-primary)]">
            Across the water,
            <br />
            <span className="italic text-[var(--accent)]">
              a lamp is still lit.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-[15.5px] sm:text-[16px] leading-[1.7] text-[var(--text-secondary)]">
            Catch a random letter carried from another time zone, leave an
            anonymous echo behind, and watch quiet threads connect strangers
            around the world.
          </p>

          <div className="mt-8 flex justify-center">
            <button
              type="button"
              disabled={isInitialLoading || isCatching}
              onClick={handleCatchRandomLetter}
              className="inline-flex items-center gap-2.5 rounded-full px-6 py-3 text-[14.5px] font-medium transition-all duration-200 hover:opacity-92 active:scale-[0.98] disabled:opacity-65 cursor-pointer"
              style={{
                backgroundColor: "var(--accent)",
                color: theme === "warm" ? "#FAF7F2" : "#12141C",
                boxShadow: "var(--shadow-card-hover)",
              }}
            >
              {isCatching ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Listening to the wind...</span>
                </>
              ) : (
                <>
                  <Wind className="h-4 w-4" strokeWidth={1.8} />
                  <span>
                    {caughtLetter
                      ? "Catch Another Letter"
                      : "Catch a Random Letter"}
                  </span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Minimal Glowing World Map */}
        <section
          aria-label="Global letter drift map"
          className="mx-auto max-w-5xl px-5 sm:px-8 pb-12"
        >
          {loadError ? (
            <div
              className="mx-auto max-w-lg rounded-2xl border px-8 py-12 text-center theme-transition"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <AlertCircle
                className="mx-auto h-7 w-7"
                style={{ color: "var(--heart-active)" }}
                strokeWidth={1.5}
              />
              <h2 className="mt-4 font-serif text-[22px] text-[var(--text-primary)]">
                Could not reach the drift map
              </h2>
              <p className="mt-2 text-[14px] text-[var(--text-secondary)]">
                {loadError}
              </p>
              <button
                type="button"
                onClick={loadData}
                className="mt-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-elevated)",
                  borderColor: "var(--border-subtle)",
                }}
              >
                <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.7} />
                <span>Try again</span>
              </button>
            </div>
          ) : (
            <WorldDriftMap
              letters={letters}
              replies={replies}
              activeLetterId={caughtLetterId}
              theme={theme}
              onSelectLetter={handleSelectLetterFromMap}
            />
          )}
        </section>

        {/* Caught Letter + Echoes from Afar */}
        <section
          ref={caughtSectionRef}
          aria-label="Caught drifting letter"
          className="mx-auto max-w-[740px] px-5 pt-2 pb-24 sm:px-8 scroll-mt-24"
        >
          {caughtLetter ? (
            <div key={`${caughtLetter.id}-${revealKey}`} className="animate-drift-reveal">
              <article
                className="rounded-2xl border px-6 py-8 sm:px-12 sm:py-11 theme-transition"
                style={{
                  backgroundColor: "var(--bg-modal)",
                  borderColor: "var(--border-strong)",
                  boxShadow: "var(--shadow-card-hover)",
                }}
              >
                {/* Top metadata */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[12px] font-medium text-[var(--text-secondary)]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor: getMoodColorVar(caughtLetter.mood),
                      }}
                    />
                    {caughtLetter.mood}
                  </span>

                  {caughtLetter.stampCode && (
                    <span
                      className="font-mono text-[10.5px] tracking-[0.12em] uppercase px-2.5 py-0.5 rounded border"
                      style={{
                        color: "var(--text-muted)",
                        borderColor: "var(--border-subtle)",
                        backgroundColor: "var(--bg-elevated)",
                      }}
                    >
                      {caughtLetter.stampCode}
                    </span>
                  )}
                </div>

                {/* Dateline */}
                <div
                  className={`mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[var(--text-muted)] ${
                    caughtLetter.mood === "Soft Quotes" ? "justify-center" : ""
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" strokeWidth={1.6} />
                    {caughtLetter.city}, {caughtLetter.country}
                  </span>
                  <span aria-hidden="true">·</span>
                  <time>{caughtLetter.date}</time>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" strokeWidth={1.6} />
                    {getReadingTime(caughtLetter.content)}
                  </span>
                </div>

                {caughtLetter.mood === "Soft Quotes" ? (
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
                    <h2 className="mt-5 font-serif text-[16px] font-normal text-[var(--text-muted)]">
                      {caughtLetter.title}
                    </h2>
                  </div>
                ) : (
                  <>
                    {/* Title */}
                    <h2 className="mt-4 font-serif text-[28px] sm:text-[35px] font-normal leading-[1.22] tracking-[-0.02em] text-[var(--text-primary)]">
                      {caughtLetter.title}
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

                    {/* Letter prose */}
                    <div className="space-y-6 font-serif text-[18.5px] sm:text-[19.5px] leading-[1.95] text-[var(--text-primary)]">
                      {paragraphs.map((paragraph, i) => (
                        <p key={i} className="whitespace-pre-line opacity-95">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </>
                )}

                <p
                  className={`mt-12 font-serif italic text-[16px] text-[var(--text-muted)] ${
                    caughtLetter.mood === "Soft Quotes" ? "text-center" : ""
                  }`}
                >
                  — An anonymous sender in {caughtLetter.city}
                </p>

                {/* Action strip */}
                <div
                  className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t pt-6"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <button
                    type="button"
                    disabled={isCatching}
                    onClick={handleCatchRandomLetter}
                    className="inline-flex items-center gap-1.5 text-[13px] text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    <Wind className="h-3.5 w-3.5" strokeWidth={1.7} />
                    <span>Catch another letter</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleResonate(caughtLetter.id)}
                    aria-pressed={Boolean(caughtLetter.hasResonated)}
                    className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-medium tabular-nums transition-all duration-200 cursor-pointer"
                    style={
                      caughtLetter.hasResonated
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
                      className={`h-4 w-4 ${heartPulsing ? "animate-heart-pulse" : ""}`}
                      fill={caughtLetter.hasResonated ? "currentColor" : "none"}
                      strokeWidth={1.7}
                    />
                    <span>
                      {caughtLetter.hasResonated ? "Resonated" : "Resonate"} ·{" "}
                      {caughtLetter.resonates}
                    </span>
                  </button>
                </div>
              </article>

              {/* Echoes from Afar (Replies) */}
              <EchoesSection
                letterId={caughtLetter.id}
                letterCity={caughtLetter.city}
                replies={caughtLetterReplies}
                isLoading={isLoadingCaughtReplies}
                theme={theme}
                onAddReply={handleAddReply}
              />
            </div>
          ) : (
            !loadError && (
              <div
                className="rounded-2xl border border-dashed px-8 py-14 text-center theme-transition"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-strong)",
                }}
              >
                <Wind
                  className="mx-auto h-6 w-6 text-[var(--text-muted)]"
                  strokeWidth={1.4}
                />
                <p className="mt-4 font-serif text-[22px] text-[var(--text-primary)]">
                  The envelope is waiting on the wind
                </p>
                <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-[var(--text-secondary)]">
                  Press <strong className="font-medium">Catch a Random Letter</strong>{" "}
                  above or click any glowing pin on the map to read a stranger&apos;s
                  words and send an echo back.
                </p>
              </div>
            )
          )}
        </section>
      </main>

      {/* Quiet editorial footer */}
      <footer
        className="border-t py-10 theme-transition"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 sm:flex-row sm:px-8 text-[12.5px] text-[var(--text-muted)]">
          <div className="inline-flex items-center gap-2">
            <Feather
              className="h-3.5 w-3.5"
              style={{ color: "var(--accent)" }}
              strokeWidth={1.6}
            />
            <span className="font-serif text-[15px] text-[var(--text-secondary)]">
              Paper Drift
            </span>
            <span aria-hidden="true">·</span>
            <span>Cross-Border Drift</span>
          </div>
          <p className="text-center sm:text-right">
            {isSupabaseConfigured
              ? "Phase 3 — Live Archive & Cross-Border Drift"
              : "Local Preview — Add Supabase keys in .env.local to persist"}
          </p>
        </div>
      </footer>

      <WriteModal
        isOpen={isWriteModalOpen}
        theme={theme}
        onClose={() => setIsWriteModalOpen(false)}
        onSubmitLetter={handleSubmitLetter}
      />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="animate-modal-paper fixed bottom-6 left-1/2 z-50 -translate-x-1/2 inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[13px] font-medium whitespace-nowrap theme-transition"
          style={{
            backgroundColor: "var(--text-primary)",
            borderColor: "var(--border-strong)",
            color: theme === "warm" ? "#FAF7F2" : "#12141C",
            boxShadow: "var(--shadow-modal)",
          }}
        >
          <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
