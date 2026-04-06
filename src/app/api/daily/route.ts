import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getDb, isDbConfigured } from "@/lib/db";
import { caloriesFromSteps } from "@/lib/formulas";

const COL = "daily_logs";
const PROFILES = "profiles";

export type MealEntry = {
  id: string;
  raw: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  summary?: string;
};

export type WorkoutEntry = {
  activity: string;
  minutes: number;
  caloriesBurned: number;
};

function computeDayPoints(params: {
  meals: MealEntry[];
  steps: number;
  workouts: WorkoutEntry[];
}): number {
  let p = 0;
  if (params.meals.length) p += 12 * params.meals.length;
  if (params.steps >= 4000) p += 8;
  if (params.steps >= 8000) p += 10;
  if (params.steps >= 12000) p += 12;
  p += 6 * params.workouts.length;
  return p;
}

export async function GET(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const days = Math.min(90, Math.max(1, Number(searchParams.get("days")) || 14));

  if (!isDbConfigured()) {
    return NextResponse.json({ logs: [], offline: true });
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json({ logs: [], offline: true });
  }

  const start = new Date();
  start.setDate(start.getDate() - days);
  const startStr = start.toISOString().slice(0, 10);

  const logs = await db
    .collection(COL)
    .find({ userId, date: { $gte: startStr } })
    .sort({ date: 1 })
    .toArray();

  return NextResponse.json({
    logs: logs.map((l) => {
      const { _id, ...x } = l as { _id: unknown } & Record<string, unknown>;
      return x;
    }),
  });
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as {
    date?: string;
    meals?: MealEntry[];
    steps?: number;
    workouts?: WorkoutEntry[];
    weightKg?: number;
  };

  const date =
    body.date && /^\d{4}-\d{2}-\d{2}$/.test(body.date)
      ? body.date
      : new Date().toISOString().slice(0, 10);

  if (!isDbConfigured()) {
    return NextResponse.json({ ok: true, offline: true, date });
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json({ ok: true, offline: true, date });
  }

  const existing = await db.collection(COL).findOne<{
    meals: MealEntry[];
    steps: number;
    workouts: WorkoutEntry[];
    dayPoints: number;
  }>({ userId, date });

  const profile = await db.collection(PROFILES).findOne<{ weightKg: number }>({
    userId,
  });
  const weightKg = body.weightKg ?? profile?.weightKg ?? 70;

  const meals = body.meals ?? existing?.meals ?? [];
  const steps = body.steps ?? existing?.steps ?? 0;
  const workouts = body.workouts ?? existing?.workouts ?? [];
  const stepCaloriesBurned = caloriesFromSteps(weightKg, steps);

  const totalIntake = meals.reduce((s, m) => s + (m.calories || 0), 0);
  const totalWorkoutBurn = workouts.reduce(
    (s, w) => s + (w.caloriesBurned || 0),
    0
  );
  const dayPoints = computeDayPoints({ meals, steps, workouts });

  const oldPoints = existing?.dayPoints ?? 0;
  const delta = dayPoints - oldPoints;

  const now = new Date();
  await db.collection(COL).updateOne(
    { userId, date },
    {
      $set: {
        userId,
        date,
        meals,
        steps,
        stepCaloriesBurned,
        workouts,
        totalIntake,
        totalWorkoutBurn,
        dayPoints,
        updatedAt: now,
      },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true }
  );

  if (delta !== 0) {
    await db.collection(PROFILES).updateOne(
      { userId },
      { $inc: { totalPoints: delta } },
      { upsert: true }
    );
  }

  return NextResponse.json({
    ok: true,
    date,
    stepCaloriesBurned,
    totalIntake,
    dayPoints,
    totalWorkoutBurn,
  });
}
