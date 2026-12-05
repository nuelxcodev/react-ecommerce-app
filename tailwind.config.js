/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "#111113", soft: "#1d1d21", muted: "#625d54" },
        ivory: "#faf8f4",
        bone: { DEFAULT: "#f2ede4", deep: "#e9e2d5" },
        sand: "#ddd4c3",
        gold: { DEFAULT: "#b08d57", light: "#d4b886", dark: "#8a6a3a" },
        wine: "#7a2e3a",
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ["Jost", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      letterSpacing: { luxe: "0.28em", wide2: "0.16em" },
      boxShadow: {
        lift: "0 24px 60px -24px rgba(17,17,19,0.28)",
        soft: "0 8px 30px -12px rgba(17,17,19,0.18)",
      },
      keyframes: {
        marquee: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-12px)" } },
        shimmer: { "100%": { transform: "translateX(100%)" } },
        spinSlow: { to: { transform: "rotate(360deg)" } },
        kenburns: { "0%": { transform: "scale(1)" }, "100%": { transform: "scale(1.08)" } },
        pop: { "0%": { transform: "scale(.6)" }, "60%": { transform: "scale(1.25)" }, "100%": { transform: "scale(1)" } },
      },
      animation: {
        marquee: "marquee 38s linear infinite",
        float: "float 7s ease-in-out infinite",
        shimmer: "shimmer 1.6s infinite",
        "spin-slow": "spinSlow 28s linear infinite",
        pop: "pop .35s ease-out",
      },
    },
  },
  plugins: [],
};
