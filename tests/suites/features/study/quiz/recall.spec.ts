import { expect, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";

test("a pergunta rápida corrige no aparelho e explica sem tocar na verificação", async ({
  page,
}) => {
  await page.goto(routes.leitura);
  const card = page.getByRole("region", { name: "Confira o que você leu" });
  const question = card.getByRole("group", { name: /^Pergunta rápida/ });
  const wrong = question.getByRole("radio", { name: /\b150 m/ });
  const right = question.getByRole("radio", { name: /\b15 m/ });

  await expect(question).toContainText("Não conta na verificação");
  await expect(question.getByRole("radio")).toHaveCount(2);
  await expect(card.getByRole("status")).toHaveCount(0);

  await wrong.check();
  const feedback = card.getByRole("status");
  await expect(feedback).toBeFocused();
  await expect(feedback).toContainText("Resposta incorreta");
  await expect(feedback).toContainText("Você marcou B.");
  await expect(feedback).not.toContainText("Gabarito");
  await expect(feedback).toContainText("3 cm representam 1.500 cm");
  await expect(question).toContainText("Incorreta");
  await expect(question.locator('label[data-grade="true"]')).toContainText("15 m");

  await card.getByRole("button", { name: "Responder de novo" }).click();
  await expect(card.getByRole("status")).toHaveCount(0);
  await expect(question.getByRole("radio").first()).toBeFocused();
  await right.check();
  await expect(card.getByRole("status")).toContainText("Resposta correta");

  await expect(
    page
      .getByRole("navigation", { name: "Etapas da aula" })
      .getByRole("link", { name: /^Exercícios\b/ }),
  ).toContainText("3 questões");
});
