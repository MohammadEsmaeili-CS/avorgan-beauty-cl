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
          bg: "#120E10",
          "bg-soft": "#1C171A",
          gold: "#C9A08B",
          "gold-light": "#E8C9B5",
          cream: "#F7EFE9",
          text: "#F9F5F2",
          muted: "#B5A59A",
          border: "#2E2629",
        },
      },
      fontFamily: {
        sans: ["var(--font-vazirmatn)", "system-ui", "sans-serif"],
        display: ["var(--font-cormorant)", "serif"],
      },
      backgroundImage: {
        "gold-gradient": "linear-gradient(135deg, #C9A08B 0%, #E8C9B5 50%, #C9A08B 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
