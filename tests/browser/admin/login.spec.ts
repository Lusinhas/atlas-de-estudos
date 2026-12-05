import { expect, test } from "@playwright/test";

import { questionId } from "../study/fixture";
import { editorialSession } from "./session";

test("persiste pistas após login e recusa a escrita sem CSRF", async ({
  page,
}, testInfo) => {
  const auth = await editorialSession(page);
  const number = testInfo.project.name === "mobile" ? 6 : 5;
  const id = questionId(number);
  const url = `/api/admin/questions/${id}`;
  const unprotected = await page.request.patch(url, {
    headers: { origin: auth.origin },
    data: { metadata: { hints: ["Não deve ser salva."] } },
  });
  expect(unprotected.status()).toBe(403);

  await page.goto(`/admin/questoes?id=${id}`);
  await page.getByLabel("Pista 1").fill("Considere o que muda.");
  await page.getByLabel("Pista 2").fill("Separe os termos semelhantes.");
  await page.getByRole("button", { name: "Salvar pistas" }).click();
  await expect(page.getByText("Pistas salvas.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Pista 2")).toHaveValue("Separe os termos semelhantes.");

  const stored = await page.request.get(`/api/questions/${id}`);
  expect(stored.ok()).toBe(true);
  expect(await stored.json()).toMatchObject({
    hints: ["Considere o que muda.", "Separe os termos semelhantes."],
  });
});
