/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F0F5FA",
        surface: "#FFFFFF",
        ink: {
          DEFAULT: "#0B1524",
          muted: "#3B4C63",
          subtle: "#5F718A",
        },
        brand: {
          50: "#ECFEFF",
          100: "#CFFAFE",
          200: "#A5F3FC",
          300: "#67E8F9",
          400: "#22D3EE",
          500: "#06B6D4",
          600: "#0284C7",
          700: "#0369A1",
          800: "#075985",
          900: "#0C4A6E",
        },
        emeraldAir: {
          50: "#ECFDF5",
          500: "#10B981",
          600: "#059669",
          700: "#047857",
        },
        aqi: {
          good: "#059669",
          moderate: "#D97706",
          sensitive: "#EA580C",
          unhealthy: "#DC2626",
          veryUnhealthy: "#7C3AED",
          hazardous: "#881337",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["'Plus Jakarta Sans'", "Inter", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        "3d": "0 1px 0 rgba(255,255,255,0.9) inset, 0 10px 25px -5px rgba(11, 21, 36, 0.08), 0 4px 10px -2px rgba(2, 132, 199, 0.06)",
        "3d-hover": "0 1px 0 rgba(255,255,255,0.95) inset, 0 22px 38px -8px rgba(2, 132, 199, 0.18), 0 8px 16px -4px rgba(11, 21, 36, 0.09)",
        "btn-3d": "0 1px 0 rgba(255,255,255,0.35) inset, 0 6px 16px -3px rgba(2, 132, 199, 0.42)",
      },
      keyframes: {
        "float-slow": {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-10px) rotate(1deg)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%": { opacity: "0.85", transform: "scale(1.06)" },
        },
      },
      animation: {
        "float-slow": "float-slow 6s ease-in-out infinite",
        "fade-up": "fade-up 0.45s cubic-bezier(0.16, 1, 0.3, 1) both",
        "pulse-glow": "pulse-glow 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
