import { documentation } from "~/application/documentation";
import { pageTitle } from "~/application/routing";
import { type Environment, unavailable, WorkerRuntime } from "~/application/worker";
import { load, redirect } from "./load";
import { documentResponse } from "./render";

const staticPath =
  /^\/(?:art|math|fonts|modules)\/|^\/(?:app\.(?:css|js)|sw\.js|favicon\.svg)$/;

export default {
  async fetch(request: Request, env: Environment) {
    const url = new URL(request.url);
    const runtime = new WorkerRuntime(env);

    if (url.pathname === "/api/docs" || url.pathname.startsWith("/api/docs/")) {
      return documentation(request, url.pathname, runtime);
    }

    if (url.pathname.startsWith("/api/")) {
      return runtime.forward("API", request);
    }

    if (!["GET", "HEAD"].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }

    if (staticPath.test(url.pathname)) {
      return runtime.forward("ASSETS", request);
    }

    const location = redirect(url);

    return location
      ? Response.redirect(location, 308)
      : documentRequest(request, url, runtime);
  },
};

async function documentRequest(request: Request, url: URL, runtime: WorkerRuntime) {
  try {
    return documentResponse(await load(request, runtime), request.method);
  } catch {
    runtime.failure("ssr_render", 503);

    try {
      const title = pageTitle(url, 503);
      const page = { url: url.href, status: 503, title, data: null };

      return documentResponse(page, request.method);
    } catch {
      return unavailable(request.method, "html");
    }
  }
}
