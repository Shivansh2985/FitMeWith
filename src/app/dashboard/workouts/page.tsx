"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Dumbbell, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MealEntry, WorkoutEntry } from "@/app/api/daily/route";
import { caloriesFromExercise } from "@/lib/formulas";
import { formatDate } from "@/lib/utils";

const ACTIVITIES: { key: string; label: string }[] = [
  { key: "walking", label: "Walking" },
  { key: "running", label: "Running" },
  { key: "cycling", label: "Cycling" },
  { key: "swimming", label: "Swimming" },
  { key: "hiit", label: "HIIT" },
  { key: "rowing", label: "Rowing" },
  { key: "jump_rope", label: "Jump rope" },
  { key: "elliptical", label: "Elliptical" },
];

export default function WorkoutsPage() {
  const [activity, setActivity] = useState("running");
  const [minutes, setMinutes] = useState(30);
  const [weightKg, setWeightKg] = useState(70);
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>([]);
  const [steps, setSteps] = useState(0);
  const [meals, setMeals] = useState<MealEntry[]>([]);

  const today = formatDate(new Date());

  const burnPreview = useMemo(
    () => caloriesFromExercise(weightKg, minutes, activity),
    [weightKg, minutes, activity]
  );

  const refresh = useCallback(async () => {
    const [pRes, dRes] = await Promise.all([
      fetch("/api/profile"),
      fetch("/api/daily?days=14"),
    ]);
    const p = await pRes.json();
    const d = await dRes.json();
    if (p.weightKg) setWeightKg(p.weightKg);
    const log = d.logs?.find((l: { date: string }) => l.date === today);
    if (log) {
      setWorkouts(log.workouts ?? []);
      setSteps(log.steps ?? 0);
      setMeals(log.meals ?? []);
    }
  }, [today]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function addWorkout() {
    const entry: WorkoutEntry = {
      activity,
      minutes,
      caloriesBurned: burnPreview,
    };
    const next = [...workouts, entry];
    await fetch("/api/daily", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: today,
        workouts: next,
        steps,
        meals,
        weightKg,
      }),
    });
    setWorkouts(next);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold md:text-3xl">
          Cardio & exercise burn
        </h1>
        <p className="text-sm text-muted-foreground">
          MET-based estimates scale with your weight and duration. Add each session to
          stack total burn for the day.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Dumbbell className="h-5 w-5 text-accent" />
              Calculator
            </CardTitle>
            <CardDescription>Pick activity, dial minutes, see burn</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Activity</Label>
              <Select value={activity} onValueChange={setActivity}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ACTIVITIES.map((a) => (
                    <SelectItem key={a.key} value={a.key}>
                      {a.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Minutes</Label>
                <Input
                  type="number"
                  min={5}
                  value={minutes}
                  onChange={(e) => setMinutes(Number(e.target.value))}
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label>Weight (kg)</Label>
                <Input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="rounded-xl"
                />
              </div>
            </div>
            <motion.div
              key={burnPreview}
              initial={{ opacity: 0.5, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-accent/30 bg-accent/10 p-4"
            >
              <p className="text-xs text-muted-foreground">Estimated burn</p>
              <p className="font-display text-4xl font-black text-gradient">
                {burnPreview}{" "}
                <span className="text-lg font-semibold text-muted-foreground">kcal</span>
              </p>
            </motion.div>
            <Button className="w-full rounded-xl" onClick={() => void addWorkout()}>
              <Plus className="h-4 w-4" />
              Add to today
            </Button>
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Logged today</CardTitle>
            <CardDescription>{today}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {workouts.length === 0 && (
              <p className="text-sm text-muted-foreground">No sessions yet.</p>
            )}
            {workouts.map((w, i) => (
              <div
                key={`${w.activity}-${i}`}
                className="flex items-center justify-between rounded-xl border border-border/50 bg-muted/30 px-3 py-2 text-sm"
              >
                <span className="capitalize">{w.activity.replace("_", " ")}</span>
                <span className="text-muted-foreground">
                  {w.minutes} min · {w.caloriesBurned} kcal
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
