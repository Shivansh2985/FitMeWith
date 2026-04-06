"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Footprints, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MealEntry, WorkoutEntry } from "@/app/api/daily/route";
import { caloriesFromSteps } from "@/lib/formulas";
import { formatDate } from "@/lib/utils";

export default function StepsPage() {
  const [steps, setSteps] = useState(0);
  const [weightKg, setWeightKg] = useState(70);
  const [saved, setSaved] = useState<string | null>(null);

  const today = formatDate(new Date());

  const refresh = useCallback(async () => {
    const [pRes, dRes] = await Promise.all([
      fetch("/api/profile"),
      fetch("/api/daily?days=14"),
    ]);
    const p = await pRes.json();
    const d = await dRes.json();
    if (p.weightKg) setWeightKg(p.weightKg);
    const log = d.logs?.find((l: { date: string }) => l.date === today);
    if (log?.steps != null) setSteps(log.steps);
  }, [today]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const burn = caloriesFromSteps(weightKg, steps);

  async function save() {
    const dRes = await fetch("/api/daily?days=14");
    const d = await dRes.json();
    const log = d.logs?.find((l: { date: string }) => l.date === today);
    const meals: MealEntry[] = log?.meals ?? [];
    const workouts: WorkoutEntry[] = log?.workouts ?? [];
    await fetch("/api/daily", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: today,
        steps,
        meals,
        workouts,
        weightKg,
      }),
    });
    setSaved("Steps saved · burn recalculated.");
    setTimeout(() => setSaved(null), 3000);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold md:text-3xl">Steps</h1>
        <p className="text-sm text-muted-foreground">
          We estimate walk burn with MET-based math (moderate walking). Gemini can refine
          odd edge cases from the meal tool; steps stay formula-first for consistency.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Footprints className="h-5 w-5 text-primary" />
              Daily steps
            </CardTitle>
            <CardDescription>Updates your day record for charts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Steps count</Label>
              <Input
                type="number"
                min={0}
                value={steps || ""}
                onChange={(e) => setSteps(Number(e.target.value))}
                className="rounded-xl text-lg font-semibold"
              />
            </div>
            <div className="space-y-2">
              <Label>Weight for burn (kg)</Label>
              <Input
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="rounded-xl"
              />
            </div>
            <Button className="w-full rounded-xl" onClick={() => void save()}>
              <Save className="h-4 w-4" />
              Save today
            </Button>
            {saved && <p className="text-sm text-primary">{saved}</p>}
          </CardContent>
        </Card>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Card className="h-full border-border/50 bg-gradient-to-br from-chart-1/15 to-transparent">
            <CardHeader>
              <CardTitle>Estimated burn</CardTitle>
              <CardDescription>From steps × weight (MET walking model)</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-display text-5xl font-black text-gradient">{burn}</p>
              <p className="text-sm text-muted-foreground">kilocalories</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
