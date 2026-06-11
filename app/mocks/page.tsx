"use client";

import React, { useState } from "react";
import { Plus, Trash2, Trophy } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { EmptyState, PageHeader, PageLoading } from "@/components/shell";
import { SubjectSelect } from "@/components/pickers";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/seed";
import { shortDate, todayKey } from "@/lib/helpers";

export default function MocksPage() {
  const { data, update } = useStore();
  const [name, setName] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [totalMarks, setTotalMarks] = useState("100");
  const [marksObtained, setMarksObtained] = useState("");
  const [mistakes, setMistakes] = useState("");
  const [date, setDate] = useState(todayKey());

  if (!data) return <PageLoading />;

  const mocks = [...data.mocks].sort((a, b) => b.date.localeCompare(a.date));
  const best =
    data.mocks.length > 0
      ? Math.max(
          ...data.mocks.map((m) =>
            Math.round((m.marksObtained / m.totalMarks) * 100)
          )
        )
      : null;
  const latest = mocks[0];
  const avg =
    data.mocks.length > 0
      ? Math.round(
          data.mocks.reduce(
            (s, m) => s + (m.marksObtained / m.totalMarks) * 100,
            0
          ) / data.mocks.length
        )
      : null;

  const add = () => {
    const tot = parseFloat(totalMarks);
    const got = parseFloat(marksObtained);
    if (!name.trim() || !Number.isFinite(tot) || tot <= 0) return;
    if (!Number.isFinite(got) || got < 0 || got > tot) {
      alert("Check the marks — obtained must be between 0 and total.");
      return;
    }
    update((d) => {
      d.mocks.unshift({
        id: uid(),
        name: name.trim(),
        subjectId: subjectId || null,
        totalMarks: tot,
        marksObtained: got,
        mistakes: mistakes.trim(),
        date,
      });
      return d;
    });
    setName("");
    setMarksObtained("");
    setMistakes("");
  };

  const remove = (id: string) =>
    update((d) => {
      d.mocks = d.mocks.filter((m) => m.id !== id);
      return d;
    });

  return (
    <div>
      <PageHeader
        title="Mock Tests"
        subtitle="Every mock logged here feeds the improvement chart in Analytics."
      />

      <div className="grid grid-cols-3 gap-3">
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Tests taken</p><p className="text-2xl font-bold">{data.mocks.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Best score</p><p className="text-2xl font-bold">{best !== null ? `${best}%` : "—"}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-xs text-muted-foreground">Average</p><p className="text-2xl font-bold">{avg !== null ? `${avg}%` : "—"}</p></CardContent></Card>
      </div>

      <Card className="mt-4">
        <CardHeader><CardTitle className="text-base">Log a mock test</CardTitle></CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <Label>Test name</Label>
              <Input className="mt-1" placeholder='e.g. "Udvash Physics Mock 3"' value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <Label>Subject</Label>
              <SubjectSelect value={subjectId} onChange={setSubjectId} allowCombined className="mt-1" />
            </div>
            <div>
              <Label>Date</Label>
              <Input className="mt-1" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div>
              <Label>Total marks</Label>
              <Input className="mt-1" type="number" min={1} value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} />
            </div>
            <div>
              <Label>Marks obtained</Label>
              <Input className="mt-1" type="number" min={0} step="0.25" value={marksObtained} onChange={(e) => setMarksObtained(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Label>Mistakes to review</Label>
              <Textarea className="mt-1" placeholder="Which questions went wrong and why?" value={mistakes} onChange={(e) => setMistakes(e.target.value)} />
            </div>
            <div className="flex items-end">
              <Button className="w-full" onClick={add}><Plus className="h-4 w-4" /> Save test</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader><CardTitle className="text-base">Test history</CardTitle></CardHeader>
        <CardContent>
          {mocks.length === 0 ? (
            <EmptyState message="No mock tests yet. Log your first one above." />
          ) : (
            <ul className="space-y-2">
              {mocks.map((m) => {
                const subj = data.subjects.find((s) => s.id === m.subjectId);
                const pct = Math.round((m.marksObtained / m.totalMarks) * 100);
                const isBest = latest && best !== null && pct === best;
                return (
                  <li key={m.id} className="rounded-lg border p-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="min-w-0 truncate font-medium">{m.name}</p>
                      <div className="flex shrink-0 items-center gap-2">
                        {isBest && (
                          <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                            <Trophy className="mr-1 h-3 w-3" /> Best
                          </Badge>
                        )}
                        <span className="font-bold">{pct}%</span>
                        <button onClick={() => remove(m.id)} aria-label="Delete test" className="text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {shortDate(m.date)} · {subj ? subj.name : "Combined"} ·{" "}
                      {m.marksObtained}/{m.totalMarks}
                    </p>
                    {m.mistakes && (
                      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        Mistakes: {m.mistakes}
                      </p>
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
