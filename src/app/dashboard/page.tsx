"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Flame, Footprints, Trophy, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  IntakeBurnChart,
  PointsChart,
  type DayRow,
} from "@/components/dashboard/progress-charts";
import { bmi as calcBmi, bmiCategory } from "@/lib/formulas";

type Profile = {
  weightKg?: number;
  heightCm?: number;
  totalPoints?: number;
  calorieGoal?: number;
  offline?: boolean;
};

export default function DashboardPage() {
  const [logs, setLogs] = useState<DayRow[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/daily?days=14").then((r) => r.json()),
      fetch("/api/profile").then((r) => r.json()),
    ])
      .then(([d, p]) => {
        if (cancelled) return;
        setLogs(d.logs ?? []);
        setProfile(p);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const today = new Date().toISOString().slice(0, 10);
  const todayLog = logs.find((l) => l.date === today);
  const intake = todayLog?.totalIntake ?? 0;
  const burn =
    (todayLog?.stepCaloriesBurned ?? 0) + (todayLog?.totalWorkoutBurn ?? 0);
  const goal = profile?.calorieGoal ?? 2000;
  const progressPct = goal ? Math.min(100, Math.round((intake / goal) * 100)) : 0;
  const w = profile?.weightKg ?? 70;
  const h = profile?.heightCm ?? 170;
  const bmiVal = calcBmi(w, h);
  const bmiCat = bmiCategory(bmiVal);

  return (
    <div className="space-y-6">
      <div>
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-2xl font-bold md:text-3xl"
        >
          Today at a glance
        </motion.h1>
        <p className="text-sm text-muted-foreground">
          Live charts from your saved days. Connect MongoDB to persist across devices.
        </p>
        {profile?.offline && (
          <p className="mt-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
            Set <code className="rounded bg-muted px-1">MONGODB_URI</code> in{" "}
            <code className="rounded bg-muted px-1">.env.local</code> to sync data.
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Utensils className="h-4 w-4 text-primary" />
              Intake today
            </CardDescription>
            <CardTitle className="font-display text-3xl">
              {loading ? "—" : intake}
              <span className="text-lg font-normal text-muted-foreground">
                {" "}
                kcal
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-2 text-xs text-muted-foreground">
              Goal ~{goal} kcal — adjust in Settings
            </p>
            <Progress value={progressPct} />
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-accent" />
              Burn today
            </CardDescription>
            <CardTitle className="font-display text-3xl">
              {loading ? "—" : burn}
              <span className="text-lg font-normal text-muted-foreground">
                {" "}
                kcal
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Steps + logged workouts. Log more in Steps & Burn tabs.
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Footprints className="h-4 w-4 text-chart-3" />
              BMI snapshot
            </CardDescription>
            <CardTitle className="font-display text-3xl">
              {loading ? "—" : bmiVal}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {bmiCat} · height {h} cm / {w} kg
            <div className="mt-3">
              <Button asChild variant="outline" size="sm" className="rounded-xl">
                <Link href="/dashboard/bmi">BMI detail</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-chart-4" />
              Lifetime points
            </CardDescription>
            <CardTitle className="font-display text-3xl">
              {loading ? "—" : profile?.totalPoints ?? 0}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Earn points by logging meals, steps, and workouts.
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Intake vs burn</CardTitle>
            <CardDescription>Last 14 days from your database</CardDescription>
          </CardHeader>
          <CardContent>
            {logs.length === 0 && !loading ? (
              <p className="text-sm text-muted-foreground">
                No data yet — add meals or steps to see this chart.
              </p>
            ) : (
              <IntakeBurnChart data={logs} />
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Daily points</CardTitle>
            <CardDescription>Consistency rewards</CardDescription>
          </CardHeader>
          <CardContent>
            {logs.length === 0 && !loading ? (
              <p className="text-sm text-muted-foreground">
                Log activity to populate your points graph.
              </p>
            ) : (
              <PointsChart data={logs} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
