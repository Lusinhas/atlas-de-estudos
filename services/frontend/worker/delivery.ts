type Fetcher = Pick<typeof globalThis, "fetch">;

export interface Bindings {
  API: Fetcher;
  ASSETS: Fetcher;
}

const reader = "/caderno/sem-rede/leitor";
const readerFile = reader + ".html";
const files = new Set(["/atlas.svg", "/estudo-offline.js", "/robots.txt"]);

export function servesFile(path: string) {
  return (
    files.has(path) ||
    path.startsWith("/assets/") ||
    path.startsWith("/art/") ||
    path.startsWith("/fonts/") ||
    path.startsWith("/caderno/sem-rede/assets/") ||
    path === reader ||
    path === readerFile ||
    path === "/caderno/sem-rede/worker.js"
  );
}

export async function serveAsset(request: Request, assets: Fetcher, path: string) {
  if (path === reader) {
    const url = new URL(request.url);
    url.pathname = readerFile;
    request = new Request(url, request);
  }

  const asset = await assets.fetch(request);
  const response = new Response(asset.body, asset);
  response.headers.set("X-Content-Type-Options", "nosniff");

  if (path === "/estudo-offline.js") {
    response.headers.set("Service-Worker-Allowed", "/");
    response.headers.set("Cache-Control", "no-cache");
  }
  if (path === "/caderno/sem-rede/worker.js") {
    response.headers.set("Service-Worker-Allowed", "/caderno/sem-rede");
    response.headers.set("Cache-Control", "no-cache");
  }
  if (path === reader || path.endsWith(".html")) {
    response.headers.set("Referrer-Policy", "no-referrer");
  }
  if (asset.ok && /^\/assets\/.+-[\w-]{8,}\./.test(path)) {
    response.headers.set("Cache-Control", "public, max-age=31536000, immutable");
  }

  return response;
}
