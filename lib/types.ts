export type ChapterStatus =
  | "not_started"
  | "started"
  | "learning"
  | "practicing"
  | "revising"
  | "mastered";

export interface Subject {
  id: string;
  name: string;
  nameBn: string;
  color: string;
}

export interface Chapter {
  id: string;
  subjectId: string;
  name: string;
  status: ChapterStatus;
  weak: boolean;
  revisions: number; // 0–5 completed revisions
  lastRevision: string | null; // YYYY-MM-DD
}

export interface Session {
  id: string;
  subjectId: string;
  chapterId: string | null;
  minutes: number;
  date: string; // YYYY-MM-DD
  notes: string;
}

export interface McqRecord {
  id: string;
  subjectId: string;
  chapterId: string | null;
  total: number;
  correct: number;
  date: string;
}

export interface CqRecord {
  id: string;
  subjectId: string;
  chapterId: string | null;
  count: number;
  marksObtained: number;
  totalMarks: number;
  weakAreas: string;
  notes: string;
  date: string;
}

export interface MockTest {
  id: string;
  name: string;
  subjectId: string | null; // null = combined / full test
  totalMarks: number;
  marksObtained: number;
  mistakes: string;
  date: string;
}

export type TaskType = "daily" | "weekly";
export type TaskPriority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  type: TaskType;
  priority: TaskPriority;
  deadline: string | null;
  done: boolean;
  createdAt: string;
}

export type NoteType = "chapter" | "formula" | "mistake" | "quick";

export interface Note {
  id: string;
  type: NoteType;
  subjectId: string | null;
  title: string;
  content: string;
  updatedAt: string;
}

export interface Settings {
  dailyGoalMinutes: number;
}

export interface Data {
  version: number;
  subjects: Subject[];
  chapters: Chapter[];
  sessions: Session[];
  mcqs: McqRecord[];
  cqs: CqRecord[];
  mocks: MockTest[];
  tasks: Task[];
  notes: Note[];
  settings: Settings;
}
