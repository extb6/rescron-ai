import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#05080f",
          900: "#070c15",
          850: "#0a101b",
          800: "#0d1523",
          750: "#111b2d",
          700: "#162238",
        },
        brand: {
          DEFAULT: "#3b8cff",
          bright: "#5ba8ff",
          cyan: "#5be7ff",
          deep: "#1d5fd6",
        },
        up: "#2dd4a7",
        down: "#ff6b7a",
        vx: {
          bg: "#05080f",
          card: "#0a101b",
          border: "#1e2b42",
          muted: "#0d1523",
          mutedfg: "#8695b2",
          primary: "#3b8cff",
          accent: "#22d3ee",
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
        sans: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        glow: "0 0 60px -15px rgba(59, 140, 255, 0.45)",
        panel: "0 24px 80px -30px rgba(0, 0, 0, 0.8)",
        "neon-violet": "0 0 24px rgba(168,85,247,.35), 0 0 64px rgba(168,85,247,.12)",
        "neon-cyan": "0 0 24px rgba(34,211,238,.3), 0 0 64px rgba(34,211,238,.1)",
        "neon-lime": "0 0 24px rgba(163,230,53,.25)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        pulseSoft: {
          "0%,100%": { opacity: "0.55" },
          "50%": { opacity: "1" },
        },
        pulseGlow: {
          "0%,100%": { opacity: "0.65" },
          "50%": { opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        marquee: "marquee 44s linear infinite",
        float: "float 8s ease-in-out infinite",
        "pulse-soft": "pulseSoft 2.4s ease-in-out infinite",
        "pulse-glow": "pulseGlow 3.2s ease-in-out infinite",
        shimmer: "shimmer 2.6s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
