import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface LetterRow {
  id: string;
  title: string;
  genre: string;
  city: string;
  country: string;
  content: string;
  resonates: number;
  created_at: string;
}

export interface ReplyRow {
  id: string;
  letter_id: string;
  city: string;
  country: string;
  content: string;
  created_at: string;
}

export interface NewLetterInput {
  title: string;
  genre: string;
  city: string;
  country: string;
  content: string;
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

function isPlaceholder(value: string): boolean {
  if (!value) return true;
  const lower = value.toLowerCase();
  return (
    lower.includes("your-project") ||
    lower.includes("your_supabase") ||
    lower.includes("your-anon-key") ||
    lower.includes("replace-me") ||
    lower.includes("placeholder")
  );
}

export const isSupabaseConfigured =
  !isPlaceholder(supabaseUrl) &&
  !isPlaceholder(supabaseAnonKey) &&
  /^https?:\/\//i.test(supabaseUrl);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
