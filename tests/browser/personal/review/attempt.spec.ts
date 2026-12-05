import { expect, test } from "@playwright/test";
import { question } from "../../study/fixture";
import { legacyRecord } from "../notebook/fixture";

test("a revisão guarda a primeira tentativa depois da data, mesmo após nova resposta", async ({
  page,
}) => {
  const clock = new Date("2026-05-07T15:00:00Z");
  await page.clock.setFixedTime(clock);
  await question(page, "revisao-nova", []);
  await page.route("**/api/revisoes**", (route) =>
    route.fulfill({
      json: {
        items: [
          {
            skill: "fracoes",
            title: "Frações",
            questions: [
              { id: "origem", year: 2024, number: 5, board: "Enem" },
              { id: "revisao-nova", year: 2025, number: 10, board: "Enem" },
            ],
          },
        ],
      },
    }),
  );
  await page.goto("/caderno");
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
  await legacyRecord(page, "setting", "question-error:origem", {
    id: "origem",
    title: "Questão de origem",
    href: "/questoes/origem",
    reason: "conceito",
  });
  await page.getByRole("link", { name: "Caderno de erros" }).click();
  await page.getByRole("button", { name: "Agendar revisão espaçada" }).click();
  await expect(page.getByText("Revisão agendada.", { exact: false })).toBeVisible();
  await page.goto("/caderno/revisao");
  await expect(
    page.getByRole("link", { name: "Abrir questão de revisão" }),
  ).toHaveCount(0);
  await page.clock.setFixedTime(new Date(clock.getTime() + 3 * 86_400_000));
  await page.reload();
  await page.getByRole("link", { name: "Abrir questão de revisão" }).click();
  await page.getByRole("radio", { name: "Alternativa A" }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.getByText("Resposta incorreta", { exact: false })).toBeVisible();
  await page.getByRole("radio", { name: "Alternativa B" }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.getByText("Resposta correta", { exact: false })).toBeVisible();
  await page.goto("/caderno/revisao");
  await expect(page.getByText("Primeira tentativa em", { exact: false })).toBeVisible();
  expect(await history(page)).toEqual([false]);
});

async function history(page: import("@playwright/test").Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("atlas-caderno");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const request = db.transaction("records").objectStore("records").getAll();
    const entries = await new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    db.close();

    return (entries as { recordId: string; value: { answer: { correct: boolean } } }[])
      .filter((entry) => entry.recordId.startsWith("atlas-review:attempt:"))
      .map((entry) => entry.value.answer.correct);
  });
}
