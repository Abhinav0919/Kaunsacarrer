import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0a0a0a",
        muted: "#4a5677",
        sky: { DEFAULT: "#e8f0ff", tint: "#f2f6ff" },
        sun: "#2563eb",
        brand: "#2563eb",
        brandlight: "#60a5fa",
        coral: "#2563eb",
        cobalt: "#2563eb",
        leaf: "#178a57",
        line: "#e3e8f3",
        soft: "#f4f6fb",
        mint: "#d4f5e3",
        peach: "#f2f6ff",
        lav: "#ebe7ff",
        teal: "#f2f6ff",
        butter: "#f2f6ff",
        slate: "#3f4b6b",
        mist: "#b8c2e0",
        haze: "#d3dcff",
        hall: { edge: "#9dbcf9", mid: "#6d9af3", lo: "#4f84f0" },
        skydeep: "#c9dcff",
        track: "#eef0f7",
        branddark: "#1d4ed8",
        night: "#14286b",
        cloud: "#f6f9ff",
        lamp: "#ffd23f",
        safe: { DEFAULT: "#1fae6a", ink: "#0d5c36", text: "#16864f" },
        likely: { DEFAULT: "#3b82f6", text: "#2563c9" },
        reach: { DEFAULT: "#ff9f43", text: "#b85d00" },
        error: "#b42318",
        errorlight: "#ffd9d0",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: { xl2: "1.25rem", xl3: "1.75rem" },
      boxShadow: {
        card: "0 20px 50px rgba(15,26,61,.12)",
        lift: "0 14px 28px rgba(15,26,61,.12)",
      },
    },
  },
  plugins: [],
};

export default config;
