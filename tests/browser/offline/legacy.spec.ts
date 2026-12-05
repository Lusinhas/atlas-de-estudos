import { expect, test } from "@playwright/test";
import { packageData } from "./fixture";

test("abre mídia de um pacote baixado antes da mudança da API", async ({
  context,
  page,
}) => {
  const data = packageData("/api/acervo/midia/figura-offline.png");
  const { id, title } = data.lesson.lesson;
  await page.goto("/caderno/sem-rede");
  await page.evaluate(async ({ lesson, questions }) => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="3" height="2"/>';
    const body = new Blob([svg], { type: "image/svg+xml" });
    const request = indexedDB.open("atlas-leituras", 1);
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      request.onupgradeneeded = () => {
        request.result.createObjectStore("packets", { keyPath: "id" });
        request.result.createObjectStore("media", { keyPath: ["lesson", "url"] });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(["packets", "media"], "readwrite");
        const { id, title } = lesson.lesson;
        const [{ url, bytes }] = lesson.assets;
        tx.objectStore("packets").put({
          id,
          title,
          detail: lesson,
          questions,
          assets: [{ url, bytes }],
          savedAt: "2026-12-04T12:00:00.000Z",
        });
        tx.objectStore("media").put({ lesson: id, url, body });
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
    await navigator.serviceWorker.register("/caderno/sem-rede/worker.js", {
      scope: "/caderno/sem-rede",
    });
  }, data);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  await context.setOffline(true);
  const media = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname === "/api/assets/media/figura-offline.png" && response.ok();
  });
  await page.goto(`/caderno/sem-rede/leitor.html?aula=${id}`);
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  expect((await media).fromServiceWorker()).toBe(true);
  await expect
    .poll(() =>
      page
        .getByRole("img", { name: "Figura local da aula" })
        .evaluate((el) => (el as HTMLImageElement).naturalWidth),
    )
    .toBe(3);
});
