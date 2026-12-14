import { defineConfig } from "vite";

// The site is served from a sub-path on GitHub Pages, so asset URLs stay relative.
export default defineConfig({
  base: "./",
});
