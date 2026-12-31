import { defineConfig } from "vite";

// Batch 001 deliberately ships the untouched prototype. React conversion is Batch 005.
export default defineConfig({
  publicDir: false,
  build: { outDir: "public", emptyOutDir: true },
});
