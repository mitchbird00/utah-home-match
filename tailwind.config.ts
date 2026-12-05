import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { ink: "#17252b", muted: "#68777c", brand: "#137c69", canvas: "#f5f7f4" }, boxShadow: { soft: "0 16px 48px rgba(25,48,44,.08)" } } },
  plugins: [],
} satisfies Config;
