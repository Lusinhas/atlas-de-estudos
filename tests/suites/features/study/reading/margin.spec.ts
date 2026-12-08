import { expect, type Page } from "@playwright/test";
import { lesson } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

const atlas = "https://atlasescolar.ibge.gov.br/";
const content = [
  { type: "heading", level: 2, text: "Escala do desenho" },
  { type: "paragraph", text: "Um centímetro representa dez metros." },
  { type: "source", text: "IBGE · Atlas escolar · Escalas cartográficas", url: atlas },
];

test("as fontes de uma seção viram notas de margem ao lado do texto", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await db
    .prepare("UPDATE lessons SET content = ? WHERE id = ?")
    .bind(JSON.stringify(content), lesson)
    .run();

  await page.setViewportSize({ width: 1920, height: 1000 });
  await page.goto(`${site.origin}/aulas/matematica/unidades`);
  const note = page.getByRole("complementary", { name: "Fontes desta seção" });
  const source = note.getByRole("link", { name: /^Atlas escolar/ });

  await expect(source).toHaveAttribute("href", atlas);
  await expect(source).toHaveAttribute("target", "_blank");
  await expect(note).toContainText("IBGE");
  expect(await placement(page)).toBe("margem");
  const sources = page.getByRole("region", { name: "Fontes da aula" });
  await expect(sources).toBeVisible();
  await expect(sources.getByRole("link", { name: /^Atlas escolar/ })).toHaveAttribute(
    "href",
    atlas,
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => placement(page)).toBe("abaixo");
});

async function placement(page: Page) {
  const text = await page
    .getByText("Um centímetro representa dez metros.")
    .boundingBox();
  const note = await page
    .getByRole("complementary", { name: "Fontes desta seção" })
    .boundingBox();

  if (!text || !note) {
    return "ausente";
  }

  if (note.x >= text.x + text.width) {
    return "margem";
  }

  return note.y >= text.y + text.height ? "abaixo" : "sobreposta";
}
