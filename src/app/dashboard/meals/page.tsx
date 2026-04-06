"use client";

import { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { MealEntry } from "@/app/api/daily/route";
import { formatDate } from "@/lib/utils";

export default function MealsPage() {
  const [text, setText] = useState("");
  const [parsing, setParsing] = useState(false);
  const [meals, setMeals] = useState<MealEntry[]>([]);
  const [msg, setMsg] = useState("");

  const today = formatDate(new Date());

  const refresh = useCallback(async () => {
    const res = await fetch("/api/daily?days=14");
    const data = await res.json();
    const log = (data.logs as { date: string; meals?: MealEntry[] }[])?.find(
      (l) => l.date === today
    );
    setMeals(log?.meals ?? []);
  }, [today]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  async function parseAndAdd() {
    if (!text.trim()) return;
    setParsing(true);
    setMsg("");
    try {
      const res = await fetch("/api/meals/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const p = await res.json();
      const entry: MealEntry = {
        id: crypto.randomUUID(),
        raw: text.trim(),
        calories: p.calories,
        protein: p.protein,
        carbs: p.carbs,
        fat: p.fat,
        summary: p.breakdown,
      };
      const next = [...meals, entry];
      await fetch("/api/daily", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: today, meals: next }),
      });
      setMeals(next);
      setText("");
      setMsg("Logged and synced to your day.");
    } catch {
      setMsg("Something went wrong. Try again.");
    } finally {
      setParsing(false);
    }
  }

  const totals = meals.reduce(
    (a, m) => ({
      c: a.c + m.calories,
      p: a.p + m.protein,
      cb: a.cb + m.carbs,
      f: a.f + m.fat,
    }),
    { c: 0, p: 0, cb: 0, f: 0 }
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold md:text-3xl">Meal log</h1>
        <p className="text-sm text-muted-foreground">
          Describe what you ate in plain language. Gemini estimates calories and macros;
          everything rolls into your daily chart.
        </p>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>What did you eat?</CardTitle>
          <CardDescription>
            Example: &quot;4 chapatis, 200g full-fat paneer, bowl of dal, small salad&quot;
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type your meal..."
            className="min-h-[140px] rounded-2xl"
          />
          <Button
            className="rounded-xl"
            onClick={() => void parseAndAdd()}
            disabled={parsing || !text.trim()}
          >
            {parsing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Parse & add to today
          </Button>
          {msg && <p className="text-sm text-primary">{msg}</p>}
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Today&apos;s totals</CardTitle>
          <CardDescription>{today}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-xs text-muted-foreground">Calories</p>
              <p className="font-display text-2xl font-bold">{totals.c}</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-xs text-muted-foreground">Protein</p>
              <p className="font-display text-2xl font-bold">{totals.p}g</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-xs text-muted-foreground">Carbs</p>
              <p className="font-display text-2xl font-bold">{totals.cb}g</p>
            </div>
            <div className="rounded-xl bg-muted/40 p-3">
              <p className="text-xs text-muted-foreground">Fat</p>
              <p className="font-display text-2xl font-bold">{totals.f}g</p>
            </div>
          </div>
          <div className="space-y-3">
            <AnimatePresence>
              {meals.map((m) => (
                <motion.div
                  key={m.id}
                  layout
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl border border-border/60 bg-card/60 p-4"
                >
                  <p className="text-sm font-medium">{m.raw}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    ~{m.calories} kcal · P {m.protein}g · C {m.carbs}g · F {m.fat}g
                  </p>
                  {m.summary && (
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {m.summary}
                    </p>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            {meals.length === 0 && (
              <p className="text-sm text-muted-foreground">No meals logged yet.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
