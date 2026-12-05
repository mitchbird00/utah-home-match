import { z } from "zod";
import { safeExternalUrl } from "@/lib/security";

export type SearchCriteria = { cities: string[]; zips?: string[]; minPrice?: number; maxPrice?: number; beds?: number; propertyTypes?: string[] };
export type Listing = { id: string; address: string; city: string; price: number; bedrooms: number; bathrooms: number; squareFeet: number; propertyType: string; source: "MLS" | "RESO" | "Realtor API" | "Bridge Interactive"; url: string };
export interface ListingProvider { search(criteria: SearchCriteria): Promise<Listing[]> }

// Authorized listing providers plug in here. No consumer-site scraping is performed.
class UnconfiguredProvider implements ListingProvider { async search(): Promise<Listing[]> { return []; } }
class AuthorizedRestProvider implements ListingProvider {
  constructor(private baseUrl: string, private apiKey: string) {}
  async search(criteria: SearchCriteria): Promise<Listing[]> {
    const response = await fetch(`${this.baseUrl.replace(/\/$/, "")}/listings/search`, { method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${this.apiKey}` }, body: JSON.stringify(criteria), cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error("Listing service is temporarily unavailable.");
    const payload: unknown = await response.json();
    const itemSchema = z.object({ id: z.string(), address: z.string(), city: z.string(), price: z.number().nonnegative(), bedrooms: z.number().nonnegative(), bathrooms: z.number().nonnegative(), squareFeet: z.number().int().nonnegative(), propertyType: z.string(), source: z.enum(["MLS", "RESO", "Realtor API", "Bridge Interactive"]), url: z.string().url() });
    if (!Array.isArray(payload)) return [];
    return payload.flatMap(item => { const parsed = itemSchema.safeParse(item); const url = parsed.success ? safeExternalUrl(parsed.data.url) : null; return parsed.success && url ? [{ ...parsed.data, url }] : []; });
  }
}
export function listingProvider(): ListingProvider {
  const kind = process.env.LISTING_PROVIDER?.toLowerCase();
  const configurations: Record<string, [string | undefined, string | undefined]> = {
    mls: [process.env.MLS_API_BASE_URL, process.env.MLS_API_KEY],
    reso: [process.env.RESO_API_BASE_URL, process.env.RESO_API_KEY],
    realtor: [process.env.REALTOR_API_BASE_URL, process.env.REALTOR_API_KEY],
    bridge: [process.env.BRIDGE_API_BASE_URL, process.env.BRIDGE_API_KEY],
  };
  const configuration = kind ? configurations[kind] : undefined;
  if (configuration?.[0] && configuration[1]) return new AuthorizedRestProvider(configuration[0], configuration[1]);
  return new UnconfiguredProvider();
}
export function consumerSearchLinks(city: string, minPrice?: number, maxPrice?: number) {
  const query = encodeURIComponent(`${city}, Utah${minPrice ? ` homes over ${minPrice}` : ""}${maxPrice ? ` under ${maxPrice}` : ""}`);
  return [
    { name: "Realtor.com", url: `https://www.realtor.com/realestateandhomes-search/${encodeURIComponent(city)}_UT` },
    { name: "Zillow", url: `https://www.zillow.com/homes/${query}_rb/` },
    { name: "Redfin", url: `https://www.redfin.com/city/search#query=${query}` },
  ];
}
