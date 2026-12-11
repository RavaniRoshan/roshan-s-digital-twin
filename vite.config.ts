import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { llmsPlugin } from "./llms";
import { metaPagesPlugin } from "./meta-pages";

export default defineConfig({
  plugins: [react(), tailwindcss(), llmsPlugin(), metaPagesPlugin()],
  build: {
    // The home bundle is the page's first impression; warn well before the
    // default 500 kB so growth is a decision, not a surprise.
    chunkSizeWarningLimit: 450,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
