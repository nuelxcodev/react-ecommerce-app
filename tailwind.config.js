/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Palette re-skinned to the "Nexora" look: deep navy + vivid orange on warm cream.
        // Token names are unchanged so every page picks up the new theme automatically.
        ink: { DEFAULT: "#101d38", soft: "#1a2b4f", muted: "#5d6678" },
        ivory: "#fffaf5",
        bone: { DEFAULT: "#f8f0e9", deep: "#f1e4d8" },
        sand: "#eadfd4",
        gold: { DEFAULT: "#ff6b1a", light: "#ff9b5c", dark: "#e0550a" },
        wine: "#d9480f",
        navy: { DEFAULT: "#101d38", light: "#1d3a6e" },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ['"DM Sans"', "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
      },
      letterSpacing: { luxe: "0.14em", wide2: "0.04em" },
      boxShadow: {
        lift: "0 24px 60px -24px rgba(16,29,56,0.30)",
        soft: "0 8px 30px -12px rgba(16,29,56,0.16)",
        card: "0 1px 2px rgba(16,29,56,0.04), 0 10px 30px -14px rgba(16,29,56,0.14)",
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
