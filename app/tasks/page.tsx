"use client";

import React, { useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { EmptyState, PageHeader, PageLoading } from "@/components/shell";
import { useStore } from "@/lib/store";
import { uid } from "@/lib/seed";
import { shortDate, todayKey } from "@/lib/helpers";
import { Task, TaskPriority, TaskType } from "@/lib/types";
import { cn } from "@/lib/utils";

const PRIORITY_BADGE: Record<TaskPriority, string> = {
  high: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  medium: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  low: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
};

const PRIORITY_RANK: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function TaskRow({
  task,
  onToggle,
  onDelete,
}: {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const overdue = !task.done && task.deadline !== null && task.deadline < todayKey();
  return (
    <li className="flex items-center gap-3 rounded-lg border p-3">
      <button
        onClick={onToggle}
        aria-label={task.done ? "Mark pending" : "Mark complete"}
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors",
          task.done
            ? "border-emerald-500 bg-emerald-500 text-white"
            : "border-input hover:border-primary"
        )}
      >
        {task.done && <Check className="h-3.5 w-3.5" />}
      </button>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate text-sm",
            task.done && "text-muted-foreground line-through"
          )}
        >
          {task.title}
        </p>
        <p className="text-xs text-muted-foreground">
          {task.type === "daily" ? "Daily" : "Weekly"}
          {task.deadline && (
            <>
              {" · "}
              <span className={overdue ? "font-medium text-rose-500" : ""}>
                {overdue ? "Overdue — " : "Due "}
                {shortDate(task.deadline)}
              </span>
            </>
          )}
        </p>
      </div>
      <Badge className={PRIORITY_BADGE[task.priority]}>{task.priority}</Badge>
      <button
        onClick={onDelete}
        aria-label="Delete task"
        className="shrink-0 text-muted-foreground hover:text-destructive"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </li>
  );
}

export default function TasksPage() {
  const { data, update } = useStore();
  const [title, setTitle] = useState("");
  const [type, setType] = useState<TaskType>("daily");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [deadline, setDeadline] = useState("");

  if (!data) return <PageLoading />;

  const add = () => {
    if (!title.trim()) return;
    update((d) => {
      d.tasks.unshift({
        id: uid(),
        title: title.trim(),
        type,
        priority,
        deadline: deadline || null,
        done: false,
        createdAt: todayKey(),
      });
      return d;
    });
    setTitle("");
    setDeadline("");
  };

  const toggle = (id: string) =>
    update((d) => {
      const t = d.tasks.find((x) => x.id === id);
      if (t) t.done = !t.done;
      return d;
    });

  const remove = (id: string) =>
    update((d) => {
      d.tasks = d.tasks.filter((x) => x.id !== id);
      return d;
    });

  const clearCompleted = () =>
    update((d) => {
      d.tasks = d.tasks.filter((x) => !x.done);
      return d;
    });

  const pending = data.tasks
    .filter((t) => !t.done)
    .sort(
      (a, b) =>
        (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999") ||
        PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
    );
  const completed = data.tasks.filter((t) => t.done);

  return (
    <div>
      <PageHeader
        title="Tasks"
        subtitle={`${pending.length} pending · ${completed.length} completed`}
      />

      <Card>
        <CardContent className="p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Label>Task</Label>
              <Input
                className="mt-1"
                placeholder='e.g. "Solve 30 MCQs — ভৌত আলোকবিজ্ঞান"'
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && add()}
              />
            </div>
            <div>
              <Label>Type</Label>
              <Select className="mt-1" value={type} onChange={(e) => setType(e.target.value as TaskType)}>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </Select>
            </div>
            <div>
              <Label>Priority</Label>
              <Select className="mt-1" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <Label>Deadline</Label>
                <Input className="mt-1" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
              </div>
              <Button onClick={add}><Plus className="h-4 w-4" /></Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Pending</CardTitle></CardHeader>
          <CardContent>
            {pending.length === 0 ? (
              <EmptyState message="All clear. Add tomorrow's plan above." />
            ) : (
              <ul className="space-y-2">
                {pending.map((t) => (
                  <TaskRow key={t.id} task={t} onToggle={() => toggle(t.id)} onDelete={() => remove(t.id)} />
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Completed</CardTitle>
            {completed.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearCompleted}>
                Clear all
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {completed.length === 0 ? (
              <EmptyState message="Completed tasks land here." />
            ) : (
              <ul className="space-y-2">
                {completed.map((t) => (
                  <TaskRow key={t.id} task={t} onToggle={() => toggle(t.id)} onDelete={() => remove(t.id)} />
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
