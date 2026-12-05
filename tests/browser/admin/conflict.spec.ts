import { expect, test } from "@playwright/test";

import { questionId } from "../study/fixture";
import { editorialSession } from "./session";

test("conserva o rascunho quando outro editor salva primeiro", async ({
  page,
}, testInfo) => {
  const headers = await editorialSession(page);
  const id = questionId(testInfo.project.name === "mobile" ? 41 : 40);
  const endpoint = `/api/admin/questions/${id}`;
  await page.goto(`/admin/questoes?id=${id}`);
  const statement = page.getByRole("textbox", { name: "Enunciado" });
  const original = await page.request.get(endpoint);
  expect(original.ok()).toBe(true);
  const { revision, context } = await original.json();
  await expect(statement).toHaveValue(/Enunciado da questão/);
  await statement.fill("Meu novo enunciado.");
  await page.getByLabel("Código da questão").clear();
  await page.getByLabel("Tipo", { exact: true }).fill("discursiva");

  const verification = page.getByLabel("Conferência da transcrição");
  const save = page.getByRole("button", { name: "Salvar registro" });
  const currentRecord = () =>
    page.request.get(endpoint).then((response) => response.json());
  await verification.selectOption("verified");
  await save.click();
  await expect(
    page.getByText(
      "Salve as alterações antes de marcar a transcrição como verificada.",
    ),
  ).toBeVisible();
  expect((await currentRecord()).revision).toEqual(revision);
  await verification.selectOption("");

  const concurrent = await page.request.put(endpoint, {
    headers,
    data: { revision, statement: "Enunciado salvo pelo outro editor." },
  });
  expect(concurrent.ok()).toBe(true);

  const conflict = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === endpoint &&
      response.request().method() === "PUT",
  );
  await save.click();
  expect((await conflict).status()).toBe(409);
  await expect(
    page.getByRole("alert").filter({ hasText: "Seu rascunho continua disponível." }),
  ).toBeVisible();
  await expect(statement).toHaveValue("Meu novo enunciado.");
  await page.getByRole("button", { name: "Consultar versão atual" }).click();
  await page.getByRole("button", { name: "Usar a versão atual como base" }).click();
  await save.click();

  await expect
    .poll(async () => {
      const response = await page.request.get(endpoint);
      const latest = await response.json();
      return latest.statement?.[0]?.text;
    })
    .toBe("Meu novo enunciado.");
  const latest = await currentRecord();
  expect(latest.context).toEqual(context);
  expect(latest.code).toBeNull();
  expect(latest.kind).toBe("discursiva");
  expect(latest.metadata?.transcription?.status).toBe("pending");
});
