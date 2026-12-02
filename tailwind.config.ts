import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        // Child theme colors
        child: {
          primary: "#3478D4",
          secondary: "#64B5F6",
          bg: "#F5F9FF",
          surface: "#FFFFFF",
          text: "#24354B",
          accent: "#FFCB66",
          success: "#31A879",
        },
        // Parent / Admin theme colors
        admin: {
          primary: "#17345C",
          secondary: "#3478D4",
          bg: "#F5F7FA",
          surface: "#FFFFFF",
          danger: "#D9363E",
          success: "#249B70",
          warning: "#F59E0B",
          border: "#E2E8F0",
          muted: "#64748B",
          card: "#FFFFFF",
        },
      },
      borderRadius: {
        lg: "14px",
        md: "10px",
        sm: "8px",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "sans-serif"],
        child: ["var(--font-inter)", "Inter", "sans-serif"],
        melody: ["'BL Melody'", "var(--font-inter)", "Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
