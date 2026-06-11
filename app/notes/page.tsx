"use client";

import React, { useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { EmptyState, PageHeader, PageLoading } from "@/components/shell";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/seed";
import { shortDate, todayKey } from "@/lib/helpers";
import { NoteType } from "@/lib/types";
import { cn } from "@/lib/utils";

const NOTE_TABS: { value: NoteType; label: string }[] = [
  { value: "chapter", label: "Chapter notes" },
  { value: "formula", label: "Formula notes" },
  { value: "mistake", label: "Mistake notes" },
  { value: "quick", label: "Quick revision" },
];

export default function NotesPage() {
  const { data, update } = useStore();
  const [tab, setTab] = useState<NoteType>("chapter");
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [showForm, setShowForm] = useState(false);

  if (!data) return <PageLoading />;

  const add = () => {
    if (!title.trim() && !content.trim()) return;
    update((d) => {
      d.notes.unshift({
        id: uid(),
        type: tab,
        subjectId: subjectId || null,
        title: title.trim() || "Untitled note",
        content: content.trim(),
        updatedAt: todayKey(),
      });
      return d;
    });
    setTitle("");
    setContent("");
    setShowForm(false);
  };

  const remove = (id: string) => {
    if (!confirm("Delete this note?")) return;
    update((d) => {
      d.notes = d.notes.filter((n) => n.id !== id);
      return d;
    });
  };

  const q = search.trim().toLowerCase();
  const notes = data.notes.filter(
    (n) =>
      n.type === tab &&
      (!q ||
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q))
  );

  return (
    <div>
      <PageHeader
        title="Notes"
        action={
          <Button onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" /> New note
          </Button>
        }
      />

      {/* Tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {NOTE_TABS.map((t) => {
          const count = data.notes.filter((n) => n.type === t.value).length;
          return (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                tab === t.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-accent"
              )}
            >
              {t.label} {count > 0 && `(${count})`}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search notes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Add form */}
      {showForm && (
        <Card className="mb-4">
          <CardHeader>
            <CardTitle className="text-base">
              New {NOTE_TABS.find((t) => t.value === tab)?.label.toLowerCase()}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label>Title</Label>
                <Input className="mt-1" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div>
                <Label>Subject (optional)</Label>
                <Select className="mt-1" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                  <option value="">— No subject —</option>
                  {data.subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label>Content</Label>
              <Textarea
                className="mt-1 min-h-[120px]"
                placeholder="Write your note — formulas, mistakes, quick points…"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={add}>Save note</Button>
              <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notes grid */}
      {notes.length === 0 ? (
        <EmptyState message='No notes in this section yet. Tap "New note" to add one.' />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {notes.map((n) => {
            const subj = data.subjects.find((s) => s.id === n.subjectId);
            return (
              <Card key={n.id} className="flex flex-col">
                <CardContent className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium leading-snug">{n.title}</p>
                    <button
                      onClick={() => remove(n.id)}
                      aria-label="Delete note"
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 flex-1 whitespace-pre-wrap text-sm text-muted-foreground">
                    {n.content}
                  </p>
                  <p className="mt-3 text-xs text-muted-foreground">
                    {subj && (
                      <>
                        <span
                          className="mr-1 inline-block h-2 w-2 rounded-full"
                          style={{ backgroundColor: subj.color }}
                        />
                        {subj.name} ·{" "}
                      </>
                    )}
                    {shortDate(n.updatedAt)}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
