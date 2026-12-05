import { z } from "zod";

const optionalInt = z.union([z.literal(""), z.coerce.number().int().nonnegative()]).optional().transform(v => v === "" ? undefined : v);
const optionalFloat = z.union([z.literal(""), z.coerce.number().nonnegative()]).optional().transform(v => v === "" ? undefined : v);
export const inviteSchema = z.object({ name: z.string().trim().max(120).optional(), email: z.string().trim().email().max(254).optional() });
export const questionnaireSchema = z.object({
  name: z.string().trim().min(1).max(120), email: z.string().trim().email().max(254),
  minPrice: optionalInt, maxPrice: optionalInt, monthlyTarget: optionalInt, downPayment: optionalInt, annualIncome: optionalInt,
  workLocation: z.string().trim().max(180).optional(), workZip: z.string().trim().regex(/^$|^\d{5}(-\d{4})?$/).optional(),
  maxCommuteMin: optionalInt, maxCommuteMi: optionalFloat, remoteDays: z.coerce.number().int().min(0).max(7), workDays: z.coerce.number().int().min(0).max(7),
  mpg: optionalFloat, fuelCost: z.coerce.number().min(0).max(20),
  propertyTypes: z.array(z.enum(["single family", "condo", "townhome", "apartment", "multifamily", "new construction"])).max(6),
  minSqft: optionalInt, maxSqft: optionalInt, minBeds: optionalFloat, maxBeds: optionalFloat, minBaths: optionalFloat, maxBaths: optionalFloat, minLotSqft: optionalInt, maxLotSqft: optionalInt,
  counties: z.array(z.string().trim().max(80)).max(10), cities: z.array(z.string().trim().max(80)).max(5), zips: z.array(z.string().trim().regex(/^\d{5}$/)).max(20),
  lifestyle: z.object({ schools: z.coerce.number().int().min(1).max(10), family: z.coerce.number().int().min(1).max(10), nightlife: z.coerce.number().int().min(1).max(10), walkability: z.coerce.number().int().min(1).max(10), transit: z.coerce.number().int().min(1).max(10), outdoors: z.coerce.number().int().min(1).max(10), quiet: z.coerce.number().int().min(1).max(10), shopping: z.coerce.number().int().min(1).max(10), dining: z.coerce.number().int().min(1).max(10), safety: z.coerce.number().int().min(1).max(10) })
}).refine(v => !v.minPrice || !v.maxPrice || v.minPrice <= v.maxPrice, { path: ["maxPrice"], message: "Maximum price must be at least the minimum price." })
  .refine(v => !v.minSqft || !v.maxSqft || v.minSqft <= v.maxSqft, { path: ["maxSqft"], message: "Maximum square footage must be at least the minimum." });
export type QuestionnaireInput = z.infer<typeof questionnaireSchema>;
