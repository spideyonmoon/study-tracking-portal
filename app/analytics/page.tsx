"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState, PageHeader, PageLoading } from "@/components/shell";
import { useStore } from "@/lib/store";
import {
  STATUS_HEX,
  STATUS_LABEL,
  STATUS_ORDER,
  addDays,
  mcqAccuracy,
  minutesInRange,
  shortDate,
  subjectProgress,
  todayKey,
} from "@/lib/helpers";

const tooltipStyle = {
  backgroundColor: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 8,
  fontSize: 12,
  color: "hsl(var(--foreground))",
};

function ChartCard({
  title,
  children,
  empty,
}: {
  title: string;
  children?: React.ReactNode;
  empty?: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {empty ? (
          <EmptyState message={empty} />
        ) : (
          <div className="h-64 w-full">{children}</div>
        )}
      </CardContent>
    </Card>
  );
}

export default function AnalyticsPage() {
  const { data } = useStore();
  if (!data) return <PageLoading />;

  const t = todayKey();

  // 1) Daily hours — last 14 days
  const daily = Array.from({ length: 14 }, (_, i) => {
    const day = addDays(t, i - 13);
    return {
      day: shortDate(day),
      hours:
        Math.round((minutesInRange(data, day, day) / 60) * 10) / 10,
    };
  });

  // 2) Weekly hours — last 8 weeks (7-day windows, the latest ending today)
  const weeklyData = Array.from({ length: 8 }, (_, i) => {
    const end = addDays(t, -(7 - 1 - i) * 7);
    const start = addDays(end, -6);
    return {
      week: shortDate(start),
      hours: Math.round((minutesInRange(data, start, end) / 60) * 10) / 10,
    };
  });

  // 3) Subject progress
  const progressData = data.subjects.map((s) => ({
    name: s.name.length > 10 ? s.name.slice(0, 9) + "…" : s.name,
    progress: subjectProgress(data, s.id),
    color: s.color,
  }));

  // 4) MCQ accuracy by subject
  const mcqData = data.subjects
    .map((s) => {
      const stats = mcqAccuracy(data.mcqs.filter((m) => m.subjectId === s.id));
      return {
        name: s.name.length > 10 ? s.name.slice(0, 9) + "…" : s.name,
        accuracy: stats.accuracy,
        attempts: stats.total,
        color: s.color,
      };
    })
    .filter((row) => row.attempts > 0);

  // 5) Mock test improvement
  const mockData = [...data.mocks]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m) => ({
      date: shortDate(m.date),
      score: Math.round((m.marksObtained / m.totalMarks) * 100),
      name: m.name,
    }));

  // 6) Chapter completion (status distribution)
  const statusData = STATUS_ORDER.map((s) => ({
    name: STATUS_LABEL[s],
    value: data.chapters.filter((c) => c.status === s).length,
    color: STATUS_HEX[s],
  })).filter((row) => row.value > 0);

  const hasSessions = data.sessions.length > 0;

  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="Your study data, visualized. Charts fill in as you log sessions, MCQs, and mocks."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard
          title="Daily study hours (last 14 days)"
          empty={hasSessions ? undefined : "Log study sessions to see daily hours."}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={daily}>
              <CartesianGrid strokeOpacity={0.15} vertical={false} />
              <XAxis dataKey="day" fontSize={11} tickLine={false} axisLine={false} interval={1} />
              <YAxis fontSize={11} tickLine={false} axisLine={false} width={28} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fillOpacity: 0.08 }} />
              <Bar dataKey="hours" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Weekly study hours (last 8 weeks)"
          empty={hasSessions ? undefined : "Log study sessions to see weekly trends."}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={weeklyData}>
              <CartesianGrid strokeOpacity={0.15} vertical={false} />
              <XAxis dataKey="week" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis fontSize={11} tickLine={false} axisLine={false} width={28} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="hours" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Subject progress (%)">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={progressData}>
              <CartesianGrid strokeOpacity={0.15} vertical={false} />
              <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} fontSize={11} tickLine={false} axisLine={false} width={28} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fillOpacity: 0.08 }} />
              <Bar dataKey="progress" radius={[4, 4, 0, 0]}>
                {progressData.map((row, i) => (
                  <Cell key={i} fill={row.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="MCQ accuracy by subject (%)"
          empty={mcqData.length > 0 ? undefined : "Log MCQ practice to see accuracy by subject."}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={mcqData}>
              <CartesianGrid strokeOpacity={0.15} vertical={false} />
              <XAxis dataKey="name" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} fontSize={11} tickLine={false} axisLine={false} width={28} />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fillOpacity: 0.08 }} />
              <Bar dataKey="accuracy" radius={[4, 4, 0, 0]}>
                {mcqData.map((row, i) => (
                  <Cell key={i} fill={row.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Mock test improvement (%)"
          empty={mockData.length > 0 ? undefined : "Log mock tests to track your score trend."}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockData}>
              <CartesianGrid strokeOpacity={0.15} vertical={false} />
              <XAxis dataKey="date" fontSize={11} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} fontSize={11} tickLine={false} axisLine={false} width={28} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Chapter completion"
          empty={statusData.length > 0 ? undefined : "Add chapters to see their status spread."}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
              >
                {statusData.map((row, i) => (
                  <Cell key={i} fill={row.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
