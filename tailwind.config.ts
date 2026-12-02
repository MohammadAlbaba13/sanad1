import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Cairo", "system-ui", "sans-serif"] },
      colors: {
        forest: { 50: "#eef5f1", 100: "#d5e8dd", 200: "#acd1bc", 300: "#7bb395", 400: "#4d916f", 500: "#2f7555", 600: "#1f5f45", 700: "#184c38", 800: "#133b2c", 900: "#0e2c21", 950: "#081a13" },
        olive: { 50: "#f6f7ec", 100: "#e9edd0", 200: "#d4dba4", 300: "#b8c46f", 400: "#9cab48", 500: "#7f8d33", 600: "#636f27", 700: "#4c5521" },
        sand: { 50: "#fbf9f5", 100: "#f5f1e8", 200: "#ebe3d2", 300: "#ddd0b5", 400: "#c9b68f" },
        ink: { 400: "#7d857f", 500: "#5c645e", 600: "#434a45", 700: "#2f3531", 800: "#1f2421", 900: "#141815" },
      },
      boxShadow: {
        card: "0 1px 2px rgba(20,24,21,.04), 0 4px 16px -4px rgba(20,24,21,.08)",
        lift: "0 2px 4px rgba(20,24,21,.05), 0 16px 40px -12px rgba(20,24,21,.18)",
      },
      keyframes: {
        dash: { to: { strokeDashoffset: "-40" } },
        floaty: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
        fadeup: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: { dash: "dash 2.4s linear infinite", floaty: "floaty 6s ease-in-out infinite", fadeup: "fadeup .45s ease-out both" },
    },
  },
  plugins: [],
} satisfies Config;
