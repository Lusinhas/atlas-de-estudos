import { publicRequest } from "~/application/access";
import { protectedAsset } from "~/application/access/assets";
import { documentation } from "~/application/documentation";
import { pageTitle } from "~/application/routing";
import { manifestResponse, siteCache } from "~/application/site";
import { type Environment, unavailable, WorkerRuntime } from "~/application/worker";
import { cookieMenu, cookieTheme } from "~/ui/appearance";
import { load } from "./load";
import { documentResponse } from "./render";

const staticPath =
  /^\/(?:art|brand|math|fonts|modules|styles)\/.+\.(?:js|css|woff2?|png|jpe?g|webp|gif|svg|avif)$/i;
const licenseFile =
  /^\/(?:licenses|art\/credits|icons\/LICENSE|(?:fonts\/(?:instrument|schibsted)|math\/fonts)\/OFL)\.txt$/;
const staticRoot = /^\/(?:sw\.js|favicon\.svg)$/;

export default {
  async fetch(request: Request, env: Environment) {
    const url = new URL(request.url);
    const runtime = new WorkerRuntime(env);

    if (url.pathname === "/api/docs" || url.pathname.startsWith("/api/docs/")) {
      return protectedAsset(request, runtime, (restricted) =>
        documentation(request, url.pathname, runtime, restricted),
      );
    }

    if (url.pathname.startsWith("/api/")) {
      const response = await runtime.forward(
        "API",
        publicRequest(request, url.pathname),
      );
      await siteCache.observe(request, response);

      return response;
    }

    if (!["GET", "HEAD"].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }

    if (url.pathname === "/sw.js") {
      return protectedAsset(request, runtime, () => runtime.forward("ASSETS", request));
    }

    if (url.pathname === "/manifest.webmanifest") {
      const site = await siteCache.read(runtime, url.origin);

      return manifestResponse(site, request.method, url.searchParams.get("v"));
    }

    if (
      staticRoot.test(url.pathname) ||
      staticPath.test(url.pathname) ||
      licenseFile.test(url.pathname) ||
      /^\/art\/[a-z0-9_-]+$/i.test(url.pathname)
    ) {
      return runtime.forward("ASSETS", request);
    }

    return documentRequest(request, url, runtime);
  },
};

async function documentRequest(request: Request, url: URL, runtime: WorkerRuntime) {
  const cookie = request.headers.get("cookie");
  const preferences = { theme: cookieTheme(cookie), menu: cookieMenu(cookie) };

  try {
    const result = await load(request, runtime);

    return result instanceof Response
      ? result
      : documentResponse(result, request.method, runtime.requestId, preferences);
  } catch {
    const requestId = runtime.failure("ssr_render", 503);

    try {
      const site = await siteCache.read(runtime, url.origin);
      const title = pageTitle(url, 503, null, site);
      const page = { url: url.href, status: 503, title, data: null, site };

      return documentResponse(page, request.method, requestId, preferences);
    } catch {
      return unavailable(request.method, "html", requestId);
    }
  }
}
