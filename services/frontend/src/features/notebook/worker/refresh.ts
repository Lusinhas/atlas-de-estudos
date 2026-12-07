import { cacheName, readerPath, resources, versionedAsset } from "./policy";

export async function refreshReaders() {
  const cache = await caches.open(cacheName);
  const readers = (await cache.keys()).filter(
    (request) => new URL(request.url).pathname === readerPath,
  );

  if (!readers.length) {
    return;
  }

  try {
    await cache.addAll(resources);
    const fresh = await Promise.all(readers.map((request) => refresh(cache, request)));

    if (fresh.every(Boolean)) {
      await prune(cache);
    }
  } catch {
    return;
  }
}

export async function cachedAsset(request: Request) {
  const cache = await caches.open(cacheName);
  const stored = await cache.match(request);

  if (stored) {
    return stored;
  }

  const response = await fetch(request);

  if (response.ok) {
    await cache.put(request, response.clone());
  }

  return response;
}

async function refresh(cache: Cache, request: Request) {
  const response = await fetch(request.url, {
    credentials: "same-origin",
    redirect: "error",
    cache: "no-store",
  });

  if (!response.ok || response.headers.get("x-atlas-offline") !== "public") {
    return false;
  }

  await cache.put(request, response);

  return true;
}

async function prune(cache: Cache) {
  const kept = new Set(resources);

  for (const request of await cache.keys()) {
    const url = new URL(request.url);

    if (versionedAsset(url) && !kept.has(url.pathname)) {
      await cache.delete(request);
    }
  }
}
