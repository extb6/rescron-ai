import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#04050a",
          900: "#070912",
          800: "#0b0e1c",
          700: "#111528",
        },
        neon: {
          violet: "#a855f7",
          cyan: "#22d3ee",
          lime: "#a3e635",
          pink: "#f472b6",
          amber: "#fbbf24",
          red: "#fb7185",
        },
      },
      fontFamily: {
        sans: ["var(--font-space)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        "neon-violet": "0 0 24px rgba(168,85,247,.45), 0 0 64px rgba(168,85,247,.18)",
        "neon-cyan": "0 0 24px rgba(34,211,238,.4), 0 0 64px rgba(34,211,238,.16)",
        "neon-lime": "0 0 24px rgba(163,230,53,.35)",
      },
      animation: {
        "float-slow": "float 9s ease-in-out infinite",
        "pulse-glow": "pulseGlow 3.2s ease-in-out infinite",
        marquee: "marquee 32s linear infinite",
        "spin-slow": "spin 18s linear infinite",
        shimmer: "shimmer 2.6s linear infinite",
      },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-14px)" },
        },
        pulseGlow: {
          "0%,100%": { opacity: "0.65" },
          "50%": { opacity: "1" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
