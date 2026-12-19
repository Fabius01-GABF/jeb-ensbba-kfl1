import type { Config } from "tailwindcss";

// Preset JEB 2027 — à utiliser : presets: [jebPreset] dans tailwind.config.ts
const jebPreset: Partial<Config> = {
  theme: {
    extend: {
      colors: {
        navy: { 950: "#070F3A", 900: "#0B1B5C" },
        brand: { 700: "#1B3FB8", 600: "#2450D6", 500: "#3F6BEA", 100: "#E3EAFB" },
        ice: "#F3F6FC",
        leaf: { 700: "#1F7A3A", 500: "#2FA24F", 100: "#DDF3E4" },
        alert: { 600: "#D42B2B", 100: "#FBE1E1" },
        amber: { 400: "#F5B83D" },
        ink: { 900: "#0E1330", 600: "#475072", 300: "#AEB5CE" },
        filiere: { bm: "#D42B2B", bp: "#7B3FE4", gba: "#1B3FB8", gbb: "#E07B12", dn: "#1F7A3A" },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        script: ["var(--font-script)"],
      },
      borderRadius: { sm: "8px", md: "14px", lg: "24px", xl: "36px" },
      boxShadow: {
        sm: "0 1px 2px rgba(11,27,92,.08)",
        md: "0 8px 24px rgba(11,27,92,.12)",
        lg: "0 20px 48px rgba(11,27,92,.18)",
      },
      maxWidth: { container: "1180px" },
      transitionTimingFunction: { out: "cubic-bezier(.2,.8,.2,1)" },
    },
  },
};
export default jebPreset;
