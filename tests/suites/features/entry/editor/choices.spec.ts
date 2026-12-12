import { expect } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { exam, question } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a resposta correta é marcada na própria alternativa e grava o mesmo gabarito", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/questoes/${question}`);
  const booklet = page.getByRole("combobox", { name: "Prova vinculada" });
  await expect(booklet).toHaveValue(/^Caderno de aferição/);
  await expect(page.locator('input[type="hidden"][name="examId"]')).toHaveValue(exam);
  await expect(page.getByText("Identificador")).toHaveCount(0);
  const choices = page.getByRole("group", { name: "Alternativas" });
  const third = choices.getByRole("textbox", { name: "Alternativa C" });

  await expect(choices.getByRole("textbox", { name: "Alternativa A" })).toHaveValue(
    "Um",
  );
  await expect(third).toHaveAttribute("placeholder", "Opcional");
  await expect(page.getByRole("combobox", { name: "Gabarito" })).toHaveCount(0);
  await expect(
    choices.getByRole("radio", { name: "Marcar B como correta" }),
  ).toBeChecked();

  await third.fill("Três");
  await choices.getByText("Correta", { exact: true }).nth(2).click();
  await expect(
    choices.getByRole("radio", { name: "Marcar C como correta" }),
  ).toBeChecked();
  const saved = page.waitForResponse(
    (response) => response.request().method() === "PUT",
  );
  await page.getByRole("button", { name: "Salvar registro" }).click();
  expect((await saved).ok()).toBe(true);

  const record = await page.request.get(
    `${site.origin}/api/admin/questions/${question}`,
  );
  expect((await record.json()).answer).toBe("C");
});
