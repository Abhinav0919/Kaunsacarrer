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
