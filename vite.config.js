import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Explicit IPv4 — on Windows, Node's proxy agent resolves "localhost" to
// ::1 first, but uvicorn only listens on the IPv4 wildcard (0.0.0.0), so
// "localhost" here intermittently refuses the connection (ECONNREFUSED
// ::1:8000) even though the backend is up and curl-reachable at the same
// URL.
const BACKEND_TARGET = "http://127.0.0.1:8000";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: BACKEND_TARGET,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: "dist",
    sourcemap: true,
  },
});
