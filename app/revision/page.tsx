"use client";

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState, PageHeader, PageLoading } from "@/components/shell";
import { SubjectSelect } from "@/components/pickers";
import { useStore } from "@/lib/store";
import {
  nextRevision,
  revisionDue,
  shortDate,
  todayKey,
} from "@/lib/helpers";
import { cn } from "@/lib/utils";

export default function RevisionPage() {
  const { data, update } = useStore();
  const [filter, setFilter] = useState("");

  if (!data) return <PageLoading />;

  const chapters = data.chapters.filter(
    (c) => !filter || c.subjectId === filter
  );
  const due = data.chapters.filter(revisionDue);

  const setRevisions = (id: string, n: number) =>
    update((d) => {
      const ch = d.chapters.find((c) => c.id === id);
      if (!ch) return d;
      if (ch.revisions === n) {
        // Tap the same number again to undo it
        ch.revisions = n - 1;
        ch.lastRevision = n - 1 > 0 ? ch.lastRevision : null;
      } else {
        ch.revisions = n;
        ch.lastRevision = todayKey();
      }
      return d;
    });

  return (
    <div>
      <PageHeader
        title="Revision"
        subtitle="Spaced repetition: gaps of 3 → 7 → 15 → 30 days after each revision. Tap R1–R5 to mark a revision done today."
      />

      {due.length > 0 && (
        <Card className="mb-4 border-rose-200 dark:border-rose-900">
          <CardHeader>
            <CardTitle className="text-base text-rose-600 dark:text-rose-400">
              Due / overdue today ({due.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1 text-sm">
              {due.map((c) => {
                const subj = data.subjects.find((s) => s.id === c.subjectId);
                return (
                  <li key={c.id} className="flex items-center justify-between">
                    <span className="truncate">
                      <span
                        className="mr-2 inline-block h-2 w-2 rounded-full"
                        style={{ backgroundColor: subj?.color }}
                      />
                      {c.name}
                    </span>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      R{c.revisions + 1} was due {shortDate(nextRevision(c)!)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}

      <div className="mb-4 max-w-xs">
        <SubjectSelect value={filter} onChange={setFilter} allowAll />
      </div>

      {chapters.length === 0 ? (
        <EmptyState message="No chapters to revise here." />
      ) : (
        <div className="space-y-2">
          {chapters.map((ch) => {
            const subj = data.subjects.find((s) => s.id === ch.subjectId);
            const next = nextRevision(ch);
            const overdue = revisionDue(ch);
            return (
              <Card key={ch.id}>
                <CardContent className="p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        <span
                          className="mr-2 inline-block h-2 w-2 rounded-full"
                          style={{ backgroundColor: subj?.color }}
                        />
                        {ch.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Last revision:{" "}
                        {ch.lastRevision ? shortDate(ch.lastRevision) : "never"}
                        {" · "}
                        Next:{" "}
                        {ch.revisions >= 5
                          ? "complete 🎉"
                          : next
                            ? shortDate(next)
                            : "start with R1"}
                      </p>
                    </div>
                    {overdue && (
                      <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                        Due
                      </Badge>
                    )}
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          onClick={() => setRevisions(ch.id, n)}
                          aria-label={`Mark revision ${n}`}
                          className={cn(
                            "h-8 w-8 rounded-md border text-xs font-semibold transition-colors",
                            ch.revisions >= n
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-input text-muted-foreground hover:bg-accent"
                          )}
                        >
                          R{n}
                        </button>
                      ))}
                    </div>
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
