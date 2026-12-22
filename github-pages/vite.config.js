import { defineConfig } from "vite";

// Relative base ensures all images, fonts, styles, and scripts work
// seamlessly under any GitHub Pages repository subpath.
export default defineConfig({
  base: "./",
  build: {
    outDir: "dist",
    assetsDir: "assets",
    emptyOutDir: true
  }
});
