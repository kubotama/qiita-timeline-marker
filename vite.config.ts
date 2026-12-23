import { defineConfig } from "vite"

export default defineConfig({
  build: {
    lib: {
      entry: "src/background.ts",
      formats: ["iife"],
      name: "background",
      fileName: () => "background.js",
    },
  },
})
