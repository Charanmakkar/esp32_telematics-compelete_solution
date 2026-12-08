import { defineConfig } from "vitest/config";
import { createReadStream, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { projectGuide } from "./guide-plugin";
import { SW_VERSION, SW_BUILD_ID } from "./src/sw_version";

const architectureSource = fileURLToPath(new URL("../output/2026-12-03-System-Architecture/System-Architecture.html", import.meta.url));
const architectureAsset = "reference/system-architecture.html";

export default defineConfig({
  plugins: [react(), projectGuide(), {
    name: "system-architecture",
    configureServer(server) {
      server.middlewares.use("/reference", (request, response, next) => {
        if (request.url?.split("?")[0] !== "/system-architecture.html") {
          response.statusCode = 404;
          response.end();
          return;
        }
        if (request.method !== "GET" && request.method !== "HEAD") {
          response.statusCode = 405;
          response.setHeader("Allow", "GET, HEAD");
          response.end();
          return;
        }
        response.setHeader("Content-Type", "text/html; charset=utf-8");
        response.setHeader("X-Frame-Options", "SAMEORIGIN");
        if (request.method === "HEAD") { response.end(); return; }
        createReadStream(architectureSource).on("error", next).pipe(response);
      });
    },
    generateBundle() {
      this.addWatchFile(architectureSource);
      this.emitFile({ type: "asset", fileName: architectureAsset, source: readFileSync(architectureSource) });
    },
  }, {
    name: "software-version",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "sw-version.json",
        source: JSON.stringify({ sw_version: SW_VERSION, sw_build: SW_BUILD_ID }) });
    },
  }],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          charts: ["recharts"],
          react: ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: process.env.BACKEND_URL || "http://127.0.0.1:8000",
        changeOrigin: true,
      },
      "/ws": {
        target: process.env.BACKEND_URL || "http://127.0.0.1:8000",
        ws: true,
      },
      "/docs": {
        target: process.env.BACKEND_URL || "http://127.0.0.1:8000",
        changeOrigin: true,
      },
      "/redoc": {
        target: process.env.BACKEND_URL || "http://127.0.0.1:8000",
        changeOrigin: true,
      },
      "/openapi.json": {
        target: process.env.BACKEND_URL || "http://127.0.0.1:8000",
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    css: false,
  },
});
