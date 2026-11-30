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
          light: "#F9F8F6",
          "light-subtle": "#F3F2EE",
          dark: "#0C0D0F",
          "dark-subtle": "#141619",
        },
        surface: {
          light: "#FFFFFF",
          "light-hover": "#FAF9F7",
          "light-active": "#F2F0EB",
          dark: "#16181D",
          "dark-hover": "#1D2027",
          "dark-active": "#242831",
        },
        hairline: {
          light: "rgba(28, 25, 23, 0.08)",
          "light-strong": "rgba(28, 25, 23, 0.16)",
          dark: "rgba(255, 255, 255, 0.08)",
          "dark-strong": "rgba(255, 255, 255, 0.16)",
        },
        ink: {
          primary: {
            light: "#141416",
            dark: "#F5F5F7",
          },
          secondary: {
            light: "#5C5F68",
            dark: "#9FA4B2",
          },
          muted: {
            light: "#8F94A0",
            dark: "#686D7A",
          },
          subtle: {
            light: "#B8BCC6",
            dark: "#4B505D",
          },
        },
        brand: {
          clay: "#C86D3C",
          ochre: "#D97706",
          forest: "#1E6B4B",
          azure: "#2563EB",
          charcoal: "#1C1D21",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        subtle: "0 1px 2px 0 rgba(0, 0, 0, 0.04)",
        card: "0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)",
        spatial: "0 10px 30px -5px rgba(0, 0, 0, 0.08), 0 4px 10px -3px rgba(0, 0, 0, 0.04)",
        floating: "0 20px 45px -10px rgba(0, 0, 0, 0.12), 0 8px 16px -4px rgba(0, 0, 0, 0.06)",
      },
      borderRadius: {
        'xl': '0.875rem',
        '2xl': '1.125rem',
        '3xl': '1.5rem',
      }
    },
  },
  plugins: [],
};
export default config;
