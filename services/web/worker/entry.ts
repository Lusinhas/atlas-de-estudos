import { createRequestHandler, RouterContextProvider } from "react-router";
import { nonceContext } from "../app";
import { catalogCache } from "./cache";
import { secure } from "./headers";

const render = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  import.meta.env.MODE,
);

type Bindings = {
  API: { fetch(request: Request): Promise<Response> };
};

export default {
  async fetch(request: Request, bindings: Bindings) {
    const { pathname } = new URL(request.url);

    if (pathname === "/api" || pathname.startsWith("/api/")) {
      return bindings.API.fetch(request);
    }

    const nonce = btoa(
      String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18))),
    );
    const context = new RouterContextProvider();
    context.set(nonceContext, nonce);
    const response = await render(request, context);
    const headers = secure(response.headers, nonce, request.url);

    catalogCache(request, response.status, headers);

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
