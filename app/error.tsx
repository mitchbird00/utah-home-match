"use client";
import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("Utah Home Match page error", error.digest); }, [error.digest]);
  return <main className="grid min-h-screen place-items-center bg-[#f5f7f4] px-5"><section className="panel max-w-md p-8 text-center"><div className="eyebrow">Page unavailable</div><h1 className="mt-3 text-2xl font-bold">We couldn’t load this page.</h1><p className="mt-2 text-sm leading-6 text-slate-500">Your information is still protected. Try again, or return to the previous page.</p><Button className="mt-5" onClick={reset}><RotateCcw size={16}/> Try again</Button></section></main>;
}
