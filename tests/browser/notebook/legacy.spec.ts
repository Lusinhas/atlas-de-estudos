import { expect, test } from "@playwright/test";

import { questionId } from "../study/fixture";
import { legacyRecord, writeNote } from "./fixture";

test("preserva o caderno anterior e mantém novas anotações após recarregar", async ({
  page,
}) => {
  await page.goto("/caderno");
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
  await legacyRecord(page, "note", "legado", {
    title: "Anotação anterior",
    text: "Texto guardado no formato anterior.",
  });

  await page.reload();
  await expect(page.getByRole("heading", { name: "Anotação anterior" })).toBeVisible();
  await page.goto(`/questoes/${questionId(1)}`);
  await writeNote(page, "Texto desta página.");
  await page.goto("/caderno");
  await expect(page.getByText("Texto desta página.")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Texto desta página.")).toBeVisible();
  await expect(page.getByText("Texto guardado no formato anterior.")).toBeVisible();
});
