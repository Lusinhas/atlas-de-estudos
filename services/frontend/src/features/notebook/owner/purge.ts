import {
  cacheName,
  legacyCache,
  libraryStore,
  readerScope,
  removedMark,
} from "~/features/notebook/worker/policy";

const accounts = `${libraryStore}:student:`;

export async function dropReader() {
  await Promise.all([unregister(), dropCaches()]);
}

export async function dropLibraries(keep: string, previous?: string) {
  const kept = `${accounts}${keep}`;
  const stale = (await libraries(previous)).filter((name) => name !== kept);

  forget(keep);
  await Promise.all(stale.map(remove));
}

async function unregister() {
  if (!("serviceWorker" in navigator)) {
    return;
  }

  const scope = new URL(readerScope, location.origin).href;
  const reader = await navigator.serviceWorker.getRegistration(readerScope);

  if (reader?.scope === scope) {
    await reader.unregister();
  }
}

async function dropCaches() {
  if ("caches" in globalThis) {
    const stored = (await caches.keys?.()) ?? [];
    const glyphs = stored.filter((name) => name.startsWith("atlas-glyphs:"));
    const names = [cacheName, legacyCache, ...glyphs];

    await Promise.all(names.map((name) => caches.delete(name)));
  }
}

async function libraries(previous?: string) {
  if (typeof indexedDB === "undefined") {
    return [];
  }

  if (!indexedDB.databases) {
    return previous ? [`${accounts}${previous}`] : [];
  }

  const listed = await indexedDB.databases();

  return listed.flatMap(({ name }) => (name?.startsWith(accounts) ? [name] : []));
}

function remove(name: string) {
  return new Promise<void>((resolve) => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
    request.onblocked = () => resolve();
  });
}

function forget(keep: string) {
  try {
    const keys = Array.from({ length: localStorage.length }, (_, index) =>
      localStorage.key(index),
    );

    for (const key of keys) {
      const owner = markOwner(key);

      if (key && owner !== undefined && owner !== keep) {
        localStorage.removeItem(key);
      }
    }
  } catch {
    return;
  }
}

function markOwner(key: string | null) {
  return key?.startsWith(removedMark) ? key.split(":student:")[1] : undefined;
}
