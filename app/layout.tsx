import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "mapbox-gl/dist/mapbox-gl.css";
import "./globals.css";

export const metadata: Metadata = { title: "Utah Home Match | A clearer path home", description: "Understand what you want, what fits your budget, and where to begin your Utah home search." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <ClerkProvider><html lang="en"><body>{children}</body></html></ClerkProvider>;
}
