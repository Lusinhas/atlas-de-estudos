import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server.edge";
import { siteCache } from "~/application/site";
import { documentHeaders, type WorkerRuntime } from "~/application/worker";
import { cookieTheme } from "~/ui/appearance";
import { Layout } from "./layout";

const policy = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "base-uri 'none'",
  "frame-ancestors 'none'",
  "form-action 'none'",
].join("; ");

export async function documentation(
  request: Request,
  path: string,
  runtime: WorkerRuntime,
  restricted = false,
) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  }

  if (path !== "/api/docs" && path !== "/api/docs/") {
    return runtime.forward("ASSETS", request);
  }

  const theme = cookieTheme(request.headers.get("cookie"));
  const site = await siteCache.read(runtime, new URL(request.url).origin);
  const page = createElement(Layout, { restricted, theme, site });
  const body =
    request.method === "HEAD" ? null : `<!doctype html>${renderToStaticMarkup(page)}`;

  return new Response(body, {
    headers: { ...documentHeaders, "content-security-policy": policy },
  });
}
