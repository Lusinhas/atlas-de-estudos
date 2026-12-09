import { expect } from "@playwright/test";
import { custom } from "~/features/brand/support/identity";
import { test } from "~/platform/hosting/site";
import { personalize } from "./personal";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("Desfazer alterações e Usar o ícone padrão só mudam o rascunho", async ({
  page,
  site,
}) => {
  let patches = 0;
  page.on("request", (request) => {
    patches += Number(
      request.method() === "PATCH" &&
        new URL(request.url()).pathname === "/api/admin/site",
    );
  });
  await personalize(page, site);
  const panel = page.getByRole("region", { name: "Nome e ícone do site" });
  const name = panel.getByRole("textbox", { name: "Nome completo" });
  const tile = panel.locator(".brand-tile img");
  const icon = await tile.getAttribute("src");

  await name.fill("   ");
  await panel.getByRole("button", { name: "Usar o ícone padrão" }).click();
  await expect(tile).toHaveAttribute("src", "/favicon.svg");
  await expect(panel.getByLabel("Escolher imagem")).toBeFocused();
  await expect(panel.getByText("Símbolo padrão, sem imagem enviada.")).toBeVisible();
  await panel.getByRole("button", { name: "Salvar identidade" }).click();
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(
    panel.getByText("Escreva o nome completo com 1 a 60 caracteres."),
  ).toBeVisible();

  await panel.getByRole("button", { name: "Desfazer alterações" }).click();
  await expect(name).toHaveValue(custom.name);
  await expect(tile).toHaveAttribute("src", icon ?? "");
  await expect(panel.getByText("Identidade personalizada em uso")).toBeVisible();
  await expect(panel.getByRole("button", { name: "Desfazer alterações" })).toHaveCount(
    0,
  );
  await expect(panel.getByRole("button", { name: "Salvar identidade" })).toBeFocused();
  expect(patches).toBe(0);
});
