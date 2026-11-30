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
        // Màu gốc theo Brief
        warmCream: "#FAF8F5",
        lavender: "#967BB6",
        deepViolet: "#4B2E83",
        charcoal: "#26262A",
        // Màu điểm xuyết Celestial Art của bạn
        celestialGold: "#D4AF37",
        celestialWhite: "#FDFCF0",
      },
      fontFamily: {
        sans: ['var(--font-inter)'], // Chữ nội dung dễ đọc
        serif: ['var(--font-playfair)'], // Tiêu đề mục
        script: ['var(--font-great-vibes)'], // Font bay bướm cho Banner
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};
export default config;