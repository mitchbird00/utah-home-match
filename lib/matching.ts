import { areas, type Area } from "@/lib/areas";
import { neighborhoods, parentAreaForNeighborhood, type Neighborhood } from "@/lib/neighborhoods";
import type { QuestionnaireInput } from "@/lib/validation";

const keys = ["schools","family","nightlife","walkability","transit","outdoors","quiet","shopping","dining","safety"] as const;
export type AreaMatch = { area: Area; name: string; neighborhood?: Neighborhood; score: number; reasons: string[] };
type MatchInput = Pick<QuestionnaireInput, "counties" | "cities" | "lifestyle" | "maxCommuteMin" | "minPrice" | "maxPrice">;

export function recommendAreas(input: MatchInput): AreaMatch[] {
  const weights = Object.fromEntries(keys.map(k => [k, Math.max(0.2, input.lifestyle[k] / 10)])) as Record<typeof keys[number], number>;
  const totalWeight = keys.reduce((sum, k) => sum + weights[k], 0);
  const countyKeys = input.counties.map(c => c.toLowerCase().replace(/\s+county$/, "").trim());
  const knownCounties = countyKeys.filter(c => areas.some(a => a.county.toLowerCase() === c));
  const countyAllowed = (county: string) => knownCounties.length === 0 || knownCounties.includes(county.toLowerCase());
  const priceMid = input.minPrice != null && input.maxPrice != null ? (input.minPrice + input.maxPrice) / 2 : input.maxPrice ?? input.minPrice;

  const scoreCandidate = (parent: Area, name: string, neighborhood?: Neighborhood): AreaMatch => {
    const area: Area = neighborhood ? { ...parent, ...neighborhood.ratings, latitude: neighborhood.latitude, longitude: neighborhood.longitude } as Area : parent;
    const preferenceFit = keys.reduce((sum, k) => sum + (10 - Math.abs(input.lifestyle[k] - area[k])) * weights[k], 0) / totalWeight;
    const commuteFit = input.maxCommuteMin == null ? 6 : Math.max(0, Math.min(10, area.commuteScore + (input.maxCommuteMin - 30) / 10));
    const budgetFit = priceMid == null ? 6 : Math.max(2, 10 - Math.abs(Math.log(Math.max(area.medianHome, 1) / Math.max(priceMid, 1))) * 3.2);
    const preference = input.cities.indexOf(parent.city);
    const locationBoost = preference >= 0 ? Math.max(0, 1.4 - preference * 0.25) : 0;
    const score = Math.min(10, preferenceFit * .55 + commuteFit * .15 + budgetFit * .3 + locationBoost);
    const reasons: string[] = [];
    if (preference >= 0) reasons.push("Ranked #" + (preference + 1) + " in your preferred cities");
    if (area.outdoors >= 8 && input.lifestyle.outdoors >= 7) reasons.push("Outdoor recreation fit aligns with your priorities");
    if (area.family >= 8 && input.lifestyle.family >= 7) reasons.push("Family amenities align with your priorities");
    if (budgetFit >= 7) reasons.push(neighborhood ? "Parent-city price signal is near your budget" : "Directional area price signal is near your budget");
    if (input.maxCommuteMin != null && area.commuteScore >= 7) reasons.push("Commute characteristics fit your preference");
    if (reasons.length === 0) reasons.push("Lifestyle profile and area characteristics are a reasonable fit");
    return { area, name, neighborhood, score: Math.round(score * 10) / 10, reasons: reasons.slice(0, 3) };
  };

  const neighborhoodCities = new Set(neighborhoods.map(n => n.city));
  const neighborhoodMatches = neighborhoods
    .filter(n => countyAllowed(n.county))
    .flatMap(n => {
      const parent = parentAreaForNeighborhood(n, areas);
      return parent ? [scoreCandidate(parent, n.name, n)] : [];
    });
  const cityMatches = areas
    .filter(area => countyAllowed(area.county) && !neighborhoodCities.has(area.city))
    .map(area => scoreCandidate(area, area.city));
  const ranked = [...neighborhoodMatches, ...cityMatches].sort((a, b) => b.score - a.score);

  // When a buyer is comparing cities, keep the results spread across them.
  // A single selected city can show several of its neighborhoods together.
  const diversifyCities = input.cities.length !== 1;
  const perCity = new Map<string, number>();
  const selected: AreaMatch[] = [];
  for (const candidate of ranked) {
    const count = perCity.get(candidate.area.city) ?? 0;
    if (diversifyCities && count >= 2) continue;
    selected.push(candidate);
    perCity.set(candidate.area.city, count + 1);
    if (selected.length === 5) break;
  }
  return selected;
}
