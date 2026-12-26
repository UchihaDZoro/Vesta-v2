// Builds only the offline film page, so it can be rendered from a static server
// while the site's own files keep changing.
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";

export default defineConfig({
  root: path.resolve(__dirname, ".."),
  plugins: [react(), tailwindcss()],
  build: { outDir: process.env.FILM_OUT || "film-dist", emptyOutDir: true, rollupOptions: { input: path.resolve(__dirname, "../film.html") } },
});
