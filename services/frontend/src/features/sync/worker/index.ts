import { brandIcon, cacheable, cacheName, legacyCache, versionedAsset } from "./policy";
import { prepareShell } from "./prepare";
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
  const ready = (value: boolean) => port?.postMessage({ ready: value });

  event.waitUntil(
    prepareShell(event.data.id).then(
      () => ready(true),
      () => ready(false),
    ),
  );
});
worker.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== "GET" || !cacheable(url, worker.location.origin)) {
    return;
  }

  if (versionedAsset(url) || brandIcon(url)) {
    event.respondWith(cachedAsset(request));

    return;
  }

  event.respondWith(
    fetch(request).catch(async () => {
      const cache = await caches.open(cacheName);
      return (await cache.match(request)) ?? Response.error();
    }),
  );
});
