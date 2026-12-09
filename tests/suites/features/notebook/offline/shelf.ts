import type { Page } from "@playwright/test";
import { accountStores, type Packet } from "./packets";

export function shelve(page: Page, name: string, packet: Packet) {
  return page.evaluate(
    async ({ name, packet }) => {
      const open = indexedDB.open(name, 1);
      open.onupgradeneeded = () => {
        open.result.createObjectStore("items", { keyPath: "id" });
        open.result.createObjectStore("packets");
        open.result.createObjectStore("figures");
      };
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      const { id, title } = packet.lesson.lesson;
      const tx = db.transaction(["items", "packets"], "readwrite");

      tx.objectStore("packets").put(packet, id);
      tx.objectStore("items").put({ id, title, bytes: 2048, savedAt: "2026-07-01" });
      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
      });
      db.close();
    },
    { name, packet },
  );
}

export function prepare(page: Page, id: string) {
  return page.evaluate(async (target) => {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/caderno/sem-rede/",
    });
    const worker =
      registration.installing ?? registration.waiting ?? registration.active;

    await new Promise<void>((resolve) => {
      const change = () => {
        if (!worker || ["activated", "redundant"].includes(worker.state)) {
          resolve();
        }
      };

      worker?.addEventListener("statechange", change);
      change();
    });

    const replies = new MessageChannel();

    return new Promise<boolean>((resolve) => {
      replies.port1.onmessage = ({ data }) => resolve(data?.ready === true);
      worker?.postMessage({ type: "prepare-reader", id: target }, [replies.port2]);
    });
  }, id);
}

export function cachedShell(page: Page, url: string) {
  return page.evaluate(async (target) => {
    const stored = await caches.match(target);

    return stored ? stored.text() : "";
  }, url);
}

export function traces(page: Page) {
  return page.evaluate(async (prefix) => {
    const workers = await navigator.serviceWorker.getRegistrations();
    const listed = await indexedDB.databases();
    const stores = listed.flatMap(({ name }) =>
      name?.startsWith(prefix) ? [name] : [],
    );

    return { workers: workers.length, caches: await caches.keys(), stores };
  }, accountStores);
}

export function noteCount(page: Page, owner: string) {
  return page.evaluate(async (name) => {
    const open = indexedDB.open(name);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const request = db.transaction("records").objectStore("records").count();
    const count = await new Promise<number>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    db.close();

    return count;
  }, `atlas-vivo:student:${owner}`);
}
