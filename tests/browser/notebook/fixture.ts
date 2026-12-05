import { expect, type Page } from "@playwright/test";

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

export function questionNote(page: Page) {
  return page.getByRole("textbox", { name: "Anotação sobre a questão" });
}

export async function writeNote(page: Page, text: string) {
  await questionNote(page).fill(text);
  await page.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(page.getByText("Alterações salvas no caderno.")).toBeVisible();
}

export async function priorRewriteNote(
  page: Page,
  owner: string,
  value: { title: string; text: string },
) {
  await page.evaluate(
    async ({ owner, value }) => {
      const database = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open("atlas-caderno", 1);
        request.onupgradeneeded = () => {
          const store = request.result.createObjectStore("records", {
            keyPath: ["owner", "collection", "recordId"],
          });
          store.createIndex("owner", "owner");
          request.result.createObjectStore("meta");
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      const tx = database.transaction("records", "readwrite");

      tx.objectStore("records").put({
        owner,
        collection: "note",
        recordId: "registro-privado",
        value,
        updatedAt: "2026-12-04T12:00:00.000Z",
        version: 3,
        deviceId: "legado-teste",
        pending: false,
      });
      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
      });
      database.close();
    },
    { owner, value },
  );
}
