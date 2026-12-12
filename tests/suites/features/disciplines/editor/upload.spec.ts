import { expect, type Page } from "@playwright/test";
import { enter, open, pixel, radio, tile } from "~/features/disciplines/support/editor";
import { test } from "~/platform/hosting/site";

function sent(page: Page) {
  return page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/admin/assets" &&
      response.request().method() === "POST",
  );
}

test("uma imagem própria enviada vira o ícone da disciplina no site", async ({
  page,
  site,
}) => {
  await enter(page, site);
  await open(page, site, "/admin/disciplinas/curso");
  await tile(page, "Imagem própria").click();
  const upload = page.getByRole("button", { name: "Enviar imagem" });
  const alt = page.getByLabel("Texto alternativo");
  const file = page.getByLabel("Arquivo da imagem");

  await upload.click();
  await expect(alt).toBeFocused();
  await expect(alt).toHaveAccessibleDescription(
    /Descreva a imagem no texto alternativo/,
  );
  await alt.fill("Régua e compasso");
  await file.setInputFiles({
    name: "icone.svg",
    mimeType: "image/svg+xml",
    buffer: Buffer.from("<svg/>"),
  });
  await upload.click();
  await expect(file).toBeFocused();
  await expect(file).toHaveAccessibleDescription(/O ícone precisa ser uma imagem PNG/);

  await file.setInputFiles({ name: "icone.png", mimeType: "image/png", buffer: pixel });
  const response = sent(page);
  await upload.click();
  expect((await response).status()).toBe(201);
  const preview = page.locator(".icon-preview img");
  await expect(preview).toHaveAttribute("alt", "Régua e compasso");
  await expect(
    page.getByText("Imagem enviada. Salve o registro para usá-la."),
  ).toBeVisible();
  const source = (await preview.getAttribute("src")) ?? "";
  expect(source).toMatch(/^\/api\/assets\/media\/[^/]+\.png$/);

  const saved = page.waitForResponse((reply) => reply.request().method() === "PUT");
  await page.getByRole("button", { name: "Salvar registro" }).click();
  expect((await saved).ok()).toBe(true);
  await expect(page.getByText("Imagem atual do ícone.")).toBeVisible();
  await expect(radio(page, "Imagem própria")).toBeChecked();

  await open(page, site, "/aulas");
  const courses = page.getByRole("region", { name: "Cursos por disciplina" });
  const icon = courses.locator(`.emblem img[src="${source}"]`);
  await icon.scrollIntoViewIfNeeded();
  await expect(icon).toBeVisible();
  await expect
    .poll(() => icon.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBe(1);

  await open(page, site, "/aulas/matematica");
  const rail = page.getByRole("complementary", { name: "Sobre o curso" });
  await expect(rail.getByRole("heading", { name: "Sobre o curso" })).toBeVisible();
  await expect(rail.locator(".emblem")).toHaveCount(0);

  await open(page, site, "/treinos/matematica");
  await expect(
    page.getByRole("complementary", { name: "Sobre o treino" }).locator(".emblem img"),
  ).toHaveAttribute("src", source);
});
