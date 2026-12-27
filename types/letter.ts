export type LetterMood =
  | "Unsent Letters"
  | "Short Stories"
  | "Midnight Thoughts"
  | "Hope"
  | "Life Lessons"
  | "Love"
  | "Friendship"
  | "Soft Quotes";

export type FilterOption = "All" | LetterMood;

export interface Letter {
  id: string;
  title: string;
  mood: LetterMood;
  city: string;
  country: string;
  date: string;
  content: string;
  resonates: number;
  hasResonated?: boolean;
  stampCode?: string;
}

export interface Reply {
  id: string;
  letterId: string;
  city: string;
  country: string;
  content: string;
  date: string;
  createdAt: string;
}

export interface NewReplyInput {
  letterId: string;
  city: string;
  country: string;
  content: string;
}

export const MOOD_OPTIONS: LetterMood[] = [
  "Unsent Letters",
  "Short Stories",
  "Midnight Thoughts",
  "Hope",
  "Life Lessons",
  "Love",
  "Friendship",
  "Soft Quotes",
];

export const FILTER_OPTIONS: FilterOption[] = ["All", ...MOOD_OPTIONS];
