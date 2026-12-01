import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

/**
 * Дизайн-система Booz Ui.
 * Палитра меняется здесь, в одном месте (раздел 3 ТЗ).
 */
const palette = {
  background: "#FAFAF7", // тёплый белый — фон
  card: "#FFFFFF", // карточки
  foreground: "#1A1A1A", // основной текст
  muted: "#6B7280", // вторичный текст
  accent: "#FF6B2C", // сочный оранжевый — кнопки, акценты
  accentInk: "#C2410C", // оранжевый для текста на светлом фоне (контраст WCAG AA ≥ 4.5)
  success: "#16A34A", // статус «доставлен»
};

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1rem", md: "1.5rem" },
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        background: palette.background,
        foreground: palette.foreground,
        card: { DEFAULT: palette.card, foreground: palette.foreground },
        muted: { DEFAULT: "#F3F2EE", foreground: palette.muted },
        border: "#ECEAE4",
        input: "#E3E1DA",
        ring: palette.accent,
        primary: {
          DEFAULT: palette.accent,
          // тёмный текст на оранжевом: контраст 6.6:1 (белый дал бы только 2.8:1)
          foreground: palette.foreground,
          hover: "#F25A18",
          ink: palette.accentInk,
          soft: "#FFF1EA",
        },
        success: { DEFAULT: palette.success, soft: "#EAF7EF", ink: "#15803D" },
        destructive: { DEFAULT: "#DC2626", soft: "#FDECEC", ink: "#B91C1C" },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-unbounded)", "var(--font-inter)", "system-ui", "sans-serif"],
      },
      fontSize: {
        base: ["1rem", { lineHeight: "1.5rem" }],
      },
      borderRadius: {
        lg: "1rem", // 16px
        xl: "1.25rem", // 20px
        "2xl": "1.5rem", // 24px
      },
      boxShadow: {
        soft: "0 1px 2px rgba(26,26,26,0.04), 0 4px 16px rgba(26,26,26,0.06)",
        lift: "0 2px 4px rgba(26,26,26,0.05), 0 12px 32px rgba(26,26,26,0.10)",
      },
      minHeight: { tap: "44px" },
      minWidth: { tap: "44px" },
      keyframes: {
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: {
        shimmer: "shimmer 1.5s infinite",
      },
    },
  },
  plugins: [animate],
};

export default config;
