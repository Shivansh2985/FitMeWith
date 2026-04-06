import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { generateJsonFromPrompt, isGeminiConfigured } from "@/lib/gemini";

export type ParsedMeal = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  breakdown: string;
  items: string[];
};

const FALLBACK: ParsedMeal = {
  calories: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
  breakdown: "Could not estimate — add Gemini API key or try simpler wording.",
  items: [],
};

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { text } = (await req.json()) as { text?: string };
  if (!text?.trim()) {
    return NextResponse.json({ error: "Missing text" }, { status: 400 });
  }

  if (!isGeminiConfigured()) {
    return NextResponse.json({
      ...FALLBACK,
      breakdown:
        "Gemini API key not configured. Set GOOGLE_GEMINI_API_KEY in .env.local.",
    });
  }

  const prompt = `You are a clinical nutrition assistant. Parse the user's meal description and return ONLY valid JSON with:
- calories (number, total kcal estimate range mid-point as integer)
- protein (number, grams)
- carbs (number, grams)
- fat (number, grams)
- breakdown (string, 2-4 sentences like a coach: mention roti/paneer etc. and approximate macros)
- items (array of short strings, what they ate)

Meal: """${text.replace(/"/g, "'").slice(0, 2000)}"""`;

  const parsed = await generateJsonFromPrompt<ParsedMeal>(prompt, FALLBACK);

  const safe: ParsedMeal = {
    calories: Number(parsed.calories) || 0,
    protein: Number(parsed.protein) || 0,
    carbs: Number(parsed.carbs) || 0,
    fat: Number(parsed.fat) || 0,
    breakdown: String(parsed.breakdown || FALLBACK.breakdown),
    items: Array.isArray(parsed.items)
      ? parsed.items.map(String)
      : [String(text).slice(0, 80)],
  };

  return NextResponse.json(safe);
}
