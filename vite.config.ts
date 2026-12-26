import { fileURLToPath, URL } from "node:url"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // The motion engine is vendored from the Glin UI repository (see src/glin/README.md).
      "@glinui/motion": fileURLToPath(new URL("./src/glin-motion/index.ts", import.meta.url)),
    },
  },
  build: {
    // Keep the output runnable on the Chromium versions still common in in-app browsers.
    target: "es2019",
  },
})
