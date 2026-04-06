import { GoogleGenerativeAI } from "@google/generative-ai";

function getKey(): string | null {
  return (
    process.env.GOOGLE_GEMINI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    null
  );
}

export function isGeminiConfigured(): boolean {
  return Boolean(getKey());
}

function cleanJson(text: string): string {
  return text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();
}
export async function generateJsonFromPrompt<T>(
  prompt: string,
  fallback: T
): Promise<T> {
  const key = getKey();
  if (!key) return fallback;

  try {
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
      generationConfig: { responseMimeType: "application/json" },
    });
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return JSON.parse(cleanJson(text)) as T;
  } catch(err) {
    console.error("Gemini JSON Error:", err);
    return fallback;
  }
}

export async function generateText(prompt: string): Promise<string> {
  const key = getKey();
  if (!key) return "";
  try {
    const genAI = new GoogleGenerativeAI(key);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch {
    return "";
  }
}
