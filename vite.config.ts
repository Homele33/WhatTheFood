import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "web",
  plugins: [react()],
  build: { outDir: "../dist", emptyOutDir: true },
  server: {
    port: 5173,
    strictPort: true,
    host: true,
    proxy: { "/api": `http://localhost:${process.env.WTF_PORT ?? 5174}` },
    allowedHosts: ["omarchy.local"],
  },
});
