import {
  brandIcon,
  cacheable,
  cacheName,
  legacyCache,
  readerUrl,
  resources,
  versionedAsset,
} from "./policy";
import { cachedAsset, refreshReaders } from "./refresh";
import { fetchShell, shellIcons } from "./shell";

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
    const shell = await fetchShell(target);

    if (!shell) {
      await caches.delete(cacheName);
      throw new Error("O leitor exige uma conexão.");
    }

    const cache = await caches.open(cacheName);
    await cache.addAll([...resources, ...(await shellIcons(shell))]);
    await cache.put(target, shell);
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
