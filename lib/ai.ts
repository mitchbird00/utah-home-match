import "server-only";
import OpenAI from "openai";
import type { AreaMatch } from "@/lib/matching";

export async function recommendationSummary(matches: AreaMatch[], priorities: string[]) {
  const names = matches.slice(0, 3).map(x => x.area.city);
  const fallback = `Based on your preferences, consider ${names.join(", ")}. These areas scored well against your lifestyle priorities${priorities.length ? `, especially ${priorities.join(", ")}` : ""}. Treat these as starting points and review commute routes, inventory, and local details with your realtor.`;
  if (!process.env.OPENAI_API_KEY || !matches.length) return fallback;
  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, timeout: 5000, maxRetries: 0 });
    const result = await client.chat.completions.create({ model: "gpt-4o-mini", temperature: 0.25, max_tokens: 110, messages: [
      { role: "system", content: "Write a short, cautious explanation of area matches for a home buyer. Use only supplied city names and fit signals. Do not state facts that are not in the data. No markdown, no financial advice, no guarantees." },
      { role: "user", content: JSON.stringify({ cities: matches.slice(0,3).map(x=>({ name:x.area.city, county:x.area.county, score:x.score, fitSignals:x.reasons })), priorities }) },
    ] });
    const text = result.choices[0]?.message.content?.trim().replace(/[<>]/g, "").slice(0, 650);
    return text || fallback;
  } catch { return fallback; }
}
