import PDFDocument from "pdfkit";
import { requireRealtor } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { money, shortDate } from "@/lib/utils";
import { consumerSearchLinks, listingProvider, type Listing } from "@/lib/providers/listings";
import { commuteCost } from "@/lib/commute";

export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireRealtor();
  const { id } = await params;
  const client = await prisma.client.findFirst({ where: { id, realtorId: user.realtor!.id }, include: { realtor: true, response: { include: { lifestyle: true, locations: { orderBy: { rank: "asc" } }, recommendations: { orderBy: { score: "desc" } } } } });
  if (!client || !client.response) return new Response("Report not found", { status: 404 });
  const report = await prisma.report.create({ data: { clientId: client.id, status: "PENDING" } });
  const response = client.response;
  let listings: Listing[] = [];
  try { listings = await listingProvider().search({ cities: response.recommendations.map(r=>r.title), zips: response.locations.filter(x=>x.kind === "zip").map(x=>x.value), minPrice: response.minPrice ?? undefined, maxPrice: response.maxPrice ?? undefined, beds: response.minBeds ?? undefined, propertyTypes: response.propertyTypes }); }
  catch { listings = []; }
  const doc = new PDFDocument({ size: "LETTER", margins: { top: 56, bottom: 56, left: 56, right: 56 }, info: { Title: `Utah Home Match — ${client.name ?? "Client"}`, Author: user.name ?? "Utah Home Match" } });
  const chunks: Buffer[] = [];
  doc.on("data", chunk => chunks.push(Buffer.from(chunk)));
  const finished = new Promise<Buffer>((resolve, reject) => { doc.on("end", () => resolve(Buffer.concat(chunks))); doc.on("error", reject); });
  const brand = client.realtor.brandColor || "#137c69";
  doc.fillColor(brand).fontSize(11).font("Helvetica-Bold").text("UTAH HOME MATCH", { characterSpacing: 1.5 });
  doc.moveDown(.5).fillColor("#17252b").fontSize(25).font("Helvetica-Bold").text("Home search profile");
  doc.moveDown(.3).fontSize(11).font("Helvetica").fillColor("#68777c").text(`Prepared for ${client.name ?? "Client"} · ${shortDate(new Date())}`);
  doc.moveDown(1.5);
  const heading = (s: string) => { doc.moveDown(.8).fillColor(brand).fontSize(12).font("Helvetica-Bold").text(s.toUpperCase()); doc.moveDown(.35); };
  const line = (s: string) => doc.fillColor("#17252b").fontSize(10).font("Helvetica").text(s, { lineGap: 4 });
  heading("Budget and property needs");
  line(`Price range: ${money(response.minPrice)} to ${money(response.maxPrice)}  |  Monthly target: ${money(response.monthlyTarget)}  |  Down payment: ${money(response.downPayment)}`);
  line(`Annual household income: ${money(response.annualIncome)}`);
  line(`Property types: ${response.propertyTypes.join(", ") || "Not specified"}`);
  line(`Bedrooms: ${response.minBeds ?? "Any"}–${response.maxBeds ?? "Any"}  |  Bathrooms: ${response.minBaths ?? "Any"}–${response.maxBaths ?? "Any"}  |  Square feet: ${response.minSqft ?? "Any"}–${response.maxSqft ?? "Any"}`);
  heading("Location preferences");
  for (const kind of ["city", "county", "zip"]) line(`${kind[0]!.toUpperCase()}${kind.slice(1)}: ${response.locations.filter(x=>x.kind===kind).map(x=>x.value).join(", ") || "No preference"}`);
  heading("Lifestyle priorities");
  if (response.lifestyle) line([["Schools",response.lifestyle.schools],["Family friendliness",response.lifestyle.family],["Nightlife",response.lifestyle.nightlife],["Walkability",response.lifestyle.walkability],["Transit",response.lifestyle.transit],["Outdoors",response.lifestyle.outdoors],["Quiet",response.lifestyle.quiet],["Shopping",response.lifestyle.shopping],["Dining",response.lifestyle.dining],["Safety",response.lifestyle.safety]].map(([k,v])=>`${k}: ${v}/10`).join("  ·  "));
  heading("Commute analysis");
  line(`Work location: ${response.workLocation || response.workZip || "Not specified"}  |  Commute target: ${response.maxCommuteMin ? `${response.maxCommuteMin} minutes` : "Not specified"}`);
  line(`Work schedule: ${response.workDays} work days / week, ${response.remoteDays ?? 0} remote days / week  |  Vehicle: ${response.mpg ?? "—"} MPG  |  Fuel: ${money(response.fuelCost)} / gallon`);
  if (response.maxCommuteMi != null) {
    const estimate = commuteCost({ price: 0, oneWayMiles: response.maxCommuteMi }, response.mpg ?? 25, response.fuelCost ?? 3.5, response.workDays, response.remoteDays ?? 0);
    line(`At the maximum commute distance (${response.maxCommuteMi} miles one way), estimated fuel cost is ${money(estimate.monthly)} / month, ${money(estimate.annual)} / year, and ${money(estimate.fiveYear)} over five years.`);
  }
  heading("Recommended Utah cities");
  response.recommendations.forEach((r,i)=>{ line(`${i+1}. ${r.title} — fit ${r.score}/10. ${r.explanation}`); doc.moveDown(.2); });
  heading("Property recommendations");
  if (listings.length) {
    listings.slice(0, 10).forEach((x,i)=>{ line(`${i+1}. ${x.address}, ${x.city} — ${money(x.price)} · ${x.bedrooms} bed · ${x.bathrooms} bath · ${x.squareFeet.toLocaleString()} sq ft · ${x.propertyType} · ${x.source}`); doc.fontSize(9).fillColor(brand).text("Open listing", { link: x.url, underline: true }); doc.moveDown(.25); });
  } else {
    line("Live listing feed not connected. Search current inventory for matched cities:");
    response.recommendations.slice(0, 5).forEach(r=>consumerSearchLinks(r.title,response.minPrice ?? undefined,response.maxPrice ?? undefined).forEach(link=>doc.fontSize(9).fillColor(brand).text(`${r.title} · ${link.name}`, { link: link.url, underline: true })));
  }
  doc.moveDown(.6).fontSize(8).fillColor("#7b898c").text("Area scores are directional product heuristics, not official ratings. Financial and commute figures are estimates. Confirm all details with your realtor, lender, and local sources.", { lineGap: 3 });
  doc.moveDown(1).fontSize(9).fillColor(brand).font("Helvetica-Bold").text(`${user.name ?? "Your Realtor"}${client.realtor.brokerage ? ` · ${client.realtor.brokerage}` : ""}`);
  if (client.realtor.phone) doc.fontSize(9).fillColor("#68777c").font("Helvetica").text(client.realtor.phone);
  doc.end();
  let pdf: Buffer;
  try { pdf = await finished; await prisma.report.update({ where: { id: report.id }, data: { status: "READY" } }); }
  catch { await prisma.report.update({ where: { id: report.id }, data: { status: "FAILED", error: "PDF generation failed." } }); throw new Error("PDF generation failed."); }
  return new Response(new Uint8Array(pdf), { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="home-profile-${client.id}.pdf"`, "cache-control": "private, no-store" } });
}
