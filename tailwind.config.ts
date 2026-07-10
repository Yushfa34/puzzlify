import type { Config } from "tailwindcss";

/**
 * Design tokens for the "viewfinder" identity.
 * Colors are CSS variables so the dark theme swaps surfaces without any
 * `dark:` variants scattered through the components.
 */
const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--paper) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        graphite: "rgb(var(--graphite) / <alpha-value>)",
        rule: "rgb(var(--rule) / <alpha-value>)",
        cobalt: "rgb(var(--cobalt) / <alpha-value>)",
        lock: "rgb(var(--lock) / <alpha-value>)",
        alert: "rgb(var(--alert) / <alpha-value>)",
        /** The camera screen is always near-black, in both themes. */
        viewfinder: "#0B0B0D",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        tile: "3px",
      },
      letterSpacing: {
        readout: "0.14em",
      },
      boxShadow: {
        lift: "0 1px 2px rgb(0 0 0 / 0.04), 0 8px 24px -12px rgb(0 0 0 / 0.18)",
        drag: "0 12px 32px -8px rgb(0 0 0 / 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
