import type { Config } from "tailwindcss";
import jebPreset from "./technical/tailwind.preset";

const config: Config = {
  presets: [jebPreset],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
};

export default config;
