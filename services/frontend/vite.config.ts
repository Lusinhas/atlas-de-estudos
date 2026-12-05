import { fileURLToPath } from "node:url";

import { cloudflare } from "@cloudflare/vite-plugin";
import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    cloudflare({
      viteEnvironment: { name: "ssr" },
      config: (config) => ({
        ...config,
        main: "./worker/index.ts",
        assets: { ...config.assets, directory: "./build/client" },
      }),
    }),
    reactRouter(),
  ],
  resolve: {
    dedupe: ["react", "react-dom", "react-router"],
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
