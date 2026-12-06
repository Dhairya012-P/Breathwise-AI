/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F6F7F4",
        surface: "#FFFFFF",
        ink: {
          DEFAULT: "#15221E",
          muted: "#4A5D57",
          subtle: "#6C7D77",
        },
        brand: {
          50: "#EEF6F5",
          100: "#D5EAE7",
          200: "#ADD5D0",
          500: "#176B67",
          600: "#125A56",
          700: "#0F4C4A",
          800: "#0B3A38",
          900: "#072826",
        },
        aqi: {
          good: "#15803D",
          moderate: "#B45309",
          sensitive: "#C2410C",
          unhealthy: "#B91C1C",
          veryUnhealthy: "#7E22CE",
          hazardous: "#7F1D1D",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["'Plus Jakarta Sans'", "Inter", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};
