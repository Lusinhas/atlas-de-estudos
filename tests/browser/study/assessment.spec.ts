import { expect, test } from "@playwright/test";

test("envia as respostas da aferição para correção pela API", async ({ page }) => {
  await page.route("**/api/lessons/matematica/proporcao", (route) =>
    route.fulfill({
      json: {
        lesson: {
          id: "proporcao-teste",
          title: "Entenda proporção",
          content: [{ type: "paragraph", text: "Compare razões." }],
        },
      },
    }),
  );
  await page.route("**/api/assessments/proporcao-teste", (route) => {
    if (route.request().method() === "POST") {
      expect(route.request().postDataJSON()).toEqual({
        version: "publicada",
        answers: [{ id: "item-1", choice: "B" }],
      });

      return route.fulfill({
        json: { lessonId: "proporcao-teste", correct: 1, total: 1, passed: true },
      });
    }

    return route.fulfill({
      json: {
        lessonId: "proporcao-teste",
        version: "publicada",
        items: [
          { id: "item-1", prompt: "Qual é a proporção?", choices: ["1:2", "1:3"] },
        ],
      },
    });
  });

  await page.goto("/aulas/matematica/proporcao");
  const correct = page.getByRole("button", { name: "Corrigir aferição" });
  await expect(correct).toBeDisabled();
  await page.getByRole("radio", { name: "Alternativa B" }).check();
  await correct.click();
  await expect(
    page.getByRole("status").filter({ hasText: "Acertos: 1 de 1." }),
  ).toBeVisible();
});
