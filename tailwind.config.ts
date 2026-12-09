import type { Config } from "tailwindcss";

// ExitFlow design tokens (from the Claude Design canvas redesign)
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        navy: {
          DEFAULT: "#12306B",
          deep: "#0B1A3A",
          hover: "#0B1F47",
          line: "#233A6B",
          muted: "#4A65A0",
        },
        mint: { DEFAULT: "#34D399", ink: "#0B1A3A" },
        ink: {
          DEFAULT: "#0F1B3D",
          body: "#2A3550",
          soft: "#3B4763",
          muted: "#5A6478",
        },
        line: { DEFAULT: "#E3E6EC", soft: "#EEF1F5", input: "#B9C2D3" },
        canvas: "#F4F6FA",
        cleared: { DEFAULT: "#0E9F6E", ink: "#0B6B4A", stamp: "#0B7A55", bg: "#E7F6EF", line: "#BFE6D3" },
        hold: { DEFAULT: "#C2650A", ink: "#9A4A06", bg: "#FDF0E3", line: "#F2C9A0" },
        waiting: { ink: "#2B4A8B", bg: "#EEF2FA", dot: "#9AA6BD" },
        danger: { DEFAULT: "#A12626", bg: "#FCE9E9", line: "#F3C2C2" },
        focus: "#2E5BD8",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-sora)", "Sora", "system-ui", "sans-serif"],
      },
      letterSpacing: { display: "-0.025em", tightest: "-0.035em" },
      boxShadow: {
        card: "0 12px 32px -18px rgba(15,27,61,0.25)",
        lift: "0 24px 48px -24px rgba(5,14,36,0.55)",
      },
      keyframes: {
        xf: {
          "0%": { opacity: "0", transform: "scale(1.07)" },
          "5%": { opacity: "1" },
          "33%": { opacity: "1" },
          "38%": { opacity: "0", transform: "scale(1)" },
          "100%": { opacity: "0", transform: "scale(1)" },
        },
        dp: {
          "0%": { transform: "scaleX(0)" },
          "33.3%": { transform: "scaleX(1)" },
          "33.4%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(0)" },
        },
      },
      animation: {
        xf: "xf 21s infinite",
        dp: "dp 21s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
