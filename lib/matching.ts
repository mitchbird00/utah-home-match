import { areas, type Area } from "@/lib/areas";
import type { QuestionnaireInput } from "@/lib/validation";

const keys = ["schools","family","nightlife","walkability","transit","outdoors","quiet","shopping","dining","safety"] as const;
export type AreaMatch = { area: Area; score: number; reasons: string[] };
export function recommendAreas(input: Pick<QuestionnaireInput, "counties" | "cities" | "lifestyle" | "maxCommuteMin" | "minPrice" | "maxPrice">): AreaMatch[] {
  const weights = Object.fromEntries(keys.map(k => [k, Math.max(0.2, input.lifestyle[k] / 10)])) as Record<typeof keys[number], number>;
  const totalWeight = keys.reduce((sum, k) => sum + weights[k], 0);
  const countyKeys = input.counties.map(c => c.toLowerCase().replace(/\s+county$/, "").trim());
  const knownCounties = countyKeys.filter(c => areas.some(a => a.county.toLowerCase() === c));
  return areas.filter(a => knownCounties.length === 0 || knownCounties.includes(a.county.toLowerCase()))
    .map(area => {
      const preferenceFit = keys.reduce((sum, k) => sum + (10 - Math.abs(input.lifestyle[k] - area[k])) * weights[k], 0) / totalWeight;
      const commuteFit = input.maxCommuteMin == null ? 6 : Math.max(0, Math.min(10, area.commuteScore + (input.maxCommuteMin - 30) / 10));
      const priceMid = input.minPrice != null && input.maxPrice != null ? (input.minPrice + input.maxPrice) / 2 : input.maxPrice ?? input.minPrice;
      const budgetFit = priceMid == null ? 6 : Math.max(2, 10 - Math.abs(Math.log(Math.max(area.medianHome, 1) / Math.max(priceMid, 1))) * 3.2);
      const preference = input.cities.indexOf(area.city);
      const locationBoost = preference >= 0 ? Math.max(0, 1.4 - preference * 0.25) : 0;
      const score = Math.min(10, preferenceFit * .55 + commuteFit * .15 + budgetFit * .3 + locationBoost);
      const reasons: string[] = [];
      if (preference >= 0) reasons.push(`Ranked #${preference + 1} in your preferred cities`);
      if (area.outdoors >= 8 && input.lifestyle.outdoors >= 7) reasons.push("Strong outdoor recreation fit");
      if (area.family >= 8 && input.lifestyle.family >= 7) reasons.push("Family amenities align with your priorities");
      if (budgetFit >= 7) reasons.push("Directional home price range aligns with your budget");
      if (input.maxCommuteMin != null && area.commuteScore >= 7) reasons.push("Area commute characteristics fit your preference");
      if (reasons.length === 0) reasons.push("Lifestyle profile and area characteristics are a reasonable fit");
      return { area, score: Math.round(score * 10) / 10, reasons: reasons.slice(0, 3) };
    }).sort((a, b) => b.score - a.score).slice(0, 5);
}
