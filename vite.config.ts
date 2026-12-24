import { cloudflare } from "@cloudflare/vite-plugin";
import tailwind from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Local development and preview serve the static SPA without a Workers runtime.
export default defineConfig(({ command }) => ({
  plugins: [tailwind(), command === "build" && cloudflare()],
}));
