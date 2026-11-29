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
          light: "#F8F9FA",
          dark: "#0A0C10",
        },
        surface: {
          light: "#FFFFFF",
          "light-hover": "#F1F3F5",
          dark: "#12151C",
          "dark-hover": "#1A1E27",
        },
        border: {
          light: "#E5E7EB",
          "light-strong": "#D1D5DB",
          dark: "#20242F",
          "dark-strong": "#2E3442",
        },
        ink: {
          primary: {
            light: "#0F172A",
            dark: "#F8FAFC",
          },
          secondary: {
            light: "#475569",
            dark: "#94A3B8",
          },
          muted: {
            light: "#94A3B8",
            dark: "#64748B",
          },
        },
        accent: {
          sapphire: {
            DEFAULT: "#2563EB",
            hover: "#1D4ED8",
            subtle: "rgba(37, 99, 235, 0.08)",
          },
          amber: {
            DEFAULT: "#D97706",
            hover: "#B45309",
            subtle: "rgba(217, 119, 6, 0.1)",
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        subtle: "0 1px 2px 0 rgba(0, 0, 0, 0.04)",
        card: "0 1px 3px 0 rgba(0, 0, 0, 0.06), 0 1px 2px -1px rgba(0, 0, 0, 0.06)",
        elevated: "0 4px 12px -2px rgba(0, 0, 0, 0.08), 0 2px 6px -2px rgba(0, 0, 0, 0.06)",
        studio: "0 12px 32px -4px rgba(0, 0, 0, 0.12), 0 4px 12px -2px rgba(0, 0, 0, 0.08)",
      },
    },
  },
  plugins: [],
};
export default config;
