import { expect } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test.beforeEach(async ({ page, site }) => {
  await enrol(page, site);
});

test("a verificação leva o foco à primeira questão e o mantém após uma falha", async ({
  page,
  site,
}) => {
  const assessment = "**/api/assessments/**";
  await page.route(assessment, (route) => route.fulfill({ status: 503 }));
  await page.goto(`${site.origin}${routes.exercicios}`);
  const verification = page.getByRole("region", { name: "Verificação da aula" });
  const start = verification.getByRole("button", { name: "Iniciar verificação" });
  await expect(start).toBeVisible();

  await start.focus();
  await page.keyboard.press("Enter");
  await expect(
    verification.getByText("Não foi possível abrir a verificação. Tente novamente."),
  ).toBeVisible();
  await expect(start).toBeFocused();

  await page.unroute(assessment);
  await page.keyboard.press("Enter");
  const first = page.getByRole("group", { name: "Questão 1 de 3" });
  await expect(first.locator(":scope > legend")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(first.getByRole("radio").first()).toBeFocused();
});
