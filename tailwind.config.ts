import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // "Pro Trader" dark palette
        base: "#0a0e14",
        panel: "#121822",
        "panel-2": "#1a2230",
        border: "#243044",
        bull: "#16c784",
        bear: "#ea3943",
        accent: "#3b82f6",
        muted: "#8b98ad",
      },
      fontFamily: {
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      keyframes: {
        "pulse-bar": {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "pulse-bar": "pulse-bar 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
