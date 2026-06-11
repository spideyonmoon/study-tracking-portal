"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Flag, Plus, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EmptyState, PageHeader, PageLoading } from "@/components/shell";
import { SubjectSelect } from "@/components/pickers";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/seed";
import {
  STATUS_BADGE,
  STATUS_LABEL,
  STATUS_ORDER,
  STATUS_PCT,
  subjectProgress,
} from "@/lib/helpers";
import { ChapterStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

function ChaptersInner() {
  const { data, update } = useStore();
  const params = useSearchParams();
  const [filter, setFilter] = useState(params.get("subject") ?? "");
  const [newName, setNewName] = useState("");
  const [newSubject, setNewSubject] = useState("");

  if (!data) return <PageLoading />;

  const subjectForAdd = newSubject || filter || data.subjects[0]?.id || "";
  const chapters = data.chapters.filter(
    (c) => !filter || c.subjectId === filter
  );
  const filterSubject = data.subjects.find((s) => s.id === filter);

  const setStatus = (id: string, status: ChapterStatus) =>
    update((d) => {
      const ch = d.chapters.find((c) => c.id === id);
      if (ch) ch.status = status;
      return d;
    });

  const toggleWeak = (id: string) =>
    update((d) => {
      const ch = d.chapters.find((c) => c.id === id);
      if (ch) ch.weak = !ch.weak;
      return d;
    });

  const addChapter = () => {
    const name = newName.trim();
    if (!name || !subjectForAdd) return;
    update((d) => {
      d.chapters.push({
        id: uid(),
        subjectId: subjectForAdd,
        name,
        status: "not_started",
        weak: false,
        revisions: 0,
        lastRevision: null,
      });
      return d;
    });
    setNewName("");
  };

  const removeChapter = (id: string) => {
    if (!confirm("Delete this chapter? Its sessions/records stay but lose the chapter link.")) return;
    update((d) => {
      d.chapters = d.chapters.filter((c) => c.id !== id);
      d.sessions.forEach((s) => {
        if (s.chapterId === id) s.chapterId = null;
      });
      d.mcqs.forEach((m) => {
        if (m.chapterId === id) m.chapterId = null;
      });
      d.cqs.forEach((q) => {
        if (q.chapterId === id) q.chapterId = null;
      });
      return d;
    });
  };

  return (
    <div>
      <PageHeader
        title="Chapters"
        subtitle={
          filterSubject
            ? `${filterSubject.name} — ${subjectProgress(data, filterSubject.id)}% complete`
            : "Track every chapter through six stages, from Not Started to Mastered."
        }
      />

      {/* Filter + add */}
      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <SubjectSelect value={filter} onChange={setFilter} allowAll />
        <Input
          placeholder="New chapter name…"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addChapter()}
        />
        <SubjectSelect value={subjectForAdd} onChange={setNewSubject} />
        <Button onClick={addChapter}>
          <Plus className="h-4 w-4" /> Add chapter
        </Button>
      </div>

      {chapters.length === 0 ? (
        <EmptyState message="No chapters here yet — add one above." />
      ) : (
        <div className="space-y-2">
          {chapters.map((ch) => {
            const subj = data.subjects.find((s) => s.id === ch.subjectId);
            return (
              <Card key={ch.id}>
                <CardContent className="p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: subj?.color }}
                      title={subj?.name}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{ch.name}</p>
                      {!filter && (
                        <p className="text-xs text-muted-foreground">
                          {subj?.name}
                        </p>
                      )}
                    </div>
                    <Badge className={STATUS_BADGE[ch.status]}>
                      {STATUS_LABEL[ch.status]}
                    </Badge>
                    <Select
                      value={ch.status}
                      onChange={(e) =>
                        setStatus(ch.id, e.target.value as ChapterStatus)
                      }
                      className="h-8 w-36 text-xs"
                    >
                      {STATUS_ORDER.map((s) => (
                        <option key={s} value={s}>
                          {STATUS_LABEL[s]}
                        </option>
                      ))}
                    </Select>
                    <button
                      onClick={() => toggleWeak(ch.id)}
                      aria-label="Flag as weak"
                      title={ch.weak ? "Unflag weak chapter" : "Flag as weak"}
                      className={cn(
                        "inline-flex h-8 w-8 items-center justify-center rounded-md border",
                        ch.weak
                          ? "border-amber-400 bg-amber-100 text-amber-600 dark:bg-amber-950"
                          : "border-input text-muted-foreground hover:bg-accent"
                      )}
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => removeChapter(ch.id)}
                      aria-label="Delete chapter"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-input text-muted-foreground hover:bg-destructive hover:text-destructive-foreground"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-3 flex items-center gap-3">
                    <Progress
                      value={STATUS_PCT[ch.status]}
                      color={subj?.color}
                      className="h-1.5"
                    />
                    <span className="w-10 shrink-0 text-right text-xs text-muted-foreground">
                      {STATUS_PCT[ch.status]}%
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ChaptersPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ChaptersInner />
    </Suspense>
  );
}
