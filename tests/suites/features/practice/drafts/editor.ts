import { expect, type Page } from "@playwright/test";
import { serverRecords } from "~/platform/notebook";

export const activity = "/redacoes/atividades/convocacao-comunitaria";

export const essay = "Texto longo escrito no aparelho A com três parágrafos.";

export async function write(page: Page, text: string) {
  await show(page);
  await page.getByRole("textbox", { name: "Texto da redação" }).fill(text);
}

export async function show(page: Page) {
  const toggle = page.getByRole("group", { name: "Mostrar" });

  if (await toggle.isVisible()) {
    await toggle.getByRole("button", { name: "Rascunho" }).click();
    await expect(page.getByRole("textbox", { name: "Texto da redação" })).toBeVisible();
  }
}

export async function drafts(page: Page, origin: string) {
  const records = await serverRecords(page, origin);

  return records
    .filter((record) => record.collection === "essay")
    .map((record) => String(record.payload?.value?.text ?? ""));
}
