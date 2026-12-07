import {
  cacheable,
  cacheName,
  legacyCache,
  readerPath,
  readerUrl,
  resources,
  versionedAsset,
} from "./policy";
import { cachedAsset, refreshReaders } from "./refresh";

type Lifetime = { waitUntil(promise: Promise<unknown>): void };
interface WorkerScope {
  location: Location;
  clients: { claim(): Promise<void> };
  skipWaiting(): Promise<void>;
  addEventListener(type: "activate" | "install", fn: (event: Lifetime) => void): void;
  addEventListener(type: "message", fn: (event: MessageEvent & Lifetime) => void): void;
  addEventListener(
    type: "fetch",
    fn: (event: {
      request: Request;
      respondWith(result: Promise<Response>): void;
    }) => void,
  ): void;
}

const worker = globalThis as unknown as WorkerScope;
worker.addEventListener("install", (event) => event.waitUntil(worker.skipWaiting()));
worker.addEventListener("activate", (event) =>
  event.waitUntil(
    caches
      .delete(legacyCache)
      .then(refreshReaders)
      .then(() => worker.clients.claim()),
  ),
);
worker.addEventListener("message", (event) => {
  if (event.data?.type !== "prepare-reader" || typeof event.data.id !== "string") {
    return;
  }

  const port = event.ports[0];
  const run = async () => {
    const target = readerUrl(event.data.id);
    const response = await fetch(target, {
      credentials: "same-origin",
      redirect: "error",
      cache: "no-store",
    });

    if (!response.ok || response.headers.get("x-atlas-offline") !== "public") {
      await caches.delete(cacheName);
      throw new Error("O leitor exige uma conexão.");
    }

    const cache = await caches.open(cacheName);
    await cache.addAll(resources);
    await cache.put(target, response);
    port?.postMessage({ ready: true });
  };
  event.waitUntil(run().catch(() => port?.postMessage({ ready: false })));
});
worker.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== "GET" || !cacheable(url, worker.location.origin)) {
    return;
  }

  if (versionedAsset(url)) {
    event.respondWith(cachedAsset(request));

    return;
  }

  event.respondWith(
    fetch(request)
      .then(async (response) => {
        if (
          url.pathname === readerPath &&
          response.headers.get("x-atlas-offline") !== "public"
        ) {
          await caches.delete(cacheName);
        }

        return response;
      })
      .catch(async () => {
        const cache = await caches.open(cacheName);
        return (await cache.match(request)) ?? Response.error();
      }),
  );
});
