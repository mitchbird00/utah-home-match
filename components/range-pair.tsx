"use client";
import { useState } from "react";

type RangePairProps = { title: string; minName: string; maxName: string; minLabel: string; maxLabel: string; low: number; high: number; step: number };
export function RangePair({ title, minName, maxName, minLabel, maxLabel, low, high, step }: RangePairProps) {
  const [enabled, setEnabled] = useState(false);
  const [minimum, setMinimum] = useState(low);
  const [maximum, setMaximum] = useState(high);
  return <div className="rounded-xl border border-[#e8ece8] p-4"><div className="flex items-center justify-between gap-3"><div><div className="text-sm font-semibold">{title}</div><div className="mt-1 text-xs text-slate-500">{enabled ? `${minimum.toLocaleString()} – ${maximum.toLocaleString()}` : "Any range"}</div></div><label className="flex items-center gap-2 text-xs font-medium text-slate-600"><input type="checkbox" checked={enabled} onChange={e=>setEnabled(e.target.checked)} className="accent-[#137c69]"/>Set range</label></div>
    <input type="hidden" name={minName} value={enabled ? minimum : ""}/><input type="hidden" name={maxName} value={enabled ? maximum : ""}/>
    {enabled && <div className="mt-4 space-y-3"><div><label className="mb-1 flex justify-between text-xs text-slate-500" htmlFor={`${minName}-slider`}><span>{minLabel}</span><span>{minimum.toLocaleString()}</span></label><input id={`${minName}-slider`} aria-label={minLabel} type="range" min={low} max={maximum} step={step} value={minimum} onChange={e=>setMinimum(Number(e.target.value))} className="w-full accent-[#137c69]"/></div><div><label className="mb-1 flex justify-between text-xs text-slate-500" htmlFor={`${maxName}-slider`}><span>{maxLabel}</span><span>{maximum.toLocaleString()}</span></label><input id={`${maxName}-slider`} aria-label={maxLabel} type="range" min={minimum} max={high} step={step} value={maximum} onChange={e=>setMaximum(Number(e.target.value))} className="w-full accent-[#137c69]"/></div></div>}
  </div>;
}
