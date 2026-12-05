import Link from "next/link";
import { ArrowLeft, Building2, Palette } from "lucide-react";
import { requireRealtor } from "@/lib/auth";
import { updateRealtorSettings } from "@/app/actions";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireRealtor();
  const { saved } = await searchParams;
  const realtor = user.realtor!;
  return <main className="mx-auto max-w-3xl px-5 py-10"><Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500"><ArrowLeft size={16}/> Back to workspace</Link><div className="mt-8"><div className="eyebrow">Workspace settings</div><h1 className="mt-2 text-3xl font-bold">Realtor profile and branding</h1><p className="mt-2 text-slate-500">These details appear in client reports and workspace summaries.</p></div><form action={updateRealtorSettings} className="panel mt-7 space-y-5 p-6 sm:p-8"><div className="flex items-center gap-3"><Building2 size={20} className="text-[#137c69]"/><h2 className="font-bold">Professional information</h2></div><div><label className="label" htmlFor="brokerage">Brokerage</label><input className="field" id="brokerage" name="brokerage" defaultValue={realtor.brokerage ?? ""} maxLength={120} placeholder="Brokerage name"/></div><div><label className="label" htmlFor="phone">Phone number</label><input className="field" id="phone" name="phone" type="tel" defaultValue={realtor.phone ?? ""} maxLength={32} placeholder="(801) 555-0100"/></div><div className="flex items-center gap-3"><Palette size={20} className="text-[#137c69]"/><h2 className="font-bold">Report color</h2></div><div className="flex items-center gap-4"><input id="brandColor" name="brandColor" type="color" defaultValue={realtor.brandColor} className="h-12 w-16 cursor-pointer rounded-lg border border-[#dce4df] bg-white p-1"/><label htmlFor="brandColor" className="text-sm text-slate-600">Brand color for PDF headings and accents</label></div>{saved === "1" && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Profile settings saved.</p>}<button className="btn">Save profile</button></form></main>;
}
