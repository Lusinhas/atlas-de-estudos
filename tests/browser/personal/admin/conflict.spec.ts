import { expect, test } from "@playwright/test";
import { editorialSession } from "./session";

test("mantém o enunciado editado após conflito e preserva o texto de apoio rico", async ({
  page,
}) => {
  await editorialSession(page);
  const id = "questao-em-revisao";
  let record = {
    id,
    revision: "initial",
    code: "Código antigo",
    kind: "objetiva",
    examId: "prova-a",
    number: 1,
    statement: [{ type: "paragraph", text: "Enunciado original." }],
    context: [{ type: "formula", tex: "z^2", display: true }],
    metadata: { transcription: { status: "verified" } },
  };
  let replies = 0;
  await page.route(`**/api/admin/questions/${id}`, async (route) => {
    const request = route.request();

    if (request.method() === "PUT") {
      replies += 1;
      const changes = request.postDataJSON();
      expect(changes).toEqual({
        revision: replies === 1 ? "initial" : "outra-revisao",
        statement: "Meu novo enunciado.",
        code: null,
        kind: "discursiva",
      });

      if (replies === 1) {
        record = { ...record, revision: "outra-revisao" };
        await route.fulfill({
          status: 409,
          json: { error: { message: "Revisão alterada." } },
        });
        return;
      }

      record = {
        ...record,
        revision: "revisao-salva",
        statement: [{ type: "paragraph", text: "Meu novo enunciado." }],
        metadata: { transcription: { status: "pending" } },
      };
    }

    await route.fulfill({ json: record });
  });

  await page.goto(`/admin/questoes/${id}`);
  const statement = page.getByRole("textbox", { name: "Enunciado" });
  await expect(statement).toHaveValue("Enunciado original.");
  await statement.fill("Meu novo enunciado.");
  await page.getByRole("textbox", { name: "Código da questão" }).clear();
  await page.getByLabel("Formato da questão").selectOption("discursiva");
  await page.getByLabel("Conferência da transcrição").selectOption("verified");
  await page.getByRole("button", { name: "Salvar registro" }).click();
  await expect(page.getByRole("alert")).toContainText("Salve as alterações antes");
  expect(replies).toBe(0);
  await page.getByLabel("Conferência da transcrição").selectOption("");
  await page.getByRole("button", { name: "Salvar registro" }).click();
  await expect(
    page.getByText("Outra edição foi salva primeiro.", { exact: false }),
  ).toBeVisible();
  await expect(statement).toHaveValue("Meu novo enunciado.");
  await page.getByRole("button", { name: "Consultar versão atual" }).click();
  await page.getByRole("button", { name: "Usar a versão atual como base" }).click();
  await page.getByRole("button", { name: "Salvar registro" }).click();
  await expect(page.getByText("Registro salvo.", { exact: true })).toBeVisible();
  await expect(page.getByText("Transcrição: Pendente de conferência")).toBeVisible();
});
