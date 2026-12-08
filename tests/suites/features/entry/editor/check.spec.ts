import { expect } from "@playwright/test";
import { enterTeam } from "~/features/entry/team/session";
import { lesson } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a pergunta rápida da aula é editada como alternativas e chega ao leitor", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/aulas/${lesson}`);
  const check = page.getByRole("group", { name: "Pergunta rápida" });
  const choices = check.getByRole("list", { name: "Alternativas da pergunta rápida" });

  await expect(check.getByRole("textbox", { name: "Enunciado" })).toHaveValue(
    /escala 1:500/,
  );
  await expect(choices.getByRole("textbox", { name: "Alternativa A" })).toHaveValue(
    "15 m",
  );
  await expect(
    choices.getByRole("radio", { name: "Marcar A como correta" }),
  ).toBeChecked();

  await choices.getByRole("textbox", { name: "Alternativa C" }).fill("1,5 m");
  await choices.getByRole("textbox", { name: "Alternativa B" }).fill("");
  await page.getByRole("button", { name: "Salvar registro" }).click();
  await expect(check.getByText(/^Confira a pergunta rápida: preencha/)).toBeVisible();

  await choices.getByRole("textbox", { name: "Alternativa B" }).fill("150 m");
  await choices.getByText("Correta", { exact: true }).nth(2).click();
  const saved = page.waitForResponse(
    (response) => response.request().method() === "PUT",
  );
  await page.getByRole("button", { name: "Salvar registro" }).click();
  expect((await saved).ok()).toBe(true);

  const record = await page.request.get(`${site.origin}/api/admin/lessons/${lesson}`);
  const stored = (await record.json()).check;

  expect(stored.answer).toBe("C");
  expect(stored.choices).toEqual([
    { letter: "A", content: "15 m" },
    { letter: "B", content: "150 m" },
    { letter: "C", content: "1,5 m" },
  ]);

  await page.goto(`${site.origin}/aulas/matematica/unidades`);
  const card = page.getByRole("region", { name: "Confira o que você leu" });
  await expect(card.getByRole("radio")).toHaveCount(3);
});
