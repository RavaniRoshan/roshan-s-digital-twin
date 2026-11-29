import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { llmsPlugin } from "./llms";
import { metaPagesPlugin } from "./meta-pages";

export default defineConfig({
  plugins: [react(), tailwindcss(), llmsPlugin(), metaPagesPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
