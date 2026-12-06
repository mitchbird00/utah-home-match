"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRealtor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createInviteToken, hashToken } from "@/lib/security";
import { inviteSchema, questionnaireSchema } from "@/lib/validation";
import { recommendAreas } from "@/lib/matching";
import { Resend } from "resend";
import { headers } from "next/headers";
import { enforceRateLimit } from "@/lib/rate-limit";
import { z } from "zod";

export async function createInvite(formData: FormData) {
  const realtor = await requireRealtor();
  await enforceRateLimit(`invite:${realtor.id}`, 20, 3600);
  const parsed = inviteSchema.safeParse({ name: formData.get("name") || undefined, email: formData.get("email") || undefined });
  if (!parsed.success) throw new Error("Enter a valid client name and email address.");
  const token = createInviteToken();
  const client = await prisma.client.create({ data: { realtorId: realtor.realtor!.id, name: parsed.data.name, email: parsed.data.email, tokenHash: hashToken(token), tokenExpiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } });
  const link = `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/q/${token}`;
  let delivery = "manual";
  if (parsed.data.email && process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
    try { const result = await new Resend(process.env.RESEND_API_KEY).emails.send({ from: process.env.EMAIL_FROM, to: parsed.data.email, subject: "Start your Utah home search profile", html: `<p>Hi ${escapeHtml(parsed.data.name ?? "there")},</p><p>Your realtor invited you to share what matters in your next home.</p><p><a href="${link}">Complete your home profile</a></p>` }); delivery = result.error ? "failed" : "sent"; }
    catch { delivery = "failed"; }
  }
  revalidatePath("/dashboard");
  redirect(`/clients/new?invite=${encodeURIComponent(link)}&delivery=${delivery}`);
}

export async function submitQuestionnaire(token: string, formData: FormData) {
  const clientIp = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  await enforceRateLimit(`questionnaire:${clientIp}`, 8, 3600);
  const client = await prisma.client.findUnique({ where: { tokenHash: hashToken(token) }, select: { id: true, status: true, tokenExpiresAt: true } });
  if (!client || client.tokenExpiresAt <= new Date()) throw new Error("This invitation link is invalid or has expired.");
  const list = (name: string) => [...new Set(String(formData.get(name) ?? "").split(",").map(x => x.trim()).filter(Boolean))];
  const number = (name: string) => String(formData.get(name) ?? "").trim();
  const lifestyle = Object.fromEntries(["schools","family","nightlife","walkability","transit","outdoors","quiet","shopping","dining","safety"].map(k => [k, number(k) || "5"]));
  const raw = { name: number("name"), email: number("email"), minPrice: number("minPrice"), maxPrice: number("maxPrice"), monthlyTarget: number("monthlyTarget"), downPayment: number("downPayment"), annualIncome: number("annualIncome"), workLocation: number("workLocation"), workZip: number("workZip"), maxCommuteMin: number("maxCommuteMin"), maxCommuteMi: number("maxCommuteMi"), remoteDays: number("remoteDays") || "0", workDays: number("workDays") || "5", mpg: number("mpg") || "25", fuelCost: number("fuelCost") || "3.50", propertyTypes: [...new Set(formData.getAll("propertyTypes").map(String))], minSqft: number("minSqft"), maxSqft: number("maxSqft"), minBeds: number("minBeds"), maxBeds: number("maxBeds"), minBaths: number("minBaths"), maxBaths: number("maxBaths"), minLotSqft: number("minLotSqft"), maxLotSqft: number("maxLotSqft"), counties: list("counties"), cities: list("cities"), zips: list("zips"), lifestyle };
  const parsed = questionnaireSchema.safeParse(raw);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Please review the information and try again.");
  const d = parsed.data;
  const recommendationInput = { counties: d.counties, cities: d.cities, lifestyle: d.lifestyle, maxCommuteMin: d.maxCommuteMin, minPrice: d.minPrice, maxPrice: d.maxPrice };
  const recommendations = recommendAreas(recommendationInput);
  await prisma.$transaction(async tx => {
    const response = await tx.questionnaireResponse.upsert({ where: { clientId: client.id }, create: { clientId: client.id }, update: {} });
    await tx.questionnaireResponse.update({ where: { id: response.id }, data: {
      minPrice: d.minPrice, maxPrice: d.maxPrice, monthlyTarget: d.monthlyTarget, downPayment: d.downPayment, annualIncome: d.annualIncome,
      workLocation: d.workLocation, workZip: d.workZip, maxCommuteMin: d.maxCommuteMin, maxCommuteMi: d.maxCommuteMi, remoteDays: d.remoteDays, workDays: d.workDays, mpg: d.mpg, fuelCost: d.fuelCost,
      propertyTypes: d.propertyTypes, minSqft: d.minSqft, maxSqft: d.maxSqft, minBeds: d.minBeds, maxBeds: d.maxBeds, minBaths: d.minBaths, maxBaths: d.maxBaths, minLotSqft: d.minLotSqft, maxLotSqft: d.maxLotSqft,
      locations: { deleteMany: {}, create: [...d.counties.map((value, i) => ({ kind: "county", value, rank: i + 1 })), ...d.cities.map((value, i) => ({ kind: "city", value, rank: i + 1 })), ...d.zips.map((value, i) => ({ kind: "zip", value, rank: i + 1 }))] },
      lifestyle: { upsert: { create: d.lifestyle, update: d.lifestyle } },
      recommendations: { deleteMany: {}, create: recommendations.map(r => ({ kind: r.neighborhood ? "neighborhood" : "area", title: r.name, explanation: r.reasons.join(". ") + ".", score: r.score, metadata: { city: r.area.city, county: r.area.county, sourceUrl: r.neighborhood?.sourceUrl ?? null } })) },
    } });
    await tx.client.update({ where: { id: client.id }, data: { name: d.name, email: d.email, status: "COMPLETE", completedAt: new Date() } });
  });
  redirect(`/q/${token}/results`);
}

export async function updateRealtorSettings(formData: FormData) {
  const user = await requireRealtor();
  const parsed = z.object({ brokerage: z.string().trim().max(120), phone: z.string().trim().max(32).regex(/^[+()\d .-]*$/), brandColor: z.string().regex(/^#[0-9a-fA-F]{6}$/) }).safeParse({ brokerage: formData.get("brokerage") ?? "", phone: formData.get("phone") ?? "", brandColor: formData.get("brandColor") ?? "#137c69" });
  if (!parsed.success) throw new Error("Check the brokerage, phone number, and brand color.");
  await prisma.realtor.update({ where: { id: user.realtor!.id }, data: parsed.data });
  revalidatePath("/dashboard");
  revalidatePath("/settings");
  redirect("/settings?saved=1");
}

function escapeHtml(value: string) { return value.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!)); }
