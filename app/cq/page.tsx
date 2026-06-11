"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { EmptyState, PageHeader, PageLoading } from "@/components/shell";
import { ChapterSelect, SubjectSelect } from "@/components/pickers";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/seed";
import { shortDate, todayKey } from "@/lib/helpers";

export default function CqPage() {
  const { data, update } = useStore();
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [count, setCount] = useState("1");
  const [marksObtained, setMarksObtained] = useState("");
  const [totalMarks, setTotalMarks] = useState("10");
  const [weakAreas, setWeakAreas] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(todayKey());

  useEffect(() => {
    if (data && !subjectId && data.subjects.length > 0)
      setSubjectId(data.subjects[0].id);
  }, [data, subjectId]);

  if (!data) return <PageLoading />;

  const totalCqs = data.cqs.reduce((s, q) => s + q.count, 0);
  const sumObtained = data.cqs.reduce((s, q) => s + q.marksObtained, 0);
  const sumTotal = data.cqs.reduce((s, q) => s + q.totalMarks, 0);
  const avgPct = sumTotal > 0 ? Math.round((sumObtained / sumTotal) * 100) : 0;

  const add = () => {
    const n = parseInt(count, 10);
    const got = parseFloat(marksObtained);
    const tot = parseFloat(totalMarks);
    if (!subjectId || !Number.isFinite(n) || n <= 0) return;
    if (!Number.isFinite(got) || !Number.isFinite(tot) || tot <= 0 || got < 0 || got > tot) {
      alert("Check the marks — obtained must be between 0 and total.");
      return;
    }
    update((d) => {
      d.cqs.unshift({
        id: uid(),
        subjectId,
        chapterId: chapterId || null,
        count: n,
        marksObtained: got,
        totalMarks: tot,
        weakAreas: weakAreas.trim(),
        notes: notes.trim(),
        date,
      });
      return d;
    });
    setMarksObtained("");
    setWeakAreas("");
    setNotes("");
  };

  const remove = (id: string) =>
    update((d) => {
      d.cqs = d.cqs.filter((q) => q.id !== id);
      return d;
    });

  const recent = [...data.cqs].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <PageHeader
        title="CQ Tracker"
        subtitle="Track সৃজনশীল practice — marks, weak areas, and follow-up notes."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">CQs completed</p><p className="text-2xl font-bold">{totalCqs}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Marks earned</p><p className="text-2xl font-bold">{sumObtained}/{sumTotal}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Average score</p><p className="text-2xl font-bold">{sumTotal > 0 ? `${avgPct}%` : "—"}</p></CardContent></Card>
      </div>

      <Card className="mt-4">
        <CardHeader><CardTitle className="text-base">Log CQ practice</CardTitle></CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Label>Subject</Label>
              <SubjectSelect value={subjectId} onChange={(v) => { setSubjectId(v); setChapterId(""); }} className="mt-1" />
            </div>
            <div>
              <Label>Chapter</Label>
              <ChapterSelect subjectId={subjectId} value={chapterId} onChange={setChapterId} className="mt-1" />
            </div>
            <div>
              <Label>Number of CQs</Label>
              <Input className="mt-1" type="number" min={1} value={count} onChange={(e) => setCount(e.target.value)} />
            </div>
            <div>
              <Label>Date</Label>
              <Input className="mt-1" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <Label>Marks obtained</Label>
              <Input className="mt-1" type="number" min={0} step="0.5" value={marksObtained} onChange={(e) => setMarksObtained(e.target.value)} />
            </div>
            <div>
              <Label>Total marks</Label>
              <Input className="mt-1" type="number" min={1} step="0.5" value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Label>Weak areas (e.g. &quot;গ অংশে ব্যাখ্যা দুর্বল&quot;)</Label>
              <Input className="mt-1" value={weakAreas} onChange={(e) => setWeakAreas(e.target.value)} />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <Label>Notes</Label>
              <Textarea className="mt-1" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="flex items-end">
              <Button className="w-full" onClick={add}><Plus className="h-4 w-4" /> Save</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader><CardTitle className="text-base">CQ history</CardTitle></CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <EmptyState message="No CQ practice logged yet." />
          ) : (
            <ul className="space-y-2">
              {recent.map((q) => {
                const subj = data.subjects.find((s) => s.id === q.subjectId);
                const ch = data.chapters.find((c) => c.id === q.chapterId);
                const pct = Math.round((q.marksObtained / q.totalMarks) * 100);
                return (
                  <li key={q.id} className="rounded-lg border p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">
                        <span className="mr-2 inline-block h-2 w-2 rounded-full" style={{ backgroundColor: subj?.color }} />
                        {subj?.name} — {q.count} CQ · {q.marksObtained}/{q.totalMarks} ({pct}%)
                      </p>
                      <button onClick={() => remove(q.id)} aria-label="Delete record" className="shrink-0 text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {shortDate(q.date)}{ch ? ` · ${ch.name}` : ""}
                    </p>
                    {q.weakAreas && (
                      <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                        Weak: {q.weakAreas}
                      </p>
                    )}
                    {q.notes && (
                      <p className="mt-1 text-xs text-muted-foreground">{q.notes}</p>
                    )}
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
