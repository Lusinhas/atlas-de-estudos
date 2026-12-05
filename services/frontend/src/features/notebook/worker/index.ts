import { cacheable, cacheName, readerUrl, resources, versionedModule } from "./policy";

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
worker.addEventListener("activate", (event) => event.waitUntil(worker.clients.claim()));
worker.addEventListener("message", (event) => {
  if (event.data?.type !== "prepare-reader" || typeof event.data.id !== "string") {
    return;
  }

  const port = event.ports[0];
  const run = async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...resources, readerUrl(event.data.id)]);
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

  if (versionedModule(url)) {
    event.respondWith(
      caches.open(cacheName).then(async (cache) => {
        return (await cache.match(request)) ?? fetch(request);
      }),
    );

    return;
  }

  event.respondWith(
    fetch(request).catch(async () => {
      const cache = await caches.open(cacheName);
      return (await cache.match(request)) ?? Response.error();
    }),
  );
});
