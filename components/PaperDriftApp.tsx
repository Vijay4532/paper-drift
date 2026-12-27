"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Check, Feather, RefreshCw, SearchX } from "lucide-react";
import { MOCK_LETTERS } from "@/data/mockLetters";
import { MOCK_REPLIES } from "@/data/mockReplies";
import {
  FilterOption,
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
  getResonatedIds,
  saveResonatedIds,
  updateLetterResonatesInSupabase,
} from "@/lib/lettersApi";
import { formatTodayDate, generateStampCode } from "@/lib/letterUtils";
import { usePaperDriftTheme } from "@/lib/theme";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { FilterBar } from "@/components/FilterBar";
import { LetterCard } from "@/components/LetterCard";
import { LetterSkeletonGrid } from "@/components/LetterSkeleton";
import { ReadingModal } from "@/components/ReadingModal";
import { WriteModal } from "@/components/WriteModal";

function normalizeMood(genre: string): LetterMood {
  return MOOD_OPTIONS.includes(genre as LetterMood)
    ? (genre as LetterMood)
    : "Unsent Letters";
}

export function PaperDriftApp() {
  const { theme, toggleTheme } = usePaperDriftTheme();

  const [letters, setLetters] = useState<Letter[]>(() =>
    isSupabaseConfigured ? [] : MOCK_LETTERS
  );
  const [replies, setReplies] = useState<Reply[]>(() =>
    isSupabaseConfigured ? [] : MOCK_REPLIES
  );
  const [isLoading, setIsLoading] = useState<boolean>(isSupabaseConfigured);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterOption>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLetterId, setSelectedLetterId] = useState<string | null>(null);
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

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

  const loadArchive = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLetters(MOCK_LETTERS);
      setReplies(MOCK_REPLIES);
      setIsLoading(false);
      setLoadError(null);
      return;
    }

    setIsLoading(true);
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
          : "Unable to reach the archive right now.";
      setLoadError(message);
    } finally {
      setIsLoading(false);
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
              : "Unable to reach the archive right now.";
          setLoadError(message);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const replyCountsByLetter = useMemo(() => {
    const map = new Map<string, number>();
    for (const reply of replies) {
      map.set(reply.letterId, (map.get(reply.letterId) ?? 0) + 1);
    }
    return map;
  }, [replies]);

  const uniqueCities = useMemo(() => {
    return new Set(letters.map((l) => l.city.trim().toLowerCase())).size;
  }, [letters]);

  const filteredLetters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return letters.filter((letter) => {
      const matchesMood =
        activeFilter === "All" || letter.mood === activeFilter;
      if (!matchesMood) return false;
      if (!q) return true;
      return (
        letter.title.toLowerCase().includes(q) ||
        letter.content.toLowerCase().includes(q) ||
        letter.city.toLowerCase().includes(q) ||
        letter.country.toLowerCase().includes(q) ||
        letter.mood.toLowerCase().includes(q)
      );
    });
  }, [letters, activeFilter, searchQuery]);

  const selectedLetter = useMemo(
    () => letters.find((l) => l.id === selectedLetterId) ?? null,
    [letters, selectedLetterId]
  );

  const selectedLetterReplies = useMemo(
    () =>
      selectedLetterId
        ? replies.filter((r) => r.letterId === selectedLetterId)
        : [],
    [replies, selectedLetterId]
  );

  const handleToggleResonate = async (id: string) => {
    const target = letters.find((letter) => letter.id === id);
    if (!target) return;

    const wasResonated = Boolean(target.hasResonated);
    const previousCount = target.resonates;
    const nextResonated = !wasResonated;
    const nextCount = wasResonated
      ? Math.max(0, previousCount - 1)
      : previousCount + 1;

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
    setActiveFilter("All");
    setSearchQuery("");
    setLoadError(null);
    showToast(
      isSupabaseConfigured
        ? "Your letter has been saved to the archive."
        : "Your letter has drifted to the top of the local preview."
    );
    const el = document.getElementById("archive");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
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
        ? "Your echo has been sent across the map."
        : "Echo added to the local preview."
    );
  };

  const handleReadRandom = () => {
    if (letters.length === 0) return;
    const pool = filteredLetters.length > 0 ? filteredLetters : letters;
    const randomIndex = Math.floor(Math.random() * pool.length);
    setSelectedLetterId(pool[randomIndex].id);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenWriteModal={() => setIsWriteModalOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          totalLetters={letters.length}
          uniqueCities={uniqueCities}
          isLoading={isLoading}
          onReadRandom={handleReadRandom}
          onOpenWriteModal={() => setIsWriteModalOpen(true)}
        />

        <FilterBar
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          resultCount={filteredLetters.length}
          theme={theme}
        />

        {/* Editorial Masonry Grid */}
        <section
          aria-label="Letters archive"
          className="mx-auto max-w-6xl px-5 pt-10 pb-20 sm:px-8 sm:pt-12 sm:pb-28"
        >
          {isLoading ? (
            <LetterSkeletonGrid />
          ) : loadError ? (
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
              <h3 className="mt-4 font-serif text-[22px] text-[var(--text-primary)]">
                Could not open the archive
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                {loadError}
              </p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--text-muted)]">
                Double-check your Supabase keys in <code>.env.local</code> and
                make sure <code>supabase/schema.sql</code> has been run in your
                SQL Editor.
              </p>
              <button
                type="button"
                onClick={loadArchive}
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
          ) : filteredLetters.length > 0 ? (
            <div className="columns-1 md:columns-2 lg:columns-3 gap-6">
              {filteredLetters.map((letter, index) => (
                <LetterCard
                  key={letter.id}
                  letter={letter}
                  index={index}
                  replyCount={replyCountsByLetter.get(letter.id) ?? 0}
                  onOpen={(item) => setSelectedLetterId(item.id)}
                  onToggleResonate={handleToggleResonate}
                />
              ))}
            </div>
          ) : (
            <div
              className="mx-auto max-w-md rounded-2xl border px-8 py-14 text-center theme-transition"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <SearchX
                className="mx-auto h-7 w-7 text-[var(--text-muted)]"
                strokeWidth={1.4}
              />
              <h3 className="mt-4 font-serif text-[22px] text-[var(--text-primary)]">
                {letters.length === 0
                  ? "The letterbox is quiet for now"
                  : "No letters match this search"}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                {letters.length === 0
                  ? "Be the first to leave an anonymous note drifting across the map."
                  : "Perhaps that story hasn't arrived yet. Try another keyword or city, or leave a note of your own."}
              </p>
              {letters.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setIsWriteModalOpen(true)}
                  className="mt-6 rounded-full px-5 py-2.5 text-[13px] font-medium transition-opacity hover:opacity-92 cursor-pointer"
                  style={{
                    backgroundColor: "var(--accent)",
                    color: theme === "warm" ? "#FAF7F2" : "#12141C",
                  }}
                >
                  Write the first letter
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter("All");
                    setSearchQuery("");
                  }}
                  className="mt-6 rounded-full border px-4 py-2 text-[13px] font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] transition-colors cursor-pointer"
                  style={{
                    backgroundColor: "var(--bg-elevated)",
                    borderColor: "var(--border-subtle)",
                  }}
                >
                  Show all letters
                </button>
              )}
            </div>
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
            <span>Slow-internet digital letterbox</span>
          </div>
          <p className="text-center sm:text-right">
            {isSupabaseConfigured
              ? "Phase 3 — Live Archive & Cross-Border Drift"
              : "Local Preview — Add Supabase keys in .env.local to persist"}
          </p>
        </div>
      </footer>

      {/* Distraction-Free Reading Modal */}
      <ReadingModal
        letter={selectedLetter}
        replies={selectedLetterReplies}
        theme={theme}
        onClose={() => setSelectedLetterId(null)}
        onToggleResonate={handleToggleResonate}
        onAddReply={handleAddReply}
      />

      {/* Write a Letter Modal */}
      <WriteModal
        isOpen={isWriteModalOpen}
        theme={theme}
        onClose={() => setIsWriteModalOpen(false)}
        onSubmitLetter={handleSubmitLetter}
      />

      {/* Subtle toast confirmation */}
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
