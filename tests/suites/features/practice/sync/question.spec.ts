import { expect, type Page } from "@playwright/test";
import { address, enroll } from "~/features/practice/context/student";
import { question } from "~/platform/fixtures/catalog";
import { test } from "~/platform/hosting/site";

interface Remote {
  collection: string;
  deleted: boolean;
  payload: { value?: Record<string, unknown> } | null;
}

const reminder = "Dividir antes de comparar.";
const consulting = "Consultando o seu caderno…";

test.use({ reducedMotion: "reduce" });

test("um navegador novo espera o caderno da conta antes de mostrar a resposta", async ({
  page,
  site,
  browser,
}) => {
  await enroll(page, site);
  const path = address(site, `/questoes/${question}`);
  await page.goto(path);
  await answer(page);
  await expect
    .poll(() => synced(page, site.origin), { timeout: 15_000 })
    .toEqual({ note: reminder, reason: "calculo", review: true });

  const other = await browser.newContext({
    locale: "pt-BR",
    reducedMotion: "reduce",
    viewport: page.viewportSize(),
    hasTouch: (page.viewportSize()?.width ?? 0) < 720,
  });

  try {
    await other.addCookies(await page.context().cookies());
    const fresh = await other.newPage();
    const release = await holdPull(fresh);
    await fresh.goto(path);
    const form = fresh.locator(".pr-answer");
    const note = fresh.getByRole("textbox", { name: "Anotação sobre a questão" });
    const review = fresh.getByRole("checkbox", { name: "Revisar depois" });

    await expect(form.getByText(consulting)).toBeVisible();
    await expect(
      fresh.getByRole("button", { name: "Registrar resposta" }),
    ).toBeDisabled();
    await expect(review).toBeDisabled();
    await expect(fresh.getByText("Resposta incorreta", { exact: true })).toHaveCount(0);
    await expect(note).toHaveValue("");
    await expect(note).toHaveAttribute("readonly", "");
    await expect(note).toHaveAttribute("placeholder", consulting);
    await expect(fresh.getByRole("button", { name: "Salvar anotação" })).toBeDisabled();

    release();
    await expect(fresh.getByText("Resposta incorreta", { exact: true })).toBeVisible();
    await expect(
      fresh.getByRole("button", { name: "Atualizar resposta" }),
    ).toBeEnabled();
    await expect(fresh.getByRole("radio", { name: "Cálculo" })).toBeChecked();
    await expect(review).toBeChecked();
    await expect(review).toBeEnabled();
    await expect(note).toHaveValue(reminder);
    await expect(note).not.toHaveAttribute("readonly", "");
    await expect(form.getByText(consulting)).toHaveCount(0);
  } finally {
    await other.close();
  }
});

async function answer(page: Page) {
  await page.getByRole("radio", { name: /A Um/ }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.getByText("Resposta incorreta", { exact: true })).toBeVisible();
  await page.getByRole("radio", { name: "Cálculo" }).check();
  await page.getByRole("button", { name: "Salvar motivo" }).click();
  await expect(page.locator(".toast-card", { hasText: "Motivo salvo." })).toBeVisible();
  const review = page.getByRole("checkbox", { name: "Revisar depois" });
  await review.click();
  await expect(review).toBeChecked();

  await page.getByRole("textbox", { name: "Anotação sobre a questão" }).fill(reminder);
  await page.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(
    page.locator(".toast-card", { hasText: "Anotação salva." }),
  ).toBeVisible();
}

async function synced(page: Page, origin: string) {
  const response = await page.request.get(`${origin}/api/notebook/changes`);
  const { records } = (await response.json()) as { records: Remote[] };
  const kept = records.filter((record) => !record.deleted);
  const field = (collection: string, name: string) =>
    kept
      .filter((record) => record.collection === collection)
      .map((record) => record.payload?.value?.[name])
      .find((value) => value !== undefined);

  return {
    note: field("note", "body"),
    reason: field("setting", "reason"),
    review: field("answer", "review"),
  };
}

async function holdPull(page: Page) {
  const gate = Promise.withResolvers<void>();

  await page.route("**/api/notebook/changes**", async (route) => {
    if (route.request().method() === "GET") {
      await gate.promise;
    }

    await route.continue();
  });

  return () => gate.resolve();
}
