import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

/**
 * Anna App static-spa Vite configuration:
 * - base: "./" ensures assets resolve correctly under /anna-apps/{slug}/{version}/
 * - build.outDir: "bundle" matches Anna App CLI default bundle directory
 */
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    outDir: "bundle",
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
          pptx: ["pptxgenjs"],
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: false,
  },
});
