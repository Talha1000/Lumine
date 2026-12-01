import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          light: "#F8F8F6",
          "light-subtle": "#F1EFEA",
          warm: "#EBE8E1",
          dark: "#0B0C0E",
          "dark-subtle": "#131518",
        },
        surface: {
          white: "#FFFFFF",
          dark: "#17191D",
          "dark-elevated": "#1E2126",
        },
        hairline: {
          light: "rgba(18, 19, 21, 0.08)",
          "light-strong": "rgba(18, 19, 21, 0.16)",
          dark: "rgba(255, 255, 255, 0.08)",
          "dark-strong": "rgba(255, 255, 255, 0.16)",
        },
        ink: {
          primary: "#121315",
          secondary: "#63676E",
          muted: "#878B93",
          subtle: "#B5B9C0",
          dark: "#F4F4F2",
          "secondary-dark": "#9CA1A8",
          "subtle-dark": "#4B5058",
        },
        brand: {
          clay: "#C2592B",
          "clay-light": "#D46A3C",
          "clay-soft": "rgba(194, 89, 43, 0.09)",
          forest: "#2F7A67",
          "forest-soft": "rgba(47, 122, 103, 0.1)",
          ochre: "#B7791F",
          "ochre-soft": "rgba(183, 121, 31, 0.1)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        spatial: "0 24px 70px -20px rgba(18, 19, 21, 0.12), 0 4px 18px -4px rgba(18, 19, 21, 0.05)",
        "spatial-dark": "0 28px 80px -20px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255,255,255,0.06)",
        card: "0 1px 2px rgba(18, 19, 21, 0.04), 0 8px 24px -6px rgba(18, 19, 21, 0.05)",
        float: "0 18px 42px -12px rgba(18, 19, 21, 0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
