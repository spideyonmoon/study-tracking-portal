"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, Plus, Square, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { EmptyState, PageHeader, PageLoading } from "@/components/shell";
import { ChapterSelect, SubjectSelect } from "@/components/pickers";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/seed";
import { fmtHM, shortDate, todayKey, todayMinutes } from "@/lib/helpers";

type TimerState = "idle" | "running" | "paused";

function fmtClock(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

export default function SessionsPage() {
  const { data, update } = useStore();
  const [state, setState] = useState<TimerState>("idle");
  const [elapsed, setElapsed] = useState(0); // seconds
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [notes, setNotes] = useState("");
  const [manualMin, setManualMin] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Tick while running
  useEffect(() => {
    if (state === "running") {
      intervalRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state]);

  // Default subject once data loads
  useEffect(() => {
    if (data && !subjectId && data.subjects.length > 0) {
      setSubjectId(data.subjects[0].id);
    }
  }, [data, subjectId]);

  if (!data) return <PageLoading />;

  const saveSession = (minutes: number) => {
    if (minutes <= 0 || !subjectId) return;
    update((d) => {
      d.sessions.unshift({
        id: uid(),
        subjectId,
        chapterId: chapterId || null,
        minutes,
        date: todayKey(),
        notes: notes.trim(),
      });
      return d;
    });
    setNotes("");
  };

  const stop = () => {
    const minutes = Math.max(1, Math.round(elapsed / 60));
    saveSession(minutes);
    setState("idle");
    setElapsed(0);
  };

  const addManual = () => {
    const minutes = parseInt(manualMin, 10);
    if (!Number.isFinite(minutes) || minutes <= 0) return;
    saveSession(minutes);
    setManualMin("");
  };

  const deleteSession = (id: string) =>
    update((d) => {
      d.sessions = d.sessions.filter((s) => s.id !== id);
      return d;
    });

  const recent = [...data.sessions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 20);

  return (
    <div>
      <PageHeader
        title="Study Timer"
        subtitle={`Studied today: ${fmtHM(todayMinutes(data))}`}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Timer */}
        <Card>
          <CardContent className="p-6">
            <p
              className="text-center font-mono text-5xl font-bold tabular-nums tracking-tight"
              aria-live="polite"
            >
              {fmtClock(elapsed)}
            </p>
            <p className="mt-1 text-center text-xs text-muted-foreground">
              {state === "idle" && "Pick a subject and start a session"}
              {state === "running" && "Session running"}
              {state === "paused" && "Paused — resume or stop to save"}
            </p>

            <div className="mt-5 flex justify-center gap-2">
              {state === "idle" && (
                <Button size="lg" onClick={() => setState("running")} disabled={!subjectId}>
                  <Play className="h-4 w-4" /> Start session
                </Button>
              )}
              {state === "running" && (
                <>
                  <Button size="lg" variant="secondary" onClick={() => setState("paused")}>
                    <Pause className="h-4 w-4" /> Pause
                  </Button>
                  <Button size="lg" variant="destructive" onClick={stop}>
                    <Square className="h-4 w-4" /> Stop &amp; save
                  </Button>
                </>
              )}
              {state === "paused" && (
                <>
                  <Button size="lg" onClick={() => setState("running")}>
                    <Play className="h-4 w-4" /> Resume
                  </Button>
                  <Button size="lg" variant="destructive" onClick={stop}>
                    <Square className="h-4 w-4" /> Stop &amp; save
                  </Button>
                </>
              )}
            </div>

            <div className="mt-6 space-y-3">
              <div>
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
              <div>
                <Label>Chapter (optional)</Label>
                <ChapterSelect
                  subjectId={subjectId}
                  value={chapterId}
                  onChange={setChapterId}
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Session notes (optional)</Label>
                <Textarea
                  className="mt-1"
                  placeholder="What did you cover? Any doubts to follow up?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              <div className="flex items-end gap-2 border-t pt-3">
                <div className="flex-1">
                  <Label>Forgot the timer? Add minutes manually</Label>
                  <Input
                    className="mt-1"
                    type="number"
                    min={1}
                    placeholder="e.g. 45"
                    value={manualMin}
                    onChange={(e) => setManualMin(e.target.value)}
                  />
                </div>
                <Button variant="outline" onClick={addManual}>
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent sessions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent sessions</CardTitle>
          </CardHeader>
          <CardContent>
            {recent.length === 0 ? (
              <EmptyState message="No sessions yet. Your first one starts the streak." />
            ) : (
              <ul className="space-y-2">
                {recent.map((s) => {
                  const subj = data.subjects.find((x) => x.id === s.subjectId);
                  const ch = data.chapters.find((x) => x.id === s.chapterId);
                  return (
                    <li
                      key={s.id}
                      className="flex items-start justify-between gap-2 rounded-lg border p-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="font-medium">
                          <span
                            className="mr-2 inline-block h-2 w-2 rounded-full"
                            style={{ backgroundColor: subj?.color }}
                          />
                          {subj?.name ?? "Unknown"} · {fmtHM(s.minutes)}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {shortDate(s.date)}
                          {ch ? ` · ${ch.name}` : ""}
                          {s.notes ? ` · ${s.notes}` : ""}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteSession(s.id)}
                        aria-label="Delete session"
                        className="shrink-0 text-muted-foreground hover:text-destructive"
                      >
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
    </div>
  );
}
