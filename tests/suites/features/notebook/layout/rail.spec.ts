import { expect, type Page, test } from "@playwright/test";
import { question } from "~/platform/fixtures";

const tools = [
  ["/caderno", "Meu caderno"],
  ["/caderno/revisao", "Revisão espaçada"],
  ["/caderno/erros", "Caderno de erros"],
  ["/caderno/sem-rede", "Estudar sem rede"],
  ["/sincronizar", "Sincronizar aparelhos"],
] as const;

test("as páginas do caderno marcam a ferramenta aberta na coluna lateral", async ({
  page,
}) => {
  for (const [path, name] of tools) {
    await page.goto(path);

    const rail = page.getByRole("navigation", { name: "Ferramentas do caderno" });
    await expect(rail.getByRole("link")).toHaveCount(tools.length);
    await expect(rail.locator('[aria-current="page"]')).toHaveText(name);
    await expect(rail.locator('[aria-current="page"]')).toHaveAttribute("href", path);
  }
});

test("o registro com destino abre o conteúdo por toda a linha", async ({ page }) => {
  await page.goto("/caderno");
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
  await seedNote(page, "Conferir a escala antes de dividir.");
  await page.reload();

  const row = page.getByRole("article").filter({ hasText: "Conferir a escala" });
  await expect(row.getByRole("link", { name: "Abrir conteúdo" })).toBeVisible();
  await row.getByRole("button", { name: "Remover registro" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Cancelar" }).click();
  await expect(page.locator("dialog")).toHaveCount(0);

  await row.click({ position: { x: 120, y: 24 } });
  await expect(page).toHaveURL(new RegExp(`/questoes/${question}$`));
});

async function seedNote(page: Page, body: string) {
  await page.evaluate(
    async ({ body, href }) => {
      const store = await new Promise<IDBDatabase>((resolve, reject) => {
        const open = indexedDB.open("atlas-vivo");
        open.onsuccess = () => resolve(open.result);
        open.onerror = () => reject(open.error);
      });
      const tx = store.transaction("records", "readwrite");
      tx.objectStore("records").put({
        collection: "note",
        recordId: "question:escala",
        deviceId: "teste",
        value: { body, href, anchorLabel: "Razão entre vinte e dez" },
        updatedAt: new Date().toISOString(),
        deletedAt: null,
        dirty: false,
        version: 1,
      });
      try {
        await new Promise<void>((resolve, reject) => {
          tx.oncomplete = () => resolve();
          tx.onabort = () => reject(tx.error);
        });
      } finally {
        store.close();
      }
    },
    { body, href: `/questoes/${question}` },
  );
}
