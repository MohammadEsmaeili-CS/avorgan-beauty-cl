import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: "#0F0D0C",
          "bg-soft": "#1A1715",
          gold: "#D4AF7A",
          "gold-light": "#E8D5B5",
          cream: "#F5EDE0",
          text: "#F8F5F0",
          muted: "#A89F94",
          border: "#2A2522",
        },
      },
      fontFamily: {
        sans: ["var(--font-vazirmatn)", "system-ui", "sans-serif"],
        display: ["var(--font-cormorant)", "serif"],
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #D4AF7A 0%, #E8D5B5 50%, #D4AF7A 100%)",
      },
    },
  },
  plugins: [],
};

export default config;