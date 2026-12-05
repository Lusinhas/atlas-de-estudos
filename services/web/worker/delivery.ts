type Fetcher = Pick<typeof globalThis, "fetch">;

export interface Bindings {
  API: Fetcher;
  ASSETS: Fetcher;
}

const policy = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

export function pageHeaders() {
  return new Headers({
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": policy,
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Cache-Control": "no-store",
  });
}

export async function serveAsset(request: Request, assets: Fetcher, path: string) {
  const asset = await assets.fetch(request);
  const response = new Response(asset.body, asset);
  response.headers.set("X-Content-Type-Options", "nosniff");

  if (path === "/caderno/sem-rede/worker.js") {
    response.headers.set("Service-Worker-Allowed", "/caderno/sem-rede");
    response.headers.set("Cache-Control", "no-cache");
  }
  if (path.endsWith(".html")) {
    response.headers.set("Content-Security-Policy", policy);
    response.headers.set("Referrer-Policy", "no-referrer");
  }
  if (asset.ok && /^\/assets\/.+-[\w-]{8,}\./.test(path)) {
    response.headers.set("Cache-Control", "public, max-age=31536000, immutable");
  }

  return response;
}
