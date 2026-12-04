import type { ViteDevServer } from "vite";
import { mediaType, offlinePath } from "./assets.ts";
import type { OfflineBuild } from "./cache.ts";

export function serveOffline(server: ViteDevServer, build: OfflineBuild) {
  const invalidate = (_event: string, file: string) => {
    if (build.invalidate(file)) {
      server.ws.send({ type: "full-reload", path: "/caderno/sem-rede/leitor.html" });
    }
  };

  server.watcher.on("all", invalidate);
  server.httpServer?.once("close", () => server.watcher.off("all", invalidate));

  server.middlewares.use(async (request, response, next) => {
    const pathname = request.url?.split("?", 1)[0];
    const name = pathname?.startsWith("/") ? pathname.slice(1) : "";

    if (!offlinePath(name) || !["GET", "HEAD"].includes(request.method ?? "")) {
      return next();
    }

    try {
      const bundle = await build.read((inputs) => server.watcher.add(inputs));
      const file = bundle.files.get(name);

      if (!file) {
        return next();
      }

      response.setHeader("Content-Type", mediaType(name));
      response.setHeader("Content-Length", file.byteLength);
      response.setHeader("Cache-Control", "no-cache");
      response.end(request.method === "HEAD" ? undefined : file);
    } catch (error) {
      next(error);
    }
  });
}
