import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#F0F4FA",
          100: "#DCE5F2",
          200: "#BCCCE6",
          300: "#8FA9D4",
          400: "#5C7FB8",
          500: "#2C4F82",
          600: "#1E3A66",
          700: "#162A4A",
          800: "#0F1F3A",
          900: "#0A1628",
          950: "#07101E",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
