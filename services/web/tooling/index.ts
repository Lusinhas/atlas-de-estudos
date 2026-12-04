import type { Plugin } from "vite";
import { OfflineBuild } from "./cache.ts";
import { serveOffline } from "./server.ts";

export function offlineReader(): Plugin {
  let build: OfflineBuild;

  return {
    name: "atlas-offline-reader",
    enforce: "pre",
    configResolved(config) {
      build = new OfflineBuild(config.root);
    },
    configureServer(server) {
      serveOffline(server, build);
    },
    watchChange(file) {
      build.invalidate(file);
    },
    async generateBundle() {
      if (this.environment.name !== "client") {
        return;
      }

      const bundle = await build.read((inputs) => {
        for (const input of inputs) {
          this.addWatchFile(input);
        }
      });

      for (const [fileName, source] of bundle.files) {
        this.emitFile({ type: "asset", fileName, source });
      }
    },
  };
}
