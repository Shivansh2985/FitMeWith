import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getDb, isDbConfigured } from "@/lib/db";
import type { AppThemeId } from "@/components/providers/app-theme";

const COL = "profiles";

export type ProfilePayload = {
  heightCm?: number;
  weightKg?: number;
  age?: number;
  sex?: "male" | "female";
  dietType?: "veg" | "nonveg";
  appTheme?: AppThemeId;
  activityFactor?: number;
  calorieGoal?: number;
};

function defaults() {
  return {
    heightCm: 170,
    weightKg: 70,
    age: 25,
    sex: "male" as const,
    dietType: "veg" as const,
    appTheme: "nebula" as AppThemeId,
    activityFactor: 1.375,
    totalPoints: 0,
    calorieGoal: undefined as number | undefined,
  };
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDbConfigured()) {
    return NextResponse.json({ ...defaults(), userId, offline: true });
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json({ ...defaults(), userId, offline: true });
  }

  const doc = await db.collection(COL).findOne<{ userId: string } & Record<string, unknown>>({
    userId,
  });

  if (!doc) {
    return NextResponse.json({ ...defaults(), userId });
  }

  const docRecord = doc as Record<string, unknown>;
  const { _id: _mongoId, ...rest } = docRecord;
  void _mongoId;
  return NextResponse.json({ ...defaults(), ...rest, userId });
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as ProfilePayload;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: true, offline: true });
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json({ ok: true, offline: true });
  }

  const now = new Date();
  const d = defaults();
  const setDoc: Record<string, unknown> = {
    userId,
    updatedAt: now,
  };
  if (body.heightCm != null) setDoc.heightCm = body.heightCm;
  if (body.weightKg != null) setDoc.weightKg = body.weightKg;
  if (body.age != null) setDoc.age = body.age;
  if (body.sex != null) setDoc.sex = body.sex;
  if (body.dietType != null) setDoc.dietType = body.dietType;
  if (body.appTheme != null) setDoc.appTheme = body.appTheme;
  if (body.activityFactor != null) setDoc.activityFactor = body.activityFactor;
  if (body.calorieGoal != null) setDoc.calorieGoal = body.calorieGoal;

  await db.collection(COL).updateOne(
    { userId },
    {
      $set: setDoc,
      $setOnInsert: {
        ...d,
        userId,
        createdAt: now,
      },
    },
    { upsert: true }
  );

  return NextResponse.json({ ok: true });
}

export async function PATCH(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as ProfilePayload;
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: true, offline: true });
  }

  const db = await getDb();
  if (!db) {
    return NextResponse.json({ ok: true, offline: true });
  }

  const setDoc: Record<string, unknown> = {
    userId,
    updatedAt: new Date(),
  };
  if (body.heightCm != null) setDoc.heightCm = body.heightCm;
  if (body.weightKg != null) setDoc.weightKg = body.weightKg;
  if (body.age != null) setDoc.age = body.age;
  if (body.sex != null) setDoc.sex = body.sex;
  if (body.dietType != null) setDoc.dietType = body.dietType;
  if (body.appTheme != null) setDoc.appTheme = body.appTheme;
  if (body.activityFactor != null) setDoc.activityFactor = body.activityFactor;
  if (body.calorieGoal != null) setDoc.calorieGoal = body.calorieGoal;

  await db.collection(COL).updateOne({ userId }, { $set: setDoc }, { upsert: true });

  return NextResponse.json({ ok: true });
}
