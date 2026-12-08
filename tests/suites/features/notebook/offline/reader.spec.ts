import { expect, test } from "@playwright/test";
import { lesson } from "~/platform/fixtures";

const empty = "Nenhum conjunto neste aparelho";

test("o leitor carrega os módulos em uma nova aba sem conexão", async ({
  context,
  page,
}, { project }) => {
  const url = `/caderno/sem-rede/leitor.html?aula=${lesson}`;
  await page.goto(url);

  const prepared = await page.evaluate(async (id) => {
    await navigator.serviceWorker.register("/sw.js", { scope: "/caderno/sem-rede/" });

    const { active } = await navigator.serviceWorker.ready;
    const replies = new MessageChannel();

    return new Promise<boolean>((resolve) => {
      replies.port1.onmessage = ({ data }) => {
        replies.port1.close();
        resolve(data.ready);
      };
      active?.postMessage({ type: "prepare-reader", id }, [replies.port2]);
    });
  }, lesson);

  expect(prepared).toBe(true);
  await page.close();
  await context.setOffline(true);

  const reader = await context.newPage();
  await reader.goto(url);

  const status = reader.getByText("Este conjunto não está baixado neste aparelho.");
  await expect(status).toBeVisible();
  await expect(reader.getByRole("heading", { name: "Leitura sem rede" })).toBeVisible();

  const spacing = await status.evaluate((message) => {
    const card = message.closest("section")?.getBoundingClientRect();
    const reader = message.closest("main")?.getBoundingClientRect();

    return card && reader
      ? { top: card.top - reader.top, bottom: reader.bottom - card.bottom }
      : null;
  });
  expect(spacing).toEqual(
    project.name === "celular" ? { top: 24, bottom: 48 } : { top: 32, bottom: 64 },
  );
});

test("o exemplo do leitor sem rede conserva a janela e abre a resolução", async ({
  page,
  request,
}) => {
  const reading = await request.get("/api/lessons/matematica/unidades");
  const packet = { lesson: await reading.json(), questions: [] };
  await page.goto("/caderno/sem-rede");
  await expect(page.getByRole("heading", { name: empty })).toBeVisible();

  await page.evaluate(
    async ({ id, value }) => {
      const store = await new Promise<IDBDatabase>((resolve, reject) => {
        const open = indexedDB.open("atlas-leituras-offline");
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      const tx = store.transaction("packets", "readwrite");
      tx.objectStore("packets").put(value, id);
      try {
        await new Promise<void>((resolve, reject) => {
          tx.oncomplete = () => resolve();
          tx.onabort = () => reject(tx.error);
        });
      } finally {
        store.close();
      }
    },
    { id: lesson, value: packet },
  );

  await page.goto(`/caderno/sem-rede/leitor.html?aula=${lesson}`);
  await page.getByText("Exemplos resolvidos", { exact: true }).click();

  const example = page.locator("#exemplo");
  await expect(example).toHaveCSS("border-top-width", "1px");
  await expect(example.locator(".sheet-head .st-box-title svg")).toBeVisible();
  await example.getByText("Ver resolução e resposta").click();
  await expect(example.getByText("Recolher resolução")).toBeVisible();
  await expect(example.getByText("Dez metros.")).toBeVisible();
});
