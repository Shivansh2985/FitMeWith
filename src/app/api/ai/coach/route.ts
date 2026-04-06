import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { generateText, isGeminiConfigured } from "@/lib/gemini";
import {
  dailyCaloriesForBulk,
  dailyCaloriesForCut,
  maintenanceCaloriesSimple,
} from "@/lib/formulas";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    mode?: "cut" | "bulk";
    weightKg?: number;
    heightCm?: number;
    kgChange?: number;
    days?: number;
    diet?: "veg" | "nonveg";
  };

  const weightKg = Number(body.weightKg) || 70;
  const heightCm = Number(body.heightCm) || 170;
  const kg = Number(body.kgChange) || 1;
  const days = Math.max(1, Number(body.days) || 30);
  const diet = body.diet === "nonveg" ? "nonveg" : "veg";
  const mode = body.mode === "bulk" ? "bulk" : "cut";

  const maintenance = maintenanceCaloriesSimple(weightKg);
  const targetDaily =
    mode === "cut"
      ? dailyCaloriesForCut({ maintenance, kgToLose: kg, days })
      : dailyCaloriesForBulk({ maintenance, kgToGain: kg, days });

  const formulaNote = `Maintenance (~weight×32): ${maintenance} kcal/day. Target for ${mode} (${kg} kg / ${days} d): ${targetDaily} kcal/day.`;

  if (!isGeminiConfigured()) {
    return NextResponse.json({
      targetDaily,
      maintenance,
      formulaNote,
      plan: `Connect Gemini for a personalized ${diet} meal plan. ${formulaNote}`,
    });
  }

  const prompt = `You are FitWithMe AI coach. User wants ${mode === "cut" ? "fat loss" : "lean weight gain"}.
Stats: ${weightKg}kg, ${heightCm}cm. Target intake ~${targetDaily} kcal/day (${diet} diet).
Give: (1) 1 short paragraph coaching tone (2) One day sample meal plan with rough kcal per meal (3) hydration & training tip.
Reference that maintenance estimate used weight*32 rule and deficit/surplus from ~7700 kcal/kg over ${days} days for ~${kg} kg change. Keep under 220 words.`;

  const plan = (await generateText(prompt)) || formulaNote;

  return NextResponse.json({
    targetDaily,
    maintenance,
    formulaNote,
    plan,
  });
}
