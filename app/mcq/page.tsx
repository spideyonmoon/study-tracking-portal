"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { EmptyState, PageHeader, PageLoading } from "@/components/shell";
import { ChapterSelect, SubjectSelect } from "@/components/pickers";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/seed";
import { mcqAccuracy, shortDate, todayKey } from "@/lib/helpers";

export default function McqPage() {
  const { data, update } = useStore();
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [total, setTotal] = useState("");
  const [correct, setCorrect] = useState("");
  const [date, setDate] = useState(todayKey());

  useEffect(() => {
    if (data && !subjectId && data.subjects.length > 0)
      setSubjectId(data.subjects[0].id);
  }, [data, subjectId]);

  if (!data) return <PageLoading />;

  const overall = mcqAccuracy(data.mcqs);

  const add = () => {
    const t = parseInt(total, 10);
    const c = parseInt(correct, 10);
    if (!subjectId || !Number.isFinite(t) || !Number.isFinite(c) || t <= 0)
      return;
    if (c < 0 || c > t) {
      alert("Correct answers can't exceed total MCQs.");
      return;
    }
    update((d) => {
      d.mcqs.unshift({
        id: uid(),
        subjectId,
        chapterId: chapterId || null,
        total: t,
        correct: c,
        date,
      });
      return d;
    });
    setTotal("");
    setCorrect("");
  };

  const remove = (id: string) =>
    update((d) => {
      d.mcqs = d.mcqs.filter((m) => m.id !== id);
      return d;
    });

  // Subject-wise table
  const bySubject = data.subjects
    .map((s) => ({
      subject: s,
      ...mcqAccuracy(data.mcqs.filter((m) => m.subjectId === s.id)),
    }))
    .filter((row) => row.total > 0);

  // Chapter-wise table (chapters with attempts, lowest accuracy first)
  const byChapter = data.chapters
    .map((c) => ({
      chapter: c,
      subject: data.subjects.find((s) => s.id === c.subjectId),
      ...mcqAccuracy(data.mcqs.filter((m) => m.chapterId === c.id)),
    }))
    .filter((row) => row.total > 0)
    .sort((a, b) => a.accuracy - b.accuracy);

  const recent = [...data.mcqs]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 15);

  return (
    <div>
      <PageHeader
        title="MCQ Tracker"
        subtitle="Log each practice batch — accuracy is calculated for you."
      />

      {/* Overall stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Total solved</p><p className="text-2xl font-bold">{overall.total}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Correct</p><p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{overall.correct}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Wrong</p><p className="text-2xl font-bold text-rose-600 dark:text-rose-400">{overall.total - overall.correct}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Accuracy</p><p className="text-2xl font-bold">{overall.total > 0 ? `${overall.accuracy}%` : "—"}</p></CardContent></Card>
      </div>

      {/* Add form */}
      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">Log MCQ practice</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <Label>Subject</Label>
              <SubjectSelect
                value={subjectId}
                onChange={(v) => {
                  setSubjectId(v);
                  setChapterId("");
                }}
                className="mt-1"
              />
            </div>
            <div className="lg:col-span-2">
              <Label>Chapter</Label>
              <ChapterSelect
                subjectId={subjectId}
                value={chapterId}
                onChange={setChapterId}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Total MCQs</Label>
              <Input className="mt-1" type="number" min={1} value={total} onChange={(e) => setTotal(e.target.value)} />
            </div>
            <div>
              <Label>Correct</Label>
              <Input className="mt-1" type="number" min={0} value={correct} onChange={(e) => setCorrect(e.target.value)} />
            </div>
            <div>
              <Label>Date</Label>
              <Input className="mt-1" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="flex items-end">
              <Button className="w-full" onClick={add}>
                <Plus className="h-4 w-4" /> Save
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {/* Subject-wise */}
        <Card>
          <CardHeader><CardTitle className="text-base">Subject-wise accuracy</CardTitle></CardHeader>
          <CardContent>
            {bySubject.length === 0 ? (
              <EmptyState message="No MCQ records yet." />
            ) : (
              <div className="space-y-3">
                {bySubject.map((row) => (
                  <div key={row.subject.id}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{row.subject.name}</span>
                      <span className="text-muted-foreground">
                        {row.correct}/{row.total} · {row.accuracy}%
                      </span>
                    </div>
                    <Progress value={row.accuracy} color={row.subject.color} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Chapter-wise */}
        <Card>
          <CardHeader><CardTitle className="text-base">Chapter-wise accuracy (weakest first)</CardTitle></CardHeader>
          <CardContent>
            {byChapter.length === 0 ? (
              <EmptyState message="Log MCQs against chapters to see this breakdown." />
            ) : (
              <ul className="space-y-2">
                {byChapter.slice(0, 10).map((row) => (
                  <li key={row.chapter.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate">
                      <span
                        className="mr-2 inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: row.subject?.color }}
                      />
                      {row.chapter.name}
                    </span>
                    <span
                      className={
                        row.accuracy < 60
                          ? "shrink-0 font-semibold text-rose-600 dark:text-rose-400"
                          : "shrink-0 text-muted-foreground"
                      }
                    >
                      {row.accuracy}% ({row.total})
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent records */}
      <Card className="mt-4">
        <CardHeader><CardTitle className="text-base">Recent records</CardTitle></CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <EmptyState message="Nothing logged yet." />
          ) : (
            <ul className="space-y-2">
              {recent.map((m) => {
                const subj = data.subjects.find((s) => s.id === m.subjectId);
                const ch = data.chapters.find((c) => c.id === m.chapterId);
                const acc = Math.round((m.correct / m.total) * 100);
                return (
                  <li key={m.id} className="flex items-center justify-between gap-2 rounded-lg border p-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium">
                        {subj?.name} — {m.correct}/{m.total} ({acc}%)
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {shortDate(m.date)}{ch ? ` · ${ch.name}` : ""}
                      </p>
                    </div>
                    <button onClick={() => remove(m.id)} aria-label="Delete record" className="shrink-0 text-muted-foreground hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
