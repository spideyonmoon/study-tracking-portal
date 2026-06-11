"use client";

import Link from "next/link";
import {
  AlertTriangle,
  CalendarDays,
  CheckSquare,
  Clock,
  Flame,
  RotateCcw,
  Target,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { EmptyState, PageHeader, PageLoading } from "@/components/shell";
import { useStore } from "@/lib/store";
import {
  fmtHM,
  monthMinutes,
  overallProgress,
  revisionDue,
  shortDate,
  streak,
  subjectProgress,
  todayKey,
  todayMinutes,
  totalMinutes,
  weakChapters,
  weekMinutes,
} from "@/lib/helpers";

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: React.ElementType;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between p-4">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold">{value}</p>
          {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
        </div>
        <div className="rounded-lg bg-primary/10 p-2 text-primary">
          <Icon className="h-4 w-4" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const { data } = useStore();
  if (!data) return <PageLoading />;

  const today = todayMinutes(data);
  const goal = data.settings.dailyGoalMinutes;
  const goalPct = goal > 0 ? Math.min(100, Math.round((today / goal) * 100)) : 0;
  const weak = weakChapters(data).slice(0, 6);
  const dueRevisions = data.chapters.filter(revisionDue).slice(0, 5);
  const pendingTasks = data.tasks
    .filter((t) => !t.done)
    .sort((a, b) => (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999"))
    .slice(0, 5);
  const masteredCount = data.chapters.filter(
    (c) => c.status === "mastered"
  ).length;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle={`Today is ${new Date().toLocaleDateString("en-GB", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })}`}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard
          label="Today"
          value={fmtHM(today)}
          sub={`${goalPct}% of ${fmtHM(goal)} goal`}
          icon={Clock}
        />
        <StatCard label="This Week" value={fmtHM(weekMinutes(data))} sub="Last 7 days" icon={CalendarDays} />
        <StatCard label="This Month" value={fmtHM(monthMinutes(data))} sub="Last 30 days" icon={CalendarDays} />
        <StatCard label="Total" value={fmtHM(totalMinutes(data))} sub={`${data.sessions.length} sessions`} icon={Target} />
        <StatCard
          label="Streak"
          value={`${streak(data)} days`}
          sub={today > 0 ? "Studied today ✓" : "No session yet today"}
          icon={Flame}
        />
      </div>

      {/* Daily goal bar */}
      <Card className="mt-4">
        <CardContent className="p-4">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="font-medium">Daily goal progress</span>
            <span className="text-muted-foreground">
              {fmtHM(today)} / {fmtHM(goal)}
            </span>
          </div>
          <Progress value={goalPct} className="h-3" />
        </CardContent>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {/* Subject progress */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Subject progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.subjects.map((s) => {
              const pct = subjectProgress(data, s.id);
              return (
                <Link
                  key={s.id}
                  href={`/chapters?subject=${s.id}`}
                  className="block"
                >
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium">{s.name}</span>
                    <span className="text-muted-foreground">{pct}%</span>
                  </div>
                  <Progress value={pct} color={s.color} />
                </Link>
              );
            })}
            <div className="mt-3 flex items-center justify-between rounded-lg bg-secondary px-3 py-2 text-sm">
              <span className="font-medium">Overall chapter progress</span>
              <span>
                {overallProgress(data)}% · {masteredCount}/
                {data.chapters.length} mastered
              </span>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {/* Weak chapters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Weak chapters
              </CardTitle>
            </CardHeader>
            <CardContent>
              {weak.length === 0 ? (
                <EmptyState message="No weak chapters yet. Flag chapters on the Chapters page, or they'll show automatically when MCQ accuracy drops below 60%." />
              ) : (
                <ul className="space-y-2">
                  {weak.map((w) => {
                    const subj = data.subjects.find(
                      (s) => s.id === w.chapter.subjectId
                    );
                    return (
                      <li
                        key={w.chapter.id}
                        className="flex items-center justify-between gap-2 text-sm"
                      >
                        <span className="truncate">
                          <span
                            className="mr-2 inline-block h-2 w-2 rounded-full"
                            style={{ backgroundColor: subj?.color }}
                          />
                          {w.chapter.name}
                        </span>
                        <Badge className="shrink-0 bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                          {w.reason}
                        </Badge>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Revisions due */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <RotateCcw className="h-4 w-4 text-primary" />
                Revisions due
              </CardTitle>
            </CardHeader>
            <CardContent>
              {dueRevisions.length === 0 ? (
                <EmptyState message="Nothing due. Mark revisions on the Revision page to start the spaced-repetition cycle." />
              ) : (
                <ul className="space-y-2">
                  {dueRevisions.map((c) => (
                    <li
                      key={c.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="truncate">{c.name}</span>
                      <Badge className="shrink-0 bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                        R{c.revisions + 1} due
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          {/* Upcoming tasks */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckSquare className="h-4 w-4 text-emerald-500" />
                Upcoming tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              {pendingTasks.length === 0 ? (
                <EmptyState message="No pending tasks. Add daily or weekly tasks on the Tasks page." />
              ) : (
                <ul className="space-y-2">
                  {pendingTasks.map((t) => (
                    <li
                      key={t.id}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="truncate">{t.title}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {t.deadline
                          ? t.deadline < todayKey()
                            ? "Overdue"
                            : shortDate(t.deadline)
                          : "—"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
