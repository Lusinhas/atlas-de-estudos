import { expect } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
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

  await expect(check).toHaveAccessibleDescription(/Para remover a pergunta/);
  await expect(check.getByRole("textbox", { name: "Enunciado" })).toHaveValue(
    /escala 1:500/,
  );
  await expect(choices.getByRole("textbox", { name: "Alternativa A" })).toHaveValue(
    "15 m",
  );
  await expect(
    choices.getByRole("radio", { name: "Marcar A como correta" }),
  ).toBeChecked();

  await expect(choices.getByRole("textbox")).toHaveCount(2);
  await check.getByRole("button", { name: "Adicionar alternativa" }).click();
  const third = choices.getByRole("textbox", { name: "Alternativa C" });
  await expect(third).toBeFocused();
  await third.fill("1,5 m");
  await choices.getByRole("textbox", { name: "Alternativa B" }).fill("");
  await page.getByRole("button", { name: "Salvar registro" }).click();
  await expect(check.getByText(/^Confira a pergunta rápida: preencha/)).toBeVisible();

  await choices.getByRole("textbox", { name: "Alternativa B" }).fill("150 m");
  await choices.getByRole("radio", { name: "Marcar C como correta" }).check();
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

test("remover uma alternativa mantém a correta junto do texto e reordena as letras", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/aulas/${lesson}`);
  const check = page.getByRole("group", { name: "Pergunta rápida" });
  const add = check.getByRole("button", { name: "Adicionar alternativa" });

  for (const letter of ["C", "D", "E"]) {
    await add.click();
    await check.getByRole("textbox", { name: `Alternativa ${letter}` }).fill(letter);
  }

  await expect(add).toHaveCount(0);
  await check.getByRole("radio", { name: "Marcar D como correta" }).check();
  await check.getByRole("button", { name: "Remover alternativa B" }).click();

  await expect(check.getByRole("textbox", { name: "Alternativa B" })).toBeFocused();
  await expect(check.getByRole("textbox", { name: "Alternativa C" })).toHaveValue("D");
  await expect(
    check.getByRole("radio", { name: "Marcar C como correta" }),
  ).toBeChecked();
  await check.getByRole("button", { name: "Remover alternativa C" }).click();
  await expect(check.getByRole("radio", { checked: true })).toHaveCount(0);
  await add.click();
  await expect(check.getByRole("textbox", { name: "Alternativa D" })).toHaveValue("");
});
