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
        primary: "#FF5A1F",
        secondary: "#111111",
        background: "#0A0A0A",
        card: "#171717",
        muted: "#A1A1AA",
        accent: "#222222",
      },
      borderRadius: {
        premium: "16px",
      },
      maxWidth: {
        desktop: "1440px",
      },
      screens: {
        xs: "375px",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        display: ["var(--font-syncopate)", "sans-serif"],
      },
    },
  },
  plugins: [], // Diubah menjadi array kosong agar tidak memicu error missing module
};
export default config;