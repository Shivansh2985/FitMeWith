"use client";

import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type DayRow = {
  date: string;
  totalIntake?: number;
  stepCaloriesBurned?: number;
  totalWorkoutBurn?: number;
  dayPoints?: number;
};

export function IntakeBurnChart({ data }: { data: DayRow[] }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const chartData = data.map((d) => ({
    date: d.date.slice(5),
    intake: d.totalIntake ?? 0,
    burn: (d.stepCaloriesBurned ?? 0) + (d.totalWorkoutBurn ?? 0),
  }));

  if (!ready) {
    return <div className="h-64 w-full min-w-0 rounded-xl bg-muted/20" />;
  }

  return (
    <div className="h-64 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <defs>
            <linearGradient id="fillIntake" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--chart-1))" stopOpacity={0.5} />
              <stop offset="100%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="fillBurn" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="hsl(var(--chart-2))" stopOpacity={0.45} />
              <stop offset="100%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 6" className="stroke-border/40" />
          <XAxis dataKey="date" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
          <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              background: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "12px",
            }}
          />
          <Area
            type="monotone"
            dataKey="intake"
            stroke="hsl(var(--chart-1))"
            fill="url(#fillIntake)"
            strokeWidth={2}
            name="Intake (kcal)"
          />
          <Area
            type="monotone"
            dataKey="burn"
            stroke="hsl(var(--chart-2))"
            fill="url(#fillBurn)"
            strokeWidth={2}
            name="Burn (kcal)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PointsChart({ data }: { data: DayRow[] }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  const chartData = data.map((d) => ({
    date: d.date.slice(5),
    points: d.dayPoints ?? 0,
  }));

  if (!ready) {
    return <div className="h-56 w-full min-w-0 rounded-xl bg-muted/20" />;
  }

  return (
    <div className="h-56 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="4 6" className="stroke-border/40" />
          <XAxis dataKey="date" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
          <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }} />
          <Tooltip
            contentStyle={{
              background: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "12px",
            }}
          />
          <Bar
            dataKey="points"
            fill="hsl(var(--chart-3))"
            radius={[8, 8, 0, 0]}
            name="Day points"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
