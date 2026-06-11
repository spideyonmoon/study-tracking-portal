# Study Tracking Portal

A personal study tracking website for HSC 2026 + admission preparation (BUET / DU / CKRUET / Medical). Tracks study hours, subject & chapter progress, MCQ/CQ practice, spaced-repetition revision, mock tests, tasks, and notes — with full analytics.

**Stack:** Next.js 14 (App Router) · React 18 · TypeScript · Tailwind CSS · shadcn-style UI components · Recharts · localStorage (Supabase schema included for cloud sync later).

---

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000 — that's it. No database setup, no environment variables. All data is stored in your browser's localStorage, so the app works fully offline after the first load.

> **Back up your data:** Settings → Export backup. Clearing browser data erases everything, so export the JSON regularly (it also lets you move data between devices).

## Production build

```bash
npm run build
npm start
```

---

## Project structure

```
study-tracking-portal/
├── app/
│   ├── layout.tsx          # Root layout: fonts (Inter + Noto Sans Bengali), theme init, shell
│   ├── globals.css         # Tailwind + light/dark CSS variables
│   ├── page.tsx            # Dashboard
│   ├── subjects/page.tsx   # Subject overview cards
│   ├── chapters/page.tsx   # 6-stage chapter tracker (+ weak flags, add/delete)
│   ├── sessions/page.tsx   # Study timer (start/pause/resume/stop) + session log
│   ├── mcq/page.tsx        # MCQ tracker (overall / subject / chapter accuracy)
│   ├── cq/page.tsx         # CQ tracker (marks, weak areas, notes)
│   ├── revision/page.tsx   # R1–R5 spaced repetition (3→7→15→30 day gaps)
│   ├── mocks/page.tsx      # Mock test tracker
│   ├── tasks/page.tsx      # Daily/weekly tasks with priority + deadline
│   ├── notes/page.tsx      # Chapter / Formula / Mistake / Quick-revision notes
│   ├── analytics/page.tsx  # 6 Recharts charts
│   └── settings/page.tsx   # Daily goal, export/import backup, reset
├── components/
│   ├── shell.tsx           # Sidebar, mobile drawer, theme toggle, PageHeader, EmptyState
│   ├── pickers.tsx         # SubjectSelect / ChapterSelect
│   └── ui/                 # shadcn-style primitives (button, card, input, select, …)
├── lib/
│   ├── types.ts            # All entity types
│   ├── seed.ts             # 7 subjects + HSC 2025 short-syllabus chapters
│   ├── store.tsx           # StoreProvider — localStorage persistence + update()
│   ├── helpers.ts          # Streaks, hours, accuracy, progress %, revision scheduling
│   └── utils.ts            # cn()
└── supabase/schema.sql     # Full PostgreSQL schema with RLS (optional cloud sync)
```

## How the data layer works

`lib/store.tsx` exposes a single `useStore()` hook:

```tsx
const { data, update } = useStore();
update((d) => { d.sessions.unshift(newSession); return d; });
```

Every change is immediately persisted to `localStorage` under the key `study-tracking-portal-v1`. Because all reads/writes go through this one hook, swapping the persistence layer for Supabase later only requires changing `store.tsx` — pages don't change.

### Key logic

- **Chapter progress:** Not Started 0% → Started 20% → Learning 40% → Practicing 60% → Revising 80% → Mastered 100%. Subject progress = average of its chapters.
- **Streak:** consecutive days with at least one session (today not yet studied doesn't break it until tomorrow).
- **Weak chapters:** manually flagged, or auto-detected when chapter MCQ accuracy < 60% over ≥ 10 questions.
- **Revision schedule:** after revision *n*, the next is due in 3 / 7 / 15 / 30 days (R1→R2→R3→R4→R5). Due/overdue chapters surface on the Dashboard and Revision page.

## Migrating to Supabase (optional)

1. Create a project at supabase.com → SQL Editor → run `supabase/schema.sql`.
2. `npm install @supabase/supabase-js` and add `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`.
3. Rewrite `lib/store.tsx` to read/write Supabase tables instead of localStorage (the table columns map 1:1 to the TypeScript types in `lib/types.ts`).
4. Add Supabase Auth for login; RLS policies in the schema already restrict every row to its owner.

A good Claude Code prompt for this step:
> "Replace the localStorage persistence in lib/store.tsx with Supabase using the schema in supabase/schema.sql. Add email login with Supabase Auth. Keep the useStore() API identical so no page components change."

## Deployment (Vercel — free)

1. Push the folder to a GitHub repo.
2. Go to vercel.com → New Project → import the repo → Deploy (no env vars needed for the localStorage version).
3. Open the deployed URL on your phone → browser menu → **Add to Home screen** for an app-like experience.

Note: localStorage is per-browser, so your phone and laptop keep separate data until you either move it with Export/Import or migrate to Supabase.

## Customizing

- **Chapters** are seeded from the HSC 2025 rearranged (short) syllabus — verify against the official NCTB PDF and add/remove on the Chapters page.
- **Daily goal** defaults to 6 h; change it in Settings.
- **Colors/theme** live in `app/globals.css` (CSS variables) and `lib/seed.ts` (subject colors).
- UI components follow shadcn/ui conventions, so you can run `npx shadcn@latest init` later and drop in official components without restyling.
