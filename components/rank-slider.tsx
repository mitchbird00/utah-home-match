"use client";
import { useState } from "react";
export function RankSlider({ name, label }: { name: string; label: string }) {
  const [score, setScore] = useState(5);
  return <div><div className="mb-2 flex justify-between text-sm"><label className="font-medium" htmlFor={name}>{label}</label><output className="font-semibold text-[#137c69]" htmlFor={name}>{score}/10</output></div><input className="w-full accent-[#137c69]" id={name} name={name} type="range" min="1" max="10" value={score} onChange={e=>setScore(Number(e.target.value))} aria-label={`${label} priority`}/></div>;
}
