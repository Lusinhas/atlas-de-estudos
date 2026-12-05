import { mediaPath } from "../src/features/offline/data/packet/media";
import { savedMedia } from "../src/features/offline/data/storage/database";
import { cacheName, installShell, logo, prefix, shell, shellResponse } from "./shell";

const worker = globalThis as unknown as ServiceWorkerGlobalScope;

worker.addEventListener("install", (event) => {
  event.waitUntil(installShell().then(() => worker.skipWaiting()));
});

worker.addEventListener("activate", (event) => {
  event.waitUntil(activate());
});

worker.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== worker.location.origin) {
    return;
  }

  if (url.pathname === "/caderno/sem-rede" || url.pathname === shell) {
    event.respondWith(shellResponse(request, shell));
    return;
  }

  if (url.pathname === logo || url.pathname.startsWith("/assets/")) {
    event.respondWith(shellResponse(request, url.pathname));
    return;
  }

  const lesson = url.searchParams.get("aula-offline");

  if (lesson && mediaPath(url.pathname)) {
    event.respondWith(media(lesson, url.pathname));
  }
});

async function activate() {
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((name) => name.startsWith(prefix) && name !== cacheName)
      .map((name) => caches.delete(name)),
  );
  await worker.clients.claim();
}

async function media(lesson: string, path: string) {
  const saved = await savedMedia(lesson, path).catch(() => undefined);
  if (!saved) {
    return new Response(null, { status: 404 });
  }

  return new Response(saved.body, {
    headers: {
      "Content-Type": saved.body.type || "application/octet-stream",
      "Content-Security-Policy": "sandbox; default-src 'none'",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
