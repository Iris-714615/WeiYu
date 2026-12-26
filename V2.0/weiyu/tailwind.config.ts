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
        // 浅粉爱心系统
        "ios-bg": "#FFF0F3",
        "ios-card": "rgba(255,255,255,0.78)",
        "ios-border": "rgba(200,150,160,0.15)",
        "ios-text": "#3D1F2C",
        "ios-text-secondary": "rgba(61,31,44,0.55)",
        "ios-text-tertiary": "rgba(61,31,44,0.3)",
        "ios-accent": "#ad385a",
        // 气泡
        "bubble-user": "rgba(255,107,138,0.18)",
        "bubble-ai": "rgba(255,240,243,0.92)",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "SF Pro Display",
          "SF Pro Text",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      fontSize: {
        "ios-lg-title": ["34px", { fontWeight: "700", letterSpacing: "0.37px", lineHeight: "41px" }],
        "ios-title1": ["28px", { fontWeight: "600", lineHeight: "34px" }],
        "ios-title2": ["22px", { fontWeight: "600", lineHeight: "28px" }],
        "ios-title3": ["20px", { fontWeight: "600", lineHeight: "25px" }],
        "ios-body": ["17px", { fontWeight: "400", lineHeight: "1.47" }],
        "ios-callout": ["15px", { fontWeight: "400", lineHeight: "1.4" }],
        "ios-caption": ["13px", { fontWeight: "400", lineHeight: "1.3" }],
        "ios-time": ["11px", { fontWeight: "400", lineHeight: "1.2" }],
      },
      borderRadius: {
        "ios-sm": "10px",
        "ios-md": "16px",
        "ios-lg": "20px",
        "ios-xl": "24px",
        "ios-bubble": "18px",
      },
      spacing: {
        "ios-xs": "8px",
        "ios-sm": "16px",
        "ios-md": "24px",
        "ios-lg": "32px",
        "ios-page": "20px",
      },
      backdropBlur: {
        "ios": "40px",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.35s ease-out",
        "typing-dot": "typingDot 1.4s infinite ease-in-out",
        "glow-breath": "glowBreath 3s ease-in-out infinite",
        "online-pulse": "onlinePulse 2s infinite",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 2s infinite linear",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        typingDot: {
          "0%, 60%, 100%": { opacity: "0.3", transform: "scale(0.8)" },
          "30%": { opacity: "1", transform: "scale(1)" },
        },
        glowBreath: {
          "0%, 100%": { opacity: "0.4", transform: "scale(0.96)" },
          "50%": { opacity: "0.8", transform: "scale(1.04)" },
        },
        onlinePulse: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(74,222,128,0.4)" },
          "50%": { boxShadow: "0 0 0 6px rgba(74,222,128,0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      maxWidth: {
        mobile: "480px",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
