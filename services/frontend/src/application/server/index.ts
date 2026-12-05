import { load, redirect } from "./load";
import { documentResponse } from "./render";

interface Binding {
  fetch(request: Request): Promise<Response>;
}
interface Environment {
  API: Binding;
  ASSETS: Binding;
}

export default {
  async fetch(request: Request, env: Environment) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      return env.API.fetch(request);
    }

    if (!["GET", "HEAD"].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
    }

    if (
      /^\/(?:art|math|fonts|modules)\/|^\/(?:app\.(?:css|js)|sw\.js|favicon\.svg)$/.test(
        url.pathname,
      )
    ) {
      return env.ASSETS.fetch(request);
    }

    const location = redirect(url);

    if (location) {
      return Response.redirect(location, 308);
    }

    const page = await load(request, env.API);

    return documentResponse(page, request.method);
  },
};
