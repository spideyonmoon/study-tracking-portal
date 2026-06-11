"use client";

import React, { useRef, useState } from "react";
import { Download, RotateCcw, Upload } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader, PageLoading } from "@/components/shell";
import { useStore } from "@/lib/store";
import { seedData } from "@/lib/seed";
import { fmtHM, totalMinutes } from "@/lib/helpers";
import { Data } from "@/lib/types";

export default function SettingsPage() {
  const { data, update, replace } = useStore();
  const fileRef = useRef<HTMLInputElement>(null);
  const [saved, setSaved] = useState(false);

  if (!data) return <PageLoading />;

  const setGoal = (v: string) => {
    const minutes = parseInt(v, 10);
    update((d) => {
      d.settings.dailyGoalMinutes = Number.isFinite(minutes) && minutes > 0 ? minutes : 0;
      return d;
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const exportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `study-portal-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Data;
        if (!parsed.subjects || !parsed.chapters) {
          alert("This doesn't look like a Study Portal backup file.");
          return;
        }
        if (confirm("Importing replaces all current data. Continue?")) {
          replace(parsed);
        }
      } catch {
        alert("Couldn't read that file — make sure it's a JSON backup exported from Settings.");
      }
    };
    reader.readAsText(file);
  };

  const resetAll = () => {
    if (
      confirm(
        "Reset everything? All sessions, records, tasks and notes will be deleted. Export a backup first if you're unsure."
      )
    ) {
      replace(seedData());
    }
  };

  return (
    <div>
      <PageHeader title="Settings" />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Daily study goal</CardTitle>
            <CardDescription>
              Used for the goal bar on the Dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Label>Minutes per day</Label>
            <div className="mt-1 flex items-center gap-3">
              <Input
                type="number"
                min={0}
                step={30}
                className="max-w-[140px]"
                value={data.settings.dailyGoalMinutes || ""}
                onChange={(e) => setGoal(e.target.value)}
              />
              <span className="text-sm text-muted-foreground">
                = {fmtHM(data.settings.dailyGoalMinutes)} / day
                {saved && <span className="ml-2 text-emerald-500">Saved ✓</span>}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Your data</CardTitle>
            <CardDescription>
              Everything is stored locally in this browser ({fmtHM(totalMinutes(data))} tracked,{" "}
              {data.sessions.length} sessions). Export a JSON backup regularly — clearing browser
              data will erase it.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={exportData}>
              <Download className="h-4 w-4" /> Export backup
            </Button>
            <Button variant="outline" onClick={() => fileRef.current?.click()}>
              <Upload className="h-4 w-4" /> Import backup
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importData(f);
                e.target.value = "";
              }}
            />
            <Button variant="destructive" onClick={resetAll}>
              <RotateCcw className="h-4 w-4" /> Reset all data
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">About</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            <p>
              Study Tracking Portal v1 — built for HSC 2026 + admission preparation.
              Chapters are seeded from the 2025 rearranged (short) syllabus; verify against the
              official NCTB PDF and edit freely on the Chapters page. Theme follows your system
              by default — use the sun/moon button to switch light and dark mode.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
