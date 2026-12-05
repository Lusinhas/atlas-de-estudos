import type { Page } from "@playwright/test";

export async function legacyRecord(
  page: Page,
  collection: string,
  recordId: string,
  value: unknown,
  owner?: string,
) {
  await page.evaluate(
    async ({ collection, recordId, value, owner }) => {
      const database = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open("atlas-vivo", 2);
        request.onupgradeneeded = () => {
          request.result.createObjectStore("records", {
            keyPath: ["collection", "recordId"],
          });
          request.result.createObjectStore("meta", { keyPath: "key" });
          request.result.createObjectStore("archives", {
            keyPath: ["owner", "collection", "recordId"],
          });
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      const tx = database.transaction(["records", "meta"], "readwrite");
      if (owner) {
        tx.objectStore("meta").put({ key: "owner", value: owner });
      }
      tx.objectStore("records").put({
        collection,
        recordId,
        value,
        updatedAt: new Date().toISOString(),
        version: 3,
        deviceId: "legado-teste",
        pending: false,
      });
      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      database.close();
    },
    { collection, recordId, value, owner },
  );
}
