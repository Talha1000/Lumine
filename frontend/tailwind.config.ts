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
          DEFAULT: "#FAF8F4",
          light: "#FAF8F4",
          warm: "#FAF8F4",
          "light-subtle": "#F2EFE9",
          stone: "#ECE8DF",
          dark: "#0D0E10",
          "dark-subtle": "#14161A",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          white: "#FFFFFF",
          light: "#FFFFFF",
          "light-hover": "#FAF8F4",
          "light-active": "#F2EFE9",
          dark: "#16181D",
          "dark-hover": "#1D2027",
          "dark-active": "#242831",
        },
        hairline: {
          light: "rgba(20, 19, 17, 0.09)",
          "light-strong": "rgba(20, 19, 17, 0.18)",
          dark: "rgba(255, 255, 255, 0.09)",
          "dark-strong": "rgba(255, 255, 255, 0.18)",
        },
        ink: {
          primary: {
            DEFAULT: "#141311",
            light: "#141311",
            dark: "#F5F4F0",
          },
          secondary: {
            DEFAULT: "#5F5B55",
            light: "#5F5B55",
            dark: "#9FA2AB",
          },
          muted: {
            DEFAULT: "#8A857E",
            light: "#8A857E",
            dark: "#6F737E",
          },
          subtle: {
            DEFAULT: "#BCB7AF",
            light: "#BCB7AF",
            dark: "#474B55",
          },
          dark: "#F5F4F0",
        },
        brand: {
          clay: "#C2592B",
          sienna: "#C2592B",
          ochre: "#D97706",
          forest: "#1D634A",
          azure: "#2563EB",
          charcoal: "#141311",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-display)", "var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        subtle: "0 1px 2px 0 rgba(20, 19, 17, 0.04)",
        card: "0 2px 6px -1px rgba(20, 19, 17, 0.05), 0 1px 2px -1px rgba(20, 19, 17, 0.04)",
        spatial: "0 14px 38px -10px rgba(20, 19, 17, 0.10), 0 4px 12px -4px rgba(20, 19, 17, 0.05)",
        floating: "0 28px 60px -15px rgba(20, 19, 17, 0.16), 0 10px 22px -6px rgba(20, 19, 17, 0.07)",
      },
      borderRadius: {
        'xl': '0.875rem',
        '2xl': '1.125rem',
        '3xl': '1.5rem',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        marquee: 'marquee 48s linear infinite',
      },
    },
  },
  plugins: [],
};
export default config;
