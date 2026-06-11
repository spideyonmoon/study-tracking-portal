"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PageHeader, PageLoading } from "@/components/shell";
import { useStore } from "@/lib/store";
import { fmtHM, mcqAccuracy, subjectProgress } from "@/lib/helpers";

export default function SubjectsPage() {
  const { data } = useStore();
  if (!data) return <PageLoading />;

  return (
    <div>
      <PageHeader
        title="Subjects"
        subtitle="Tap a subject to open its chapter tracker."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.subjects.map((s) => {
          const chapters = data.chapters.filter((c) => c.subjectId === s.id);
          const mastered = chapters.filter(
            (c) => c.status === "mastered"
          ).length;
          const pct = subjectProgress(data, s.id);
          const minutes = data.sessions
            .filter((x) => x.subjectId === s.id)
            .reduce((sum, x) => sum + x.minutes, 0);
          const acc = mcqAccuracy(
            data.mcqs.filter((m) => m.subjectId === s.id)
          );
          return (
            <Link key={s.id} href={`/chapters?subject=${s.id}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{s.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {s.nameBn}
                      </p>
                    </div>
                    <span className="ml-auto text-lg font-bold">{pct}%</span>
                  </div>
                  <Progress value={pct} color={s.color} className="mt-3" />
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-lg bg-secondary py-2">
                      <p className="font-semibold">
                        {mastered}/{chapters.length}
                      </p>
                      <p className="text-muted-foreground">Mastered</p>
                    </div>
                    <div className="rounded-lg bg-secondary py-2">
                      <p className="font-semibold">{fmtHM(minutes)}</p>
                      <p className="text-muted-foreground">Studied</p>
                    </div>
                    <div className="rounded-lg bg-secondary py-2">
                      <p className="font-semibold">
                        {acc.total > 0 ? `${acc.accuracy}%` : "—"}
                      </p>
                      <p className="text-muted-foreground">MCQ acc.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
