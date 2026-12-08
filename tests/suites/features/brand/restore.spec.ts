import { expect, type Page } from "@playwright/test";
import { enterTeam } from "~/features/entry/team/session";
import { test } from "~/platform/hosting/site";
import {
  brand,
  custom,
  drawIcon,
  patchIdentity,
  type Site,
  savedIdentity,
  standard,
} from "./support";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("Restaurar padrão volta ao nome e ao ícone do Atlas em todo o site", async ({
  page,
  site,
}) => {
  await personalize(page, site);
  const panel = page.getByRole("region", { name: "Nome e ícone do site" });
  const restore = panel.getByRole("button", { name: "Restaurar padrão" });

  await expect(panel.getByText("Identidade personalizada em uso")).toBeVisible();
  await expect(brand(page)).toContainText(custom.shortName);
  await restore.click();
  await expect(panel.getByRole("textbox", { name: "Nome completo" })).toHaveValue(
    standard.name,
  );
  await expect(panel.getByRole("textbox", { name: "Nome curto" })).toHaveValue(
    standard.shortName,
  );
  await expect(
    panel.getByRole("figure", { name: "Barra superior" }).locator("img"),
  ).toHaveAttribute("src", "/favicon.svg");
  await expect(panel.getByText("Alterações ainda não salvas")).toBeVisible();
  await expect(restore).toHaveAttribute("aria-disabled", "true");
  await expect(restore).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(restore).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");

  const save = panel.getByRole("button", { name: "Salvar identidade" });
  const { sent, saved } = await savedIdentity(page, () => save.click());

  expect(sent).toEqual({ ...standard, icon: null });
  expect(saved).toMatchObject({ ...standard, icon: null });
  await expect(brand(page)).toHaveAccessibleName(`${standard.name}, início`);
  await expect(brand(page).locator("img")).toHaveAttribute("src", "/favicon.svg");
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    "/favicon.svg",
  );
  await expect(panel.getByText("Nome e ícone padrão em uso")).toBeVisible();

  await page.goto(site.origin);
  await expect(page).toHaveTitle(
    `${standard.name} · Aulas, questões e provas de vestibular`,
  );
  await expect(
    page.getByRole("region", { name: `Sobre o ${standard.shortName}` }),
  ).toBeVisible();
  const manifest = await page.request.get(`${site.origin}/manifest.webmanifest`);
  expect((await manifest.json()).icons[0]).toMatchObject({ src: "/brand/192.png" });
});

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

test("um conflito ao salvar recarrega a identidade e explica o que mudou", async ({
  page,
  site,
}) => {
  await personalize(page, site);
  await page.route(
    "**/api/admin/site",
    async (route) => {
      if (route.request().method() !== "PATCH") {
        return route.fallback();
      }

      await route.fulfill({
        status: 409,
        json: { error: { code: "CONFLICT", message: "Conflito", requestId: "teste" } },
      });
    },
    { times: 1 },
  );
  const panel = page.getByRole("region", { name: "Nome e ícone do site" });
  const short = panel.getByRole("textbox", { name: "Nome curto" });
  const save = panel.getByRole("button", { name: "Salvar identidade" });
  const reload = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/admin/site" &&
      response.request().method() === "GET",
  );

  await short.fill("Vila");
  await save.click();
  expect((await reload).status()).toBe(200);
  await expect(page.getByRole("alert")).toContainText(
    "Outra pessoa mudou a identidade durante a edição",
  );
  await expect(short).toHaveValue(custom.shortName);
  await expect(save).toHaveAttribute("aria-disabled", "true");
});

async function personalize(page: Page, site: Site) {
  await enterTeam(page, site);
  const image = await drawIcon(page, 256, 256);
  const upload = image.buffer.toString("base64");
  const response = await patchIdentity(page, site.origin, {
    ...custom,
    icon: { upload },
  });

  expect(response.status()).toBe(200);
  await page.goto(`${site.origin}/admin/identidade`);
}
