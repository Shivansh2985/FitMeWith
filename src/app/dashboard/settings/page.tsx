"use client";

import { useEffect, useState } from "react";
import { UserProfile } from "@clerk/nextjs";
import { Fingerprint } from "lucide-react";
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
import { Separator } from "@/components/ui/separator";

export default function SettingsPage() {
  const [heightCm, setHeightCm] = useState(170);
  const [weightKg, setWeightKg] = useState(70);
  const [age, setAge] = useState(25);
  const [sex, setSex] = useState<"male" | "female">("male");
  const [dietType, setDietType] = useState<"veg" | "nonveg">("veg");
  const [calorieGoal, setCalorieGoal] = useState(2000);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then(
        (p: {
          heightCm?: number;
          weightKg?: number;
          age?: number;
          sex?: "male" | "female";
          dietType?: "veg" | "nonveg";
          calorieGoal?: number;
        }) => {
          if (p.heightCm != null) setHeightCm(p.heightCm);
          if (p.weightKg != null) setWeightKg(p.weightKg);
          if (p.age != null) setAge(p.age);
          if (p.sex) setSex(p.sex);
          if (p.dietType) setDietType(p.dietType);
          if (p.calorieGoal != null) setCalorieGoal(p.calorieGoal);
        }
      )
      .catch(() => {});
  }, []);

  async function save() {
    setMsg("");
    await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        heightCm,
        weightKg,
        age,
        sex,
        dietType,
        calorieGoal,
      }),
    });
    setMsg("Saved.");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold md:text-3xl">You</h1>
        <p className="text-sm text-muted-foreground">
          Profile powers BMI, burn math, and AI prompts. Passkeys / fingerprint live in
          Clerk security.
        </p>
      </div>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Fingerprint className="h-5 w-5 text-primary" />
            Passkeys & fingerprint
          </CardTitle>
          <CardDescription>
            Open your Clerk user profile below → Security → Passkeys to add Face ID,
            Touch ID, or Windows Hello. Google OAuth is configured at sign-in.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-2xl border border-border/60">
            <UserProfile
              appearance={{
                elements: {
                  rootBox: "w-full",
                  card: "shadow-none border-0 rounded-none bg-transparent",
                },
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/50">
        <CardHeader>
          <CardTitle>Body & goals</CardTitle>
          <CardDescription>Synced to MongoDB when configured</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Height (cm)</Label>
              <Input
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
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
            <div className="space-y-2">
              <Label>Age</Label>
              <Input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label>Sex</Label>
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
            <div className="space-y-2">
              <Label>Preferred diet</Label>
              <Select
                value={dietType}
                onValueChange={(v) => setDietType(v as "veg" | "nonveg")}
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
            <div className="space-y-2">
              <Label>Daily calorie goal (dashboard ring)</Label>
              <Input
                type="number"
                value={calorieGoal}
                onChange={(e) => setCalorieGoal(Number(e.target.value))}
                className="rounded-xl"
              />
            </div>
          </div>
          <Separator />
          <Button className="rounded-xl" onClick={() => void save()}>
            Save profile
          </Button>
          {msg && <p className="text-sm text-primary">{msg}</p>}
        </CardContent>
      </Card>
    </div>
  );
}
