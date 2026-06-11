import { Chapter, ChapterStatus, Data, McqRecord } from "./types";

export const STATUS_ORDER: ChapterStatus[] = [
  "not_started",
  "started",
  "learning",
  "practicing",
  "revising",
  "mastered",
];

export const STATUS_LABEL: Record<ChapterStatus, string> = {
  not_started: "Not Started",
  started: "Started",
  learning: "Learning",
  practicing: "Practicing",
  revising: "Revising",
  mastered: "Mastered",
};

export const STATUS_PCT: Record<ChapterStatus, number> = {
  not_started: 0,
  started: 20,
  learning: 40,
  practicing: 60,
  revising: 80,
  mastered: 100,
};

export const STATUS_BADGE: Record<ChapterStatus, string> = {
  not_started:
    "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
  started: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  learning:
    "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  practicing:
    "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  revising:
    "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  mastered:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
};

export const STATUS_HEX: Record<ChapterStatus, string> = {
  not_started: "#a1a1aa",
  started: "#0ea5e9",
  learning: "#f59e0b",
  practicing: "#8b5cf6",
  revising: "#f97316",
  mastered: "#10b981",
};

// Spaced-repetition gaps after revision 1..4 (after revision 5 → done)
export const REVISION_GAPS = [3, 7, 15, 30];

// ---------- dates ----------
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

export const todayKey = () => dayKey(new Date());

export function addDays(key: string, n: number): string {
  const d = new Date(key + "T00:00:00");
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

export function shortDate(key: string): string {
  const d = new Date(key + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

// ---------- study time ----------
export function minutesInRange(data: Data, from: string, to: string): number {
  return data.sessions
    .filter((s) => s.date >= from && s.date <= to)
    .reduce((sum, s) => sum + s.minutes, 0);
}

export function todayMinutes(data: Data): number {
  const t = todayKey();
  return minutesInRange(data, t, t);
}

export function weekMinutes(data: Data): number {
  const t = todayKey();
  return minutesInRange(data, addDays(t, -6), t);
}

export function monthMinutes(data: Data): number {
  const t = todayKey();
  return minutesInRange(data, addDays(t, -29), t);
}

export function totalMinutes(data: Data): number {
  return data.sessions.reduce((sum, s) => sum + s.minutes, 0);
}

export function streak(data: Data): number {
  const days = new Set(data.sessions.map((s) => s.date));
  let count = 0;
  let cursor = todayKey();
  // A streak survives if today has no session yet — start counting from yesterday.
  if (!days.has(cursor)) cursor = addDays(cursor, -1);
  while (days.has(cursor)) {
    count++;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function fmtHM(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

// ---------- progress ----------
export function subjectProgress(data: Data, subjectId: string): number {
  const chs = data.chapters.filter((c) => c.subjectId === subjectId);
  if (chs.length === 0) return 0;
  const sum = chs.reduce((acc, c) => acc + STATUS_PCT[c.status], 0);
  return Math.round(sum / chs.length);
}

export function overallProgress(data: Data): number {
  if (data.chapters.length === 0) return 0;
  const sum = data.chapters.reduce((acc, c) => acc + STATUS_PCT[c.status], 0);
  return Math.round(sum / data.chapters.length);
}

// ---------- MCQ ----------
export function mcqAccuracy(records: McqRecord[]): {
  total: number;
  correct: number;
  accuracy: number;
} {
  const total = records.reduce((s, r) => s + r.total, 0);
  const correct = records.reduce((s, r) => s + r.correct, 0);
  return {
    total,
    correct,
    accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
  };
}

// ---------- weak chapters ----------
export interface WeakChapter {
  chapter: Chapter;
  reason: string;
}

export function weakChapters(data: Data): WeakChapter[] {
  const result: WeakChapter[] = [];
  for (const ch of data.chapters) {
    const recs = data.mcqs.filter((m) => m.chapterId === ch.id);
    const stats = mcqAccuracy(recs);
    if (ch.weak) {
      result.push({ chapter: ch, reason: "Flagged weak" });
    } else if (stats.total >= 10 && stats.accuracy < 60) {
      result.push({
        chapter: ch,
        reason: `MCQ accuracy ${stats.accuracy}%`,
      });
    }
  }
  return result;
}

// ---------- revision ----------
export function nextRevision(ch: Chapter): string | null {
  if (ch.revisions <= 0 || ch.revisions >= 5 || !ch.lastRevision) return null;
  return addDays(ch.lastRevision, REVISION_GAPS[ch.revisions - 1]);
}

export function revisionDue(ch: Chapter): boolean {
  const next = nextRevision(ch);
  return next !== null && next <= todayKey();
}
