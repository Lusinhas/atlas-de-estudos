import type { Page } from "@playwright/test";
import type { PublicAccess } from "~/platform/probe/network";

export async function openLesson(page: Page, access: PublicAccess) {
  let path = "/aulas";
  await visit(page, `${access.origin}${path}`);

  for (let depth = 0; depth < 2; depth++) {
    const links = page.locator(`main a[href^="${path}/"]`);
    await links.first().waitFor({ state: "attached" });
    const targets = await links.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute("href") ?? ""),
    );
    path = access.select(path, targets);
    await visit(page, `${access.origin}${path}`);
  }

  const main = page.getByRole("main");
  const heading = main.getByRole("heading", { level: 1 });
  const paragraph = main.locator("article p").filter({ hasText: /\S/ }).first();
  await heading.waitFor();
  await paragraph.waitFor();

  if (
    !(await heading.textContent())?.trim() ||
    (await paragraph.textContent())?.includes("ainda não está disponível")
  ) {
    throw new Error("A leitura está indisponível.");
  }

  return path;
}

export async function notebook(page: Page, access: PublicAccess, path: string) {
  const marker = "Conferência automática de persistência.";
  const summary = page.locator("summary").filter({ hasText: "Minhas anotações" });
  const input = page.getByRole("textbox", { name: "Anotação sobre a aula" });

  if (!(await input.isVisible())) {
    await summary.click();
  }

  await input.fill(marker);
  await page.getByRole("button", { name: "Salvar anotação", exact: true }).click();
  await page
    .getByRole("status")
    .filter({ hasText: /^Anotação salva\.$/ })
    .waitFor();

  const address = `${access.origin}/caderno`;
  await visit(page, address);
  const note = page.getByRole("article").filter({ hasText: marker });
  await note.waitFor();
  const response = await page.reload({ waitUntil: "domcontentloaded" });
  if (response?.status() !== 200 || page.url() !== address) {
    throw new Error("O caderno não reabriu.");
  }

  const link = note.getByRole("link", { name: "Abrir conteúdo" });
  await link.waitFor();
  if ((await link.getAttribute("href")) !== path) {
    throw new Error("O caderno perdeu o vínculo com a aula.");
  }
}

async function visit(page: Page, address: string) {
  const response = await page.goto(address, { waitUntil: "domcontentloaded" });
  if (response?.status() !== 200 || page.url() !== address) {
    throw new Error("Página indisponível.");
  }
}
