"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { bmi as calcBmi, bmiCategory } from "@/lib/formulas";

export default function BmiPage() {
  const [w, setW] = useState(70);
  const [h, setH] = useState(170);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((p: { weightKg?: number; heightCm?: number }) => {
        if (p.weightKg) setW(p.weightKg);
        if (p.heightCm) setH(p.heightCm);
      })
      .catch(() => {});
  }, []);

  const b = calcBmi(w, h);
  const cat = bmiCategory(b);

  async function syncProfile() {
    await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weightKg: w, heightCm: h }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold md:text-3xl">BMI</h1>
        <p className="text-sm text-muted-foreground">
          Body Mass Index = weight (kg) ÷ height (m)². Sync values back to your profile for
          the rest of the app.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Measurements</CardTitle>
            <CardDescription>Adjust and save to profile</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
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
            <Button className="rounded-xl" onClick={() => void syncProfile()}>
              Save to profile
            </Button>
            {saved && (
              <p className="text-sm text-primary">Profile updated.</p>
            )}
          </CardContent>
        </Card>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Card className="h-full border-border/50 bg-gradient-to-br from-primary/15 via-transparent to-accent/10">
            <CardHeader>
              <CardTitle>Your BMI</CardTitle>
              <CardDescription>Instant classification</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-display text-6xl font-black text-gradient">{b}</p>
              <p className="mt-2 text-lg font-semibold">{cat}</p>
              <p className="mt-4 text-sm text-muted-foreground">
                BMI is a screening tool, not a diagnosis. For athletes, lean mass may skew
                results — pair with body composition checks.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
