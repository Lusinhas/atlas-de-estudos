import type { Page } from "@playwright/test";
import { fixture } from "~/platform/hosting";
import { onLocalhost } from "~/platform/hosting/local";

export type Site = Awaited<ReturnType<typeof notebookSite>>;

export interface Record {
  collection: string;
  recordId: string;
  value: { [key: string]: unknown };
  updatedAt?: string;
}

export async function notebookSite(accessRequired = false) {
  const site = await fixture(0, true, accessRequired);

  return { origin: onLocalhost(site.origin), host: site.host, close: site.close };
}

export async function seed(page: Page, records: Record[], name?: string) {
  await page.evaluate(
    async ({ records, name }) => {
      const owner = document.documentElement.dataset.student;
      const open = indexedDB.open(name ?? `atlas-vivo:student:${owner}`, 2);
      open.onupgradeneeded = () => {
        const db = open.result;
        const records = db.createObjectStore("records", {
          keyPath: ["collection", "recordId"],
        });
        const archives = db.createObjectStore("archives", {
          keyPath: ["owner", "collection", "recordId"],
        });

        records.createIndex("by-collection", "collection");
        archives.createIndex("owner", "owner");
        db.createObjectStore("meta", { keyPath: "key" });
      };
      const store = await new Promise<IDBDatabase>((resolve, reject) => {
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      const tx = store.transaction("records", "readwrite");

      for (const row of records) {
        tx.objectStore("records").put({
          deviceId: "teste",
          updatedAt: new Date().toISOString(),
          deletedAt: null,
          dirty: true,
          version: 1,
          baseVersion: 0,
          ...row,
        });
      }

      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
      });
      store.close();
    },
    { records, name },
  );
}
