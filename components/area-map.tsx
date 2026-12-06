"use client";
import { useEffect, useRef } from "react";
import type { AreaMatch } from "@/lib/matching";

export function AreaMap({ matches }: { matches: AreaMatch[] }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
    if (!host.current || !token || matches.length === 0) return;
    let map: import("mapbox-gl").Map | undefined;
    let cancelled = false;
    void import("mapbox-gl").then(({ default: mapboxgl }) => {
      if (cancelled || !host.current) return;
      mapboxgl.accessToken = token;
      map = new mapboxgl.Map({ container: host.current, style: "mapbox://styles/mapbox/light-v11", center: [-111.8, 40.45], zoom: 7.2, attributionControl: true });
      map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
      matches.forEach((match, index) => {
        const marker = document.createElement("div"); marker.className = "area-marker";
        marker.textContent = String(index + 1); marker.setAttribute("aria-label", `${index + 1}. ${match.name}, ${match.area.city}`);
        marker.style.cssText = "width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#137c69;color:#fff;border:2px solid #fff;font:700 12px sans-serif;box-shadow:0 2px 8px #0003";
        new mapboxgl.Marker(marker).setLngLat([match.area.longitude, match.area.latitude]).setPopup(new mapboxgl.Popup({ offset: 18 }).setText(`${index + 1}. ${match.name}, ${match.area.city} · ${match.score}/10 fit`)).addTo(map!);
      });
    });
    return () => { cancelled = true; map?.remove(); };
  }, [matches]);
  if (!process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN) return <div className="grid min-h-64 place-items-center rounded-xl bg-[#eef3ef] p-6 text-center"><div><div className="text-sm font-semibold text-slate-700">Map view requires a Mapbox token</div><p className="mt-2 max-w-sm text-xs leading-5 text-slate-500">Add NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN to your environment to explore these recommended locations on a map.</p></div></div>;
  return <div ref={host} className="h-72 overflow-hidden rounded-xl" aria-label="Map of recommended Utah cities"/>;
}
