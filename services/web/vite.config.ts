import { fileURLToPath } from "node:url";
import { cloudflare } from "@cloudflare/vite-plugin";
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";
import { offlineReader } from "./tooling/index.ts";

export default defineConfig(({ command }) => ({
  plugins: [
    offlineReader(),
    cloudflare({
      viteEnvironment: { name: "ssr" },
      ...(command === "serve" && {
        auxiliaryWorkers: [
          {
            configPath: "../api/wrangler.jsonc",
            viteEnvironment: { name: "api" },
            devOnly: true,
          },
        ],
        persistState: { path: "../api/.wrangler/state" },
      }),
    }),
    reactRouter(),
  ],
  resolve: {
    dedupe: ["react", "react-dom", "react-router"],
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    watch: { ignored: ["**/.wrangler/**"] },
  },
}));
