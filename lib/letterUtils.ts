import { LetterMood } from "@/types/letter";

export function getMoodColorVar(mood: LetterMood): string {
  switch (mood) {
    case "Unsent Letters":
      return "var(--mood-unsent)";
    case "Short Stories":
      return "var(--mood-stories)";
    case "Midnight Thoughts":
      return "var(--mood-midnight)";
    case "Hope":
      return "var(--mood-hope)";
    case "Life Lessons":
      return "var(--mood-lessons)";
    case "Love":
      return "var(--mood-love)";
    case "Friendship":
      return "var(--mood-friendship)";
    case "Soft Quotes":
      return "var(--mood-quotes)";
  }
}

export function getReadingTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 180));
  return `${minutes} min read`;
}

export function generateStampCode(city: string): string {
  const letters = city
    .replace(/[^a-zA-Z]/g, "")
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, "X");
  const num = String(Math.floor(100 + Math.random() * 899));
  return `${letters} · ${num}`;
}

export function formatTodayDate(): string {
  return new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}
