import type { Config } from "tailwindcss"
// Glin UI's preset maps the tokens in src/glin-tokens/theme.css to utilities (bg-surface-1, text-muted, ...).
import glinPreset from "./src/glin-tokens/tailwind-preset.cjs"

const config: Config = {
  presets: [glinPreset as unknown as Config],
  // Dark variants apply inside .dark or a [data-glin-theme=dark] scope (used by the advantages band).
  darkMode: [
    "variant",
    "&:where(.dark, .dark *, [data-glin-theme=dark], [data-glin-theme=dark] *):not(:where([data-glin-theme=light], [data-glin-theme=light] *))",
  ],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      keyframes: {
        "aurora-shift": {
          "0%": { transform: "translate(0, 0) rotate(0deg) scale(1)" },
          "33%": { transform: "translate(30px, -50px) rotate(120deg) scale(1.1)" },
          "66%": { transform: "translate(-20px, 20px) rotate(240deg) scale(0.9)" },
          "100%": { transform: "translate(0, 0) rotate(360deg) scale(1)" },
        },
      },
      animation: {
        "aurora-shift": "aurora-shift var(--aurora-duration, 8s) ease-in-out infinite",
      },
    },
  },
  plugins: [],
}

export default config
