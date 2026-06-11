"use client";

import React from "react";
import { Select } from "@/components/ui/select";
import { useStore } from "@/lib/store";

export function SubjectSelect({
  value,
  onChange,
  allowAll = false,
  allowCombined = false,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  allowAll?: boolean;
  allowCombined?: boolean;
  className?: string;
}) {
  const { data } = useStore();
  if (!data) return null;
  return (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    >
      {allowAll && <option value="">All subjects</option>}
      {allowCombined && <option value="">Combined / Full test</option>}
      {data.subjects.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name} · {s.nameBn}
        </option>
      ))}
    </Select>
  );
}

export function ChapterSelect({
  subjectId,
  value,
  onChange,
  className,
}: {
  subjectId: string;
  value: string;
  onChange: (v: string) => void;
  className?: string;
}) {
  const { data } = useStore();
  if (!data) return null;
  const chapters = data.chapters.filter((c) => c.subjectId === subjectId);
  return (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    >
      <option value="">— No specific chapter —</option>
      {chapters.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </Select>
  );
}
