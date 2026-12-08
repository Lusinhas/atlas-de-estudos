import { brandIcon, cacheName, readerPath, resources, versionedAsset } from "./policy";
import { fetchShell, shellIcons } from "./shell";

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

    if (fresh.every((icons): icons is string[] => icons !== null)) {
      await prune(cache, fresh.flat());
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
  const shell = await fetchShell(request.url);

  if (!shell) {
    return null;
  }

  const icons = await shellIcons(shell);
  await cache.addAll(icons);
  await cache.put(request, shell);

  return icons;
}

async function prune(cache: Cache, icons: string[]) {
  const kept = new Set([...resources, ...icons]);

  for (const request of await cache.keys()) {
    const url = new URL(request.url);

    if ((versionedAsset(url) || brandIcon(url)) && !kept.has(url.pathname)) {
      await cache.delete(request);
    }
  }
}
