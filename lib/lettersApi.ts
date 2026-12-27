import {
  Letter,
  LetterMood,
  MOOD_OPTIONS,
  type NewReplyInput,
  type Reply,
} from "@/types/letter";
import {
  isSupabaseConfigured,
  type LetterRow,
  type NewLetterInput,
  type ReplyRow,
  supabase,
} from "@/lib/supabase";

const RESONATED_STORAGE_KEY = "paper-drift-resonated-ids";

function normalizeMood(genre: string): LetterMood {
  if (MOOD_OPTIONS.includes(genre as LetterMood)) {
    return genre as LetterMood;
  }
  return "Unsent Letters";
}

function deterministicStampCode(city: string, id: string): string {
  const letters = city
    .replace(/[^a-zA-Z]/g, "")
    .slice(0, 3)
    .toUpperCase()
    .padEnd(3, "X");
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) % 900;
  }
  const num = String(100 + Math.abs(hash));
  return `${letters} · ${num}`;
}

export function formatDisplayDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function isMissingRepliesTableError(message: string, code?: string): boolean {
  const lower = message.toLowerCase();
  return (
    code === "42P01" ||
    code === "PGRST205" ||
    lower.includes("relation \"public.replies\" does not exist") ||
    lower.includes("could not find the table 'public.replies'") ||
    lower.includes("table \"replies\" does not exist")
  );
}

export function getResonatedIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(RESONATED_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.map(String)) : new Set();
  } catch {
    return new Set();
  }
}

export function saveResonatedIds(ids: Set<string>): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(RESONATED_STORAGE_KEY, JSON.stringify([...ids]));
  } catch {
    // ignore storage errors in restricted browsing modes
  }
}

export function mapRowToLetter(
  row: LetterRow,
  resonatedIds: Set<string>
): Letter {
  return {
    id: row.id,
    title: row.title,
    mood: normalizeMood(row.genre),
    city: row.city,
    country: row.country,
    date: formatDisplayDate(row.created_at),
    content: row.content,
    resonates: row.resonates ?? 0,
    hasResonated: resonatedIds.has(row.id),
    stampCode: deterministicStampCode(row.city, row.id),
  };
}

export function mapRowToReply(row: ReplyRow): Reply {
  return {
    id: row.id,
    letterId: row.letter_id,
    city: row.city,
    country: row.country,
    content: row.content,
    date: formatDisplayDate(row.created_at),
    createdAt: row.created_at,
  };
}

export async function fetchLettersFromSupabase(): Promise<Letter[]> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("letters")
    .select("id, title, genre, city, country, content, resonates, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message || "Could not load letters from Supabase.");
  }

  const resonatedIds = getResonatedIds();
  return ((data as LetterRow[]) ?? []).map((row) =>
    mapRowToLetter(row, resonatedIds)
  );
}

export async function createLetterInSupabase(
  input: NewLetterInput
): Promise<Letter> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("letters")
    .insert({
      title: input.title,
      genre: input.genre,
      city: input.city,
      country: input.country,
      content: input.content,
      resonates: 0,
    })
    .select("id, title, genre, city, country, content, resonates, created_at")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Could not save your letter.");
  }

  const resonatedIds = getResonatedIds();
  return mapRowToLetter(data as LetterRow, resonatedIds);
}

export async function updateLetterResonatesInSupabase(
  id: string,
  nextCount: number
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase is not configured.");
  }

  const safeCount = Math.max(0, nextCount);
  const { error } = await supabase
    .from("letters")
    .update({ resonates: safeCount })
    .eq("id", id);

  if (error) {
    throw new Error(error.message || "Could not update resonate count.");
  }
}

export async function fetchAllRepliesFromSupabase(): Promise<Reply[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from("replies")
    .select("id, letter_id, city, country, content, created_at")
    .order("created_at", { ascending: true });

  if (error) {
    if (isMissingRepliesTableError(error.message ?? "", error.code)) {
      return [];
    }
    throw new Error(error.message || "Could not load echoes from Supabase.");
  }

  return ((data as ReplyRow[]) ?? []).map(mapRowToReply);
}

export async function fetchRepliesForLetterFromSupabase(
  letterId: string
): Promise<Reply[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from("replies")
    .select("id, letter_id, city, country, content, created_at")
    .eq("letter_id", letterId)
    .order("created_at", { ascending: true });

  if (error) {
    if (isMissingRepliesTableError(error.message ?? "", error.code)) {
      return [];
    }
    throw new Error(error.message || "Could not load replies for this letter.");
  }

  return ((data as ReplyRow[]) ?? []).map(mapRowToReply);
}

export async function createReplyInSupabase(
  input: NewReplyInput
): Promise<Reply> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase is not configured.");
  }

  const { data, error } = await supabase
    .from("replies")
    .insert({
      letter_id: input.letterId,
      city: input.city,
      country: input.country,
      content: input.content,
    })
    .select("id, letter_id, city, country, content, created_at")
    .single();

  if (error || !data) {
    if (isMissingRepliesTableError(error?.message ?? "", error?.code)) {
      throw new Error(
        "The replies table hasn't been created yet. Run supabase/phase3_schema.sql in your Supabase SQL Editor."
      );
    }
    throw new Error(error?.message || "Could not send your echo.");
  }

  return mapRowToReply(data as ReplyRow);
}
