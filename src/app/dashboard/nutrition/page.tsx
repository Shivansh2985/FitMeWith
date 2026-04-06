"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, Sparkles } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  dailyCaloriesForBulk,
  dailyCaloriesForCut,
  maintenanceCaloriesMifflin,
  maintenanceCaloriesSimple,
} from "@/lib/formulas";

type Profile = {
  heightCm?: number;
  weightKg?: number;
  age?: number;
  sex?: "male" | "female";
  dietType?: "veg" | "nonveg";
};

export default function NutritionPage() {
  const [w, setW] = useState(70);
  const [h, setH] = useState(170);
  const [age, setAge] = useState(25);
  const [sex, setSex] = useState<"male" | "female">("male");
  const [diet, setDiet] = useState<"veg" | "nonveg">("veg");
  const [kg, setKg] = useState(2);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(false);
  const [aiText, setAiText] = useState("");
  const [targets, setTargets] = useState<{
    maintenance: number;
    targetDaily: number;
    formulaNote: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((p: Profile) => {
        if (p.weightKg) setW(p.weightKg);
        if (p.heightCm) setH(p.heightCm);
        if (p.age) setAge(p.age);
        if (p.sex) setSex(p.sex);
        if (p.dietType) setDiet(p.dietType);
      })
      .catch(() => {});
  }, []);

  const simple = maintenanceCaloriesSimple(w);
  const mifflin = maintenanceCaloriesMifflin({
    weightKg: w,
    heightCm: h,
    age,
    sex,
    activityFactor: 1.375,
  });

  async function runCoach(mode: "cut" | "bulk") {
    setLoading(true);
    setAiText("");
    try {
      const res = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          weightKg: w,
          heightCm: h,
          kgChange: kg,
          days,
          diet,
        }),
      });
      const data = await res.json();
      setTargets({
        maintenance: data.maintenance,
        targetDaily: data.targetDaily,
        formulaNote: data.formulaNote,
      });
      setAiText(data.plan || "");
    } finally {
      setLoading(false);
    }
  }

  const cutLocal = dailyCaloriesForCut({
    maintenance: simple,
    kgToLose: kg,
    days,
  });
  const bulkLocal = dailyCaloriesForBulk({
    maintenance: simple,
    kgToGain: kg,
    days,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold md:text-3xl">
          Nutrition engine
        </h1>
        <p className="text-sm text-muted-foreground">
          Maintenance uses <strong>weight × 32</strong> (quick) plus Mifflin–St Jeor
          for comparison. Cuts and surpluses use ~7700 kcal per kg change over your timeline;
          Gemini adds coaching and meal ideas.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Body stats</CardTitle>
            <CardDescription>Used for all calculations on this page</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Weight (kg)</Label>
              <Input
                type="number"
                value={w}
                onChange={(e) => setW(Number(e.target.value))}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Height (cm)</Label>
              <Input
                type="number"
                value={h}
                onChange={(e) => setH(Number(e.target.value))}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Age (Mifflin)</Label>
              <Input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Sex (Mifflin)</Label>
              <Select
                value={sex}
                onValueChange={(v) => setSex(v as "male" | "female")}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Diet style for AI plans</Label>
              <Select
                value={diet}
                onValueChange={(v) => setDiet(v as "veg" | "nonveg")}
              >
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="veg">Vegetarian</SelectItem>
                  <SelectItem value="nonveg">Non-vegetarian</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="h-full border-border/50 bg-gradient-to-br from-primary/10 via-transparent to-accent/10">
            <CardHeader>
              <CardTitle>Maintenance calories</CardTitle>
              <CardDescription>Two independent estimates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Quick (×32)</p>
                <p className="font-display text-4xl font-black text-gradient">
                  {simple}
                  <span className="text-lg font-semibold text-muted-foreground">
                    {" "}
                    kcal
                  </span>
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Mifflin–St Jeor (moderate activity)
                </p>
                <p className="font-display text-3xl font-bold">{mifflin} kcal</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Cut & bulk planner</CardTitle>
          <CardDescription>
            Set how many kilograms you want to shift and your timeline — we compute a safe
            daily calorie target, then Gemini drafts a {diet} plan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>kg to lose or gain</Label>
              <Input
                type="number"
                min={0.5}
                step={0.5}
                value={kg}
                onChange={(e) => setKg(Number(e.target.value))}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Days</Label>
              <Input
                type="number"
                min={7}
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="rounded-xl"
              />
            </div>
          </div>
          <Tabs defaultValue="cut">
            <TabsList className="grid w-full grid-cols-2 rounded-xl">
              <TabsTrigger value="cut">Weight loss</TabsTrigger>
              <TabsTrigger value="bulk">Weight gain</TabsTrigger>
            </TabsList>
            <TabsContent value="cut" className="space-y-4 pt-4">
              <p className="text-sm text-muted-foreground">
                Formula target (maintenance − deficit):{" "}
                <strong>{cutLocal} kcal/day</strong> (floor 800 kcal for safety).
              </p>
              <Button
                className="rounded-xl"
                onClick={() => runCoach("cut")}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Generate cut plan with Gemini
              </Button>
            </TabsContent>
            <TabsContent value="bulk" className="space-y-4 pt-4">
              <p className="text-sm text-muted-foreground">
                Formula target (maintenance + surplus):{" "}
                <strong>{bulkLocal} kcal/day</strong>.
              </p>
              <Button
                className="rounded-xl"
                onClick={() => runCoach("bulk")}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Generate gain plan with Gemini
              </Button>
            </TabsContent>
          </Tabs>

          {targets && (
            <div className="mt-6 rounded-2xl border border-border/60 bg-muted/30 p-4 text-sm">
              <p className="font-semibold text-foreground">{targets.formulaNote}</p>
              <p className="mt-2 text-muted-foreground">
                Suggested daily target:{" "}
                <strong>{targets.targetDaily} kcal</strong> (aligned with formula + AI
                context).
              </p>
            </div>
          )}

          {aiText && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 whitespace-pre-wrap rounded-2xl border border-primary/30 bg-primary/5 p-4 text-sm leading-relaxed"
            >
              {aiText}
            </motion.div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
