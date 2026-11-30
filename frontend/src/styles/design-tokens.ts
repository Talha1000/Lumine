/**
 * Lumine Spatial & Editorial Design System Tokens
 * Inspired by spatial clarity, natural language financial modeling, and editorial business workspaces.
 */

export const lumineTheme = {
  colors: {
    // Spatial Canvas Backgrounds
    canvas: {
      light: '#F9F8F6', // Warm organic chalk/parchment
      'light-subtle': '#F3F2EE',
      dark: '#0C0D0F', // Deep obsidian ink
      'dark-subtle': '#141619',
    },
    // Floating Work Surfaces
    surface: {
      light: '#FFFFFF',
      'light-hover': '#FAF9F7',
      'light-active': '#F2F0EB',
      dark: '#16181D',
      'dark-hover': '#1D2027',
      'dark-active': '#242831',
    },
    // Hairline Borders
    hairline: {
      light: 'rgba(28, 25, 23, 0.08)',
      'light-strong': 'rgba(28, 25, 23, 0.16)',
      dark: 'rgba(255, 255, 255, 0.08)',
      'dark-strong': 'rgba(255, 255, 255, 0.16)',
    },
    // Editorial Ink Typography
    ink: {
      primary: {
        light: '#141416', // Deep Charcoal Ink
        dark: '#F5F5F7',
      },
      secondary: {
        light: '#5C5F68', // Slate Body
        dark: '#9FA4B2',
      },
      muted: {
        light: '#8F94A0',
        dark: '#686D7A',
      },
      subtle: {
        light: '#B8BCC6',
        dark: '#4B505D',
      },
    },
    // Distinctive Lumine Accents (Restrained, Warm, Executive)
    brand: {
      clay: '#C86D3C', // Warm Terracotta / Clay
      ochre: '#D97706',
      forest: '#1E6B4B', // Business Green
      azure: '#2563EB', // Precision Blue
      violet: '#6D28D9',
    },
  },
  typography: {
    fontFamilies: {
      sans: "var(--font-inter), system-ui, -apple-system, sans-serif",
      display: "var(--font-display), 'Plus Jakarta Sans', system-ui, sans-serif",
      serif: "'Newsreader', Georgia, serif",
      mono: "'JetBrains Mono', monospace",
    },
  },
};
