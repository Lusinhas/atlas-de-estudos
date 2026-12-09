import { expect, type Page } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

const names = ["Aulas", "Questões", "Provas", "Simulados", "Redações", "Treinos"];

test("a administração oculta uma seção, salva só a mudança e registra no histórico", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/secoes`);
  const panel = page.getByRole("region", {
    name: "Seções visíveis para os estudantes",
  });
  const save = page.getByRole("button", { name: "Salvar seções" });

  for (const name of names) {
    await expect(panel.getByRole("switch", { name, exact: true })).toBeChecked();
  }

  await expect(save).toHaveAttribute("aria-disabled", "true");
  await expect(
    page.getByRole("status").filter({ hasText: "seções visíveis" }),
  ).toHaveText("6 de 6 seções visíveis");
  const questions = panel.getByRole("switch", { name: "Questões", exact: true });
  await questions.uncheck();
  await expect(questions).toHaveAttribute("aria-checked", "false");
  await expect(save).not.toHaveAttribute("aria-disabled");

  const patch = await saveSections(page, save);
  expect(patch.request().postDataJSON()).toEqual({ sections: { questions: false } });
  expect(patch.status()).toBe(200);
  await expect(page.locator(".toast")).toContainText("Seções salvas.");
  expect(await visible(page, site.origin)).toMatchObject({
    questions: false,
    lessons: true,
  });

  await page.reload();
  await expect(questions).not.toBeChecked();
  await page.goto(`${site.origin}/admin/auditoria`);
  const history = page.getByRole("table", { name: "Alterações registradas" });
  const change = history
    .getByRole("row")
    .filter({ has: page.getByText("Ocultação", { exact: true }) });
  await expect(change).toContainText("Seção do site");
  await expect(change).toContainText("Questões");
});

test("um conflito ao salvar recarrega as seções e explica o que mudou", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/secoes`);
  await page.route(
    "**/api/admin/sections",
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
  const panel = page.getByRole("region", {
    name: "Seções visíveis para os estudantes",
  });
  const writing = panel.getByRole("switch", { name: "Redações", exact: true });
  const reload = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/admin/sections" &&
      response.request().method() === "GET",
  );

  await writing.uncheck();
  await page.getByRole("button", { name: "Salvar seções" }).click();
  expect((await reload).status()).toBe(200);
  await expect(page.getByRole("alert")).toContainText("Outra pessoa mudou as seções");
  await expect(writing).toBeChecked();
  await expect(page.getByRole("button", { name: "Salvar seções" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

async function saveSections(page: Page, save: ReturnType<Page["getByRole"]>) {
  const [response] = await Promise.all([
    page.waitForResponse(
      (reply) =>
        new URL(reply.url()).pathname === "/api/admin/sections" &&
        reply.request().method() === "PATCH",
    ),
    save.click(),
  ]);

  return response;
}

async function visible(page: Page, origin: string) {
  const response = await page.request.get(`${origin}/api/sections`);

  return (await response.json()).visible;
}
