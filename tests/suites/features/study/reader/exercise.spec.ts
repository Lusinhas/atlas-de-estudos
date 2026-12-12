import { expect } from "@playwright/test";
import { reading } from "~/features/study/support/lessons";
import { enrol } from "~/platform/accounts";
import { lesson } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

const title = "Prática 1: Leitura em dois dias";
const activity = { kind: "exercise", id: "livro", title };
const solution = "Ainda faltam sessenta páginas do livro.";
const content = [
  { type: "paragraph", text: "Uma fração pode representar uma parte do todo." },
  {
    type: "paragraph",
    role: "lead",
    text: "Você leu noventa páginas de um livro de cento e cinquenta.",
    activity,
  },
  {
    type: "paragraph",
    role: "question",
    text: "Que fração do livro falta ler?",
    activity,
  },
  { type: "paragraph", text: solution, activity },
];

test("a prática mantém o título, expande a escrita e guarda a resposta", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await db
    .prepare("UPDATE lessons SET content = ? WHERE id = ?")
    .bind(JSON.stringify(content), lesson)
    .run();
  await enrol(page, site);
  await page.goto(`${site.origin}${reading}?modo=exercicios#livro`);

  const practice = page.getByRole("region", { name: title, exact: true });
  const answer = practice.getByRole("textbox", { name: "Sua resposta" });
  const save = practice.getByRole("button", { name: "Salvar resposta" });
  const reveal = practice.getByText("Conferir o raciocínio");

  await expect(practice.getByRole("heading", { name: title })).toBeVisible();
  await expect(answer).toBeEditable();
  await expect(save).toBeDisabled();
  const height = await answer.evaluate((field) => field.clientHeight);
  await answer.fill("150 páginas\n90 lidas\n60 restantes\n60/150\n2/5");
  expect(await answer.evaluate((field) => field.clientHeight)).toBeGreaterThan(height);

  await answer.fill("2/5");
  await answer.press("Tab");
  await expect(save).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(practice.locator("summary")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(practice.getByText(solution)).toBeVisible();
  await expect(reveal).toBeHidden();
  await expect(answer).toHaveValue("2/5");

  await save.click();
  await expect(page.locator(".toast-card")).toContainText("Resposta salva.");
  await page.reload();
  await expect(answer).toHaveValue("2/5");
});

test("os passos anexados à prática só aparecem ao abrir a resolução", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const extra = { ...activity, appendTo: activity.id };
  const items = ["Subtraia 90 de 150.", "Divida 60 por 150."];
  const blocks = [
    content[0],
    { type: "paragraph", text: "Li 90 de 150 páginas. Quanto resta?", activity },
    { type: "list", ordered: true, items, activity: extra },
    { type: "callout", title: "Resposta", text: solution, activity: extra },
  ];

  await db
    .prepare("UPDATE lessons SET content = ? WHERE id = ?")
    .bind(JSON.stringify(blocks), lesson)
    .run();
  await page.goto(`${site.origin}${reading}?modo=exercicios#livro`);

  const practice = page.getByRole("region", { name: title, exact: true });
  const result = practice.getByText(solution);

  await expect(practice.getByText("Li 90 de 150 páginas. Quanto resta?")).toBeVisible();
  await expect(result).toBeHidden();
  await expect(practice.getByText(items[0])).toBeHidden();
  await practice.getByText("Conferir o raciocínio").click();
  await expect(practice.getByRole("listitem")).toHaveText(items);
  await expect(result).toBeVisible();
  await practice.getByText("Ocultar o raciocínio").click();
  await expect(result).toBeHidden();
});
