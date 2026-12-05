import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig(({ mode, isSsrBuild }) => {
  if (mode === "offline") {
    const shell = readFileSync("dist/index.html", "utf8");
    const version = createHash("sha256").update(shell).digest("hex").slice(0, 16);

    return {
      define: { ATLAS_OFFLINE_VERSION: JSON.stringify(version) },
      build: {
        target: "es2022",
        outDir: "dist/caderno/sem-rede",
        emptyOutDir: false,
        copyPublicDir: false,
        lib: {
          entry: resolve("offline/index.ts"),
          name: "AtlasOffline",
          formats: ["iife"],
          fileName: () => "worker.js",
        },
      },
      plugins: [
        {
          name: "offline-reader",
          generateBundle() {
            this.emitFile({
              type: "asset",
              fileName: "leitor.html",
              source: shell,
            });
          },
        },
      ],
    };
  }

  if (isSsrBuild) {
    return {
      build: { target: "es2022", copyPublicDir: false },
      ssr: { target: "webworker", noExternal: true },
    };
  }

  return {
    root: "templates",
    publicDir: resolve("public"),
    resolve: { alias: { "/src": resolve("src") } },
    build: { target: "es2022", outDir: resolve("dist"), emptyOutDir: true },
  };
});
