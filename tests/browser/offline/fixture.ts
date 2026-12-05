import { expect, type Page } from "@playwright/test";

import { lesson } from "../study/fixture";

export async function installOldPacket(page: Page) {
  const response = await page.request.get(`/api/offline/${lesson}`);
  expect(response.ok()).toBe(true);
  const { lesson: detail, questions } = await response.json();
  const asset = detail.assets[0];
  const figure = await page.request.get(asset.url);
  expect(figure.ok()).toBe(true);
  const bytes = Array.from(await figure.body());
  asset.url = "/api/acervo/midia/browser-offline.svg";

  await page.evaluate(
    async ({ detail, questions, bytes }) => {
      const request = indexedDB.open("atlas-leituras", 1);
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        request.onupgradeneeded = () => {
          request.result.createObjectStore("packets", { keyPath: "id" });
          request.result.createObjectStore("media", { keyPath: ["lesson", "url"] });
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      const { id, title } = detail.lesson;
      const [{ url }] = detail.assets;
      const body = new Blob([Uint8Array.from(bytes)], { type: "image/svg+xml" });

      try {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(["packets", "media"], "readwrite");
          tx.objectStore("packets").put({
            id,
            title,
            detail,
            questions,
            assets: [{ url, bytes: body.size }],
            savedAt: "2026-12-04T12:00:00.000Z",
          });
          tx.objectStore("media").put({ lesson: id, url, body });
          tx.oncomplete = () => resolve();
          tx.onabort = () => reject(tx.error);
        });
      } finally {
        db.close();
      }
    },
    { detail, questions, bytes },
  );

  return asset.id as string;
}
