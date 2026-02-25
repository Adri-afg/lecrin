import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ecrin: {
          dark: "#0d0a0f",
          purple: {
            950: "#1a0f24",
            900: "#2d1b3d",
            800: "#3d2863",
            700: "#5c3d8a",
            600: "#7c52b8",
            500: "#9d6de8",
          },
          gold: {
            400: "#d4af37",
            500: "#c9a227",
            600: "#b8860b",
          },
          crimson: "#8b1538",
          safe: "#c41e3a",
        },
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-cormorant)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        ecrin: "0 4px 24px rgba(157, 109, 232, 0.15)",
        gold: "0 0 20px rgba(212, 175, 55, 0.2)",
      },
      keyframes: {
        "reaction-pulse": {
          "0%, 100%": { transform: "scale(1)", opacity: "1" },
          "50%": { transform: "scale(1.15)", opacity: "0.95" },
        },
      },
      animation: {
        "reaction-pulse": "reaction-pulse 0.6s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
