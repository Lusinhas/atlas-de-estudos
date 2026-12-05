import { loadImage } from "../../../application/data/offline/storage/records";
import { imageRequest, navigation, shellFile } from "./routes";

import type { ReaderScope } from "./scope";

declare const OFFLINE_CACHE: string;
declare const OFFLINE_FILES: string[];
const scope = globalThis as unknown as ReaderScope;
const reader = "/caderno/sem-rede/leitor.html";

scope.addEventListener("install", (event) => {
  event.waitUntil(install());
});
scope.addEventListener("activate", (event) => {
  event.waitUntil(activate());
});
scope.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== scope.location.origin) {
    return;
  }

  const asset = imageRequest(url.pathname);

  if (asset) {
    event.respondWith(image(asset[0], asset[1]));
  } else if (request.mode === "navigate" && navigation(url.pathname)) {
    event.respondWith(navigate(request, url.pathname));
  } else if (shellFile(OFFLINE_FILES, url.pathname)) {
    event.respondWith(cached(url.pathname));
  }
});

async function install() {
  const cache = await caches.open(OFFLINE_CACHE);
  await cache.addAll(
    OFFLINE_FILES.map(
      (url) =>
        new Request(new URL(url, scope.location.origin), {
          credentials: "omit",
          cache: "reload",
        }),
    ),
  );
  await scope.skipWaiting();
}

async function activate() {
  const old = (await caches.keys()).filter(
    (name) => name.startsWith("atlas-leitor-") && name !== OFFLINE_CACHE,
  );
  await Promise.all(old.map((name) => caches.delete(name)));
  await scope.clients.claim();
}

async function navigate(request: Request, path: string) {
  if (path.endsWith("/leitor") || path === reader) {
    return cached(reader);
  }

  try {
    return await fetch(request);
  } catch {
    return cached(reader);
  }
}

async function cached(path: string) {
  const cache = await caches.open(OFFLINE_CACHE);
  const result = await cache.match(path);

  return result ? new Response(result.body, { headers: result.headers }) : fetch(path);
}

async function image(id: string, key: string) {
  const data = await loadImage(id, key);

  return data
    ? new Response(data, {
        headers: {
          "Content-Type": data.type,
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": "sandbox; default-src 'none'",
        },
      })
    : new Response(null, { status: 404 });
}
