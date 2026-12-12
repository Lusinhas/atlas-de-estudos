import { expect } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("os textos de apoio da proposta são editados em campos e gravam blocos", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/redacoes/espaco`);
  const texts = page.getByRole("group", { name: "Textos de apoio" });
  const content = texts.getByRole("textbox", { name: "Conteúdo do texto 1" });

  await expect(content).toHaveValue("Compare os comprimentos indicados.");
  await expect(texts).toContainText("Imagem: Escala");
  await expect(texts.locator("textarea")).not.toHaveValue(/"type"/);

  await texts.getByRole("textbox", { name: "Título do texto 1" }).fill("Texto I");
  await texts.getByRole("button", { name: "Adicionar texto" }).click();
  await texts.getByRole("textbox", { name: "Título do texto 2" }).fill("Texto II");
  await texts
    .getByRole("textbox", { name: "Conteúdo do texto 2" })
    .fill("Um parágrafo.\n\nOutro parágrafo.");
  const saved = page.waitForResponse(
    (response) => response.request().method() === "PUT",
  );
  await page.getByRole("button", { name: "Salvar registro" }).click();
  expect((await saved).ok()).toBe(true);

  const record = await page.request.get(`${site.origin}/api/admin/essays/espaco`);
  const { context } = await record.json();

  expect(context.map((block: { type: string }) => block.type)).toEqual([
    "heading",
    "paragraph",
    "figure",
    "heading",
    "paragraph",
    "paragraph",
  ]);
  expect(context[0].text).toBe("Texto I");
  expect(context[2].asset.alt).toBe("Escala");
  expect(context[5].text).toBe("Outro parágrafo.");
});
