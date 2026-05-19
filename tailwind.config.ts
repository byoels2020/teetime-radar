import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        fairway: {
          50: "#eefbf3",
          100: "#d7f4e0",
          500: "#1f9d5d",
          600: "#16814c",
          900: "#0d3d28"
        },
        flag: "#f5c044",
        ink: "#17211b"
      },
      boxShadow: {
        soft: "0 16px 40px rgba(23, 33, 27, 0.08)",
        premium: "0 24px 60px rgba(13, 61, 40, 0.14)"
      }
    }
  },
  plugins: []
};

export default config;
