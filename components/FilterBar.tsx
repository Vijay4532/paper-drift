"use client";

import { Search, X } from "lucide-react";
import { FILTER_OPTIONS, FilterOption, LetterMood } from "@/types/letter";
import { getMoodColorVar } from "@/lib/letterUtils";

interface FilterBarProps {
  activeFilter: FilterOption;
  onSelectFilter: (filter: FilterOption) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  resultCount: number;
  theme: "warm" | "midnight";
}

export function FilterBar({
  activeFilter,
  onSelectFilter,
  searchQuery,
  onSearchChange,
  resultCount,
  theme,
}: FilterBarProps) {
  return (
    <section
      id="archive"
      aria-label="Filter and search letters"
      className="mx-auto max-w-6xl px-5 sm:px-8 scroll-mt-24"
    >
      <div
        className="border-t border-b py-5 theme-transition"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <span className="text-[11.5px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
              Browse by mood
            </span>

            {/* Search input */}
            <div className="relative w-full md:w-72 shrink-0">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2"
                style={{ color: "var(--text-muted)" }}
                strokeWidth={1.7}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search keyword, city, or country..."
                aria-label="Search letters by keyword, city, or country"
                className="w-full rounded-full border py-2 pl-9 pr-8 text-[13px] placeholder:text-[var(--text-muted)] theme-transition focus:border-[var(--border-strong)] focus:outline-none"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-primary)",
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.8} />
                </button>
              )}
            </div>
          </div>

          {/* Mood filter pills */}
          <div
            role="tablist"
            aria-label="Filter letters by mood or collection"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 md:flex-wrap md:overflow-visible md:pb-0"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectFilter(option)}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-all duration-200 cursor-pointer"
                  style={
                    isActive
                      ? {
                          backgroundColor: "var(--text-primary)",
                          borderColor: "var(--text-primary)",
                          color: theme === "warm" ? "#FAF7F2" : "#12141C",
                        }
                      : {
                          backgroundColor: "var(--bg-surface)",
                          borderColor: "var(--border-subtle)",
                          color: "var(--text-secondary)",
                        }
                  }
                >
                  {option !== "All" && (
                    <span
                      className="h-1.5 w-1.5 rounded-full transition-opacity"
                      style={{
                        backgroundColor: isActive
                          ? theme === "warm"
                            ? "#FAF7F2"
                            : "#12141C"
                          : getMoodColorVar(option as LetterMood),
                        opacity: isActive ? 0.85 : 0.9,
                      }}
                    />
                  )}
                  <span>{option}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Subtle count indicator when filtering or searching */}
      {(activeFilter !== "All" || searchQuery.trim()) && (
        <div className="mt-4 flex items-center justify-between text-[12.5px] text-[var(--text-muted)]">
          <span>
            Showing{" "}
            <strong className="font-medium text-[var(--text-secondary)]">
              {resultCount}
            </strong>{" "}
            {resultCount === 1 ? "letter" : "letters"}
            {activeFilter !== "All" ? ` in ${activeFilter}` : ""}
            {searchQuery.trim() ? ` matching “${searchQuery.trim()}”` : ""}
          </span>
          <button
            type="button"
            onClick={() => {
              onSelectFilter("All");
              onSearchChange("");
            }}
            className="underline underline-offset-4 hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            Reset view
          </button>
        </div>
      )}
    </section>
  );
}
