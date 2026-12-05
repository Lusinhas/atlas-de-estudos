import { type Bindings, serveAsset } from "./delivery";
import { renderPage } from "./render";

export default {
  async fetch(request: Request, env: Bindings): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === "/api" || path.startsWith("/api/")) {
      return env.API.fetch(request);
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    if (path === "/index.html") {
      return Response.redirect(new URL("/", url), 308);
    }
    if (path.startsWith("/assets/") || /\/[^/]+\.[a-z0-9]{1,8}$/i.test(path)) {
      return serveAsset(request, env.ASSETS, path);
    }

    return renderPage(url, request.method, env);
  },
};
