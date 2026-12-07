import { expect, test } from "@playwright/test";

test("o cofre recupera uma anotação editada após restaurar um backup anterior", async ({
  page,
}) => {
  await page.goto("/sincronizar");
  await page.getByRole("button", { name: "Criar cofre de sincronização" }).click();
  const notice = page.locator(".toast-card");
  await expect(notice).toContainText(
    "Cofre criado. Guarde sua frase de sincronização.",
  );
  await notice.getByRole("button", { name: "Fechar aviso" }).click();
  await expect(notice).toHaveCount(0);

  const note = "Conferir a escala na revisão.";
  await page.evaluate(async (body) => {
    const store = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open("atlas-vivo");
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const tx = store.transaction("records", "readwrite");
    tx.objectStore("records").put({
      collection: "note",
      recordId: "question:escala",
      deviceId: "antigo",
      value: { body, anchorLabel: "Escala" },
      updatedAt: new Date().toISOString(),
      deletedAt: null,
      dirty: true,
      baseVersion: 2,
      version: 3,
    });
    try {
      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      store.close();
    }
  }, note);

  const bases: number[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/sync/push") {
      bases.push(request.postDataJSON().records[0].baseVersion);
    }
  });
  await page.getByRole("button", { name: "Sincronizar agora" }).click();
  await expect(notice).toContainText("Caderno sincronizado.");
  expect(bases).toEqual([2, 0]);

  await page.goto("/caderno");
  await expect(page.getByRole("article").filter({ hasText: note })).toHaveCount(1);
});

test("a frase de sincronização só fica na página enquanto está visível", async ({
  page,
}) => {
  await page.goto("/sincronizar");
  await page.getByRole("button", { name: "Criar cofre de sincronização" }).click();

  const show = page.getByRole("button", { name: "Mostrar frase de sincronização" });
  const phrase = page.locator(".nb-phrase-value code");
  await expect(show).toHaveAttribute("aria-expanded", "false");
  await expect(phrase).toHaveCount(0);

  await show.click();
  await expect(phrase).toHaveText(/^ATLAS1(?:-[0-9A-Z]{1,5})+$/);

  await page.getByRole("button", { name: "Ocultar frase de sincronização" }).click();
  await expect(phrase).toHaveCount(0);
});
