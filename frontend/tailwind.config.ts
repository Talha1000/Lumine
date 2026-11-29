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
          light: "#F9F9FB",
          dark: "#0B0D11",
        },
        surface: {
          light: "#FFFFFF",
          "light-hover": "#F1F3F7",
          dark: "#13161C",
          "dark-hover": "#1A1E26",
        },
        border: {
          light: "#E5E7EB",
          "light-strong": "#D1D5DB",
          dark: "#232732",
          "dark-strong": "#323846",
        },
        ink: {
          primary: {
            light: "#111827",
            dark: "#F3F4F6",
          },
          secondary: {
            light: "#4B5563",
            dark: "#9CA3AF",
          },
          muted: {
            light: "#9CA3AF",
            dark: "#6B7280",
          },
        },
        accent: {
          cobalt: {
            DEFAULT: "#2563EB",
            hover: "#1D4ED8",
            subtle: "rgba(37, 99, 235, 0.08)",
          },
          amber: {
            DEFAULT: "#D97706",
            subtle: "rgba(217, 119, 6, 0.1)",
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        subtle: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        card: "0 1px 3px 0 rgba(0, 0, 0, 0.07), 0 1px 2px -1px rgba(0, 0, 0, 0.07)",
        elevated: "0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -2px rgba(0, 0, 0, 0.08)",
      },
    },
  },
  plugins: [],
};
export default config;
