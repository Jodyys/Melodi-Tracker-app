import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        d2: {
          // Warm Cream Background
          cream: "#FCF7E8",
          "cream-dark": "#F2E9D0",
          // Coral Red-Pink (Hero Header & Expense KPI Card)
          coral: "#EE6A5E",
          "coral-card": "#F47A75",
          "coral-light": "#FFEAE8",
          "coral-dark": "#D14B3F",
          // Mint Green (Income KPI Card & Success)
          mint: "#5CE18B",
          "mint-dark": "#1F9D55",
          "mint-light": "#E5FCEE",
          // Tosca accent for navigation and balance summaries
          tosca: "#76D8CA",
          "tosca-dark": "#167D75",
          "tosca-light": "#E1F7F3",
          // Soft Lavender (AI Summary Card & Highlights)
          lavender: "#DFC5FE",
          "lavender-dark": "#6D41C7",
          "lavender-light": "#F4ECFF",
          // Butter / Lime Yellow (Selisih KPI Card & Badges)
          butter: "#E6F377",
          "butter-warm": "#FFE46B",
          "butter-light": "#FAFDE2",
          // Legacy / Harmonized aliases
          sage: "#5CE18B",
          "sage-dark": "#1F9D55",
          "sage-light": "#E5FCEE",
          pink: "#F47A75",
          "pink-dark": "#D14B3F",
          "pink-light": "#FFEAE8",
          // Crisp Bold Ink Black & Muted Warm Gray
          dark: "#141414",
          muted: "#57534E",
          surface: "#FFFFFF",
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-space-grotesk)", "var(--font-plus-jakarta)", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 30px -10px rgba(20, 20, 20, 0.08)",
        card: "3px 4px 0px 0px #141414",
        glow: "0 8px 24px -4px rgba(223, 197, 254, 0.6)",
        pop: "4px 5px 0px 0px #141414",
        "pop-lg": "5px 7px 0px 0px #141414",
        "pop-sm": "2px 3px 0px 0px #141414",
        neo: "4px 5px 0px 0px #141414",
        "neo-lg": "5px 7px 0px 0px #141414",
        "neo-sm": "2px 3px 0px 0px #141414",
      },
      borderRadius: {
        "2xl": "1.25rem",
        "3xl": "1.75rem",
        "4xl": "2.25rem",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-5px)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.65" },
        },
      },
      animation: {
        float: "float 3.8s ease-in-out infinite",
        "pulse-soft": "pulseSoft 2.5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
