"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, PenLine, Send, Sun, X } from "lucide-react";

interface NavbarProps {
  theme: "warm" | "midnight";
  onToggleTheme: () => void;
  onOpenWriteModal: () => void;
}

export function Navbar({
  theme,
  onToggleTheme,
  onOpenWriteModal,
}: NavbarProps) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isArchive = pathname === "/";
  const isDrift = pathname.startsWith("/drift");

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md theme-transition"
      style={{
        backgroundColor: "var(--nav-bg)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 focus-visible:rounded-md"
          aria-label="Paper Drift home"
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full border theme-transition group-hover:-translate-y-0.5"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--accent)",
            }}
          >
            <Send
              className="h-3.5 w-3.5 -rotate-12 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.7}
            />
          </span>
          <span className="font-serif text-[21px] font-normal tracking-[-0.02em] text-[var(--text-primary)]">
            Paper Drift
          </span>
        </Link>

        {/* Center Navigation (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8"
        >
          <Link
            href="/"
            className="relative py-1 text-[13.5px] tracking-[-0.005em] transition-colors"
            style={{
              color: isArchive ? "var(--text-primary)" : "var(--text-secondary)",
              fontWeight: isArchive ? 500 : 400,
            }}
          >
            The Archive
            {isArchive && (
              <span
                className="absolute inset-x-0 -bottom-0.5 h-px rounded-full"
                style={{ backgroundColor: "var(--accent)" }}
              />
            )}
          </Link>

          <Link
            href="/drift"
            className="relative py-1 text-[13.5px] tracking-[-0.005em] transition-colors hover:text-[var(--text-primary)]"
            style={{
              color: isDrift ? "var(--text-primary)" : "var(--text-secondary)",
              fontWeight: isDrift ? 500 : 400,
            }}
          >
            Drift (Cross-Border)
            {isDrift && (
              <span
                className="absolute inset-x-0 -bottom-0.5 h-px rounded-full"
                style={{ backgroundColor: "var(--accent)" }}
              />
            )}
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === "warm"
                ? "Switch to Midnight mode"
                : "Switch to Warm Paper mode"
            }
            title={
              theme === "warm"
                ? "Switch to Midnight mode"
                : "Switch to Warm Paper mode"
            }
            className="inline-flex h-9 items-center gap-2 rounded-full border px-3 text-[12.5px] font-medium theme-transition hover:border-[var(--border-strong)] cursor-pointer"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-secondary)",
            }}
          >
            {theme === "warm" ? (
              <>
                <Moon className="h-3.5 w-3.5" strokeWidth={1.7} />
                <span className="hidden lg:inline">Midnight</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5" strokeWidth={1.7} />
                <span className="hidden lg:inline">Warm Paper</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenWriteModal}
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 sm:px-4 text-[13px] font-medium transition-all duration-200 hover:opacity-92 active:scale-[0.98] cursor-pointer"
            style={{
              backgroundColor: "var(--accent)",
              color: theme === "warm" ? "#FAF7F2" : "#12141C",
            }}
          >
            <PenLine className="h-3.5 w-3.5" strokeWidth={1.9} />
            <span className="hidden sm:inline">Write a Letter</span>
            <span className="sm:hidden">Write</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border theme-transition cursor-pointer"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" strokeWidth={1.7} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.7} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="md:hidden border-t px-5 py-4 space-y-2 theme-transition"
          style={{
            backgroundColor: "var(--bg-modal)",
            borderColor: "var(--border-subtle)",
          }}
        >
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-[14px] transition-colors"
            style={{
              backgroundColor: isArchive ? "var(--bg-elevated)" : "transparent",
              color: isArchive ? "var(--text-primary)" : "var(--text-secondary)",
              fontWeight: isArchive ? 500 : 400,
            }}
          >
            The Archive
          </Link>
          <Link
            href="/drift"
            onClick={() => setMobileMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-[14px] transition-colors"
            style={{
              backgroundColor: isDrift ? "var(--bg-elevated)" : "transparent",
              color: isDrift ? "var(--text-primary)" : "var(--text-secondary)",
              fontWeight: isDrift ? 500 : 400,
            }}
          >
            Drift (Cross-Border)
          </Link>
        </div>
      )}
    </header>
  );
}
