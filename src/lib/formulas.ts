/** Maintenance kcal — quick formula (user request): weightKg * 32 */
export function maintenanceCaloriesSimple(weightKg: number): number {
  return Math.round(weightKg * 32);
}

/**
 * Mifflin–St Jeor BMR; TDEE = BMR * activityFactor.
 * activityFactor: sedentary 1.2, light 1.375, moderate 1.55, active 1.725
 */
export function maintenanceCaloriesMifflin(params: {
  weightKg: number;
  heightCm: number;
  age: number;
  sex: "male" | "female";
  activityFactor?: number;
}): number {
  const { weightKg, heightCm, age, sex } = params;
  const factor = params.activityFactor ?? 1.375;
  const bmr =
    sex === "male"
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
  return Math.round(bmr * factor);
}

export function bmi(weightKg: number, heightCm: number): number {
  const m = heightCm / 100;
  if (m <= 0) return 0;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}

export function bmiCategory(b: number): string {
  if (b < 18.5) return "Underweight";
  if (b < 25) return "Normal";
  if (b < 30) return "Overweight";
  return "Obese";
}

/** ~7700 kcal per kg fat mass — daily target for fat loss */
export function dailyCaloriesForCut(params: {
  maintenance: number;
  kgToLose: number;
  days: number;
}): number {
  const { maintenance, kgToLose, days } = params;
  if (days <= 0 || kgToLose <= 0) return maintenance;
  const deficitPerDay = (kgToLose * 7700) / days;
  return Math.max(800, Math.round(maintenance - deficitPerDay));
}

/** Surplus spread over days for lean gain */
export function dailyCaloriesForBulk(params: {
  maintenance: number;
  kgToGain: number;
  days: number;
}): number {
  const { maintenance, kgToGain, days } = params;
  if (days <= 0 || kgToGain <= 0) return maintenance;
  const surplusPerDay = (kgToGain * 7700) / days;
  return Math.round(maintenance + surplusPerDay);
}

/**
 * Walking: MET ≈ 3.5 at moderate pace.
 * kcal = MET * weightKg * hours. Steps → hours via avg cadence.
 */
export function caloriesFromSteps(weightKg: number, steps: number): number {
  if (steps <= 0 || weightKg <= 0) return 0;
  const hours = steps / 6000;
  const met = 3.5;
  return Math.round(met * weightKg * hours);
}

/** MET table for common cardio (approximate) */
const MET_MAP: Record<string, number> = {
  walking: 3.5,
  running: 9.8,
  cycling: 7.5,
  swimming: 8,
  hiit: 10,
  rowing: 7,
  jump_rope: 11,
  elliptical: 5,
  default: 6,
};

export function caloriesFromExercise(
  weightKg: number,
  minutes: number,
  activityKey: string
): number {
  if (minutes <= 0 || weightKg <= 0) return 0;
  const met = MET_MAP[activityKey] ?? MET_MAP.default;
  return Math.round(met * weightKg * (minutes / 60));
}

export function suggestMaintenance(weightKg: number, heightCm: number): {
  simple: number;
  mifflinDefault: number;
} {
  return {
    simple: maintenanceCaloriesSimple(weightKg),
    mifflinDefault: maintenanceCaloriesMifflin({
      weightKg,
      heightCm,
      age: 28,
      sex: "male",
      activityFactor: 1.375,
    }),
  };
}
