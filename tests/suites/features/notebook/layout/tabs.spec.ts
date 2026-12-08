import { expect, test } from "@playwright/test";
import {
  enter,
  notebookSite,
  type Site,
  seed,
  student,
} from "~/features/notebook/account/site";
import { question } from "~/platform/fixtures";

test.describe.configure({ mode: "serial", timeout: 90_000 });

let site: Site;

test.beforeAll(async () => {
  site = await notebookSite();
});

test.afterAll(() => site?.close());

const tabs = [
  ["/caderno", "Registros"],
  ["/caderno/revisao", "Revisão espaçada"],
  ["/caderno/erros", "Caderno de erros"],
  ["/caderno/sem-rede", "Estudar sem rede"],
] as const;

test("as abas do caderno marcam a página aberta e contam o que pede atenção", async ({
  page,
  context,
}) => {
  const { token } = await student(site);
  await enter(context, site, token);
  await page.goto(`${site.origin}/caderno`);
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
  await seed(page, [
    {
      collection: "answer",
      recordId: question,
      value: { questionTitle: "Razão", choice: "b", correct: false },
    },
    {
      collection: "setting",
      recordId: `question-error:${question}`,
      value: { id: question, reason: "calculo" },
    },
  ]);

  for (const [path, label] of tabs) {
    await page.goto(`${site.origin}${path}`);
    await expect(page.locator(".nb-tabs .nb-sync")).toHaveAttribute(
      "title",
      /^Sincronizado/u,
    );
    await expect(page.locator(".masthead .nb-sync")).toHaveCount(0);

    const strip = page.getByRole("navigation", { name: "Ferramentas do caderno" });
    await expect(strip.getByRole("link")).toHaveCount(tabs.length);
    await expect(strip.locator('[aria-current="page"]')).toHaveAttribute("href", path);
    await expect(strip.locator('[aria-current="page"]')).toContainText(label);
    await expect(
      strip.getByRole("link", { name: /^Registros\s*,\s*1 registro$/u }),
    ).toBeVisible();
    await expect(
      strip.getByRole("link", {
        name: /^Caderno de erros\s*,\s*1 erro classificado$/u,
      }),
    ).toBeVisible();
  }
});

test("as abas e as caixas do caderno não têm faixas decorativas", async ({
  page,
  context,
}) => {
  const { token } = await student(site);
  await enter(context, site, token);
  await page.goto(`${site.origin}/caderno/erros`);

  const strokes = await page.evaluate(() => {
    const current = document.querySelector('.nb-tabs-strip > a[aria-current="page"]');
    const head = document.querySelector(".notebook .sheet-head");
    const tab = current ? getComputedStyle(current, "::before") : null;

    return {
      tab: tab?.boxShadow,
      head: head ? getComputedStyle(head, "::before").content : "",
      icons: [
        ...document.querySelectorAll(".nb-tabs-strip > a:not([aria-current]) .icon"),
      ].map((icon) => getComputedStyle(icon).color),
    };
  });

  expect(strokes.tab).toBe("none");
  expect(strokes.head).toBe("none");
  expect(strokes.icons).toHaveLength(3);
  expect(new Set(strokes.icons).size).toBe(1);
});

test("o registro abre pela linha inteira e a remoção fica separada", async ({
  page,
  context,
}) => {
  const { token } = await student(site);
  await enter(context, site, token);
  await page.goto(`${site.origin}/caderno`);
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
  await seed(page, [
    {
      collection: "note",
      recordId: "question:escala",
      value: {
        body: "Conferir a escala antes de dividir.",
        href: `/questoes/${question}`,
        anchorLabel: "Razão entre vinte e dez",
      },
    },
  ]);
  await page.reload();

  const row = page.getByRole("article").filter({ hasText: "Conferir a escala" });
  const open = row.getByRole("link", {
    name: "Abrir conteúdo: Razão entre vinte e dez",
  });
  const remove = row.getByRole("button", { name: "Remover registro" });
  await expect(open).toHaveAttribute("href", `/questoes/${question}`);
  await expect(remove.locator("xpath=ancestor::a")).toHaveCount(0);

  const [link, button] = await Promise.all(
    [open, remove].map((item) => item.evaluate((node) => node.getBoundingClientRect())),
  );
  const apart = Math.max(button.left - link.right, button.top - link.bottom);
  expect(apart).toBeGreaterThanOrEqual(12);

  await remove.click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Cancelar" }).click();
  await expect(page.locator("dialog")).toHaveCount(0);

  await row.click({ position: { x: 120, y: 24 } });
  await expect(page).toHaveURL(new RegExp(`/questoes/${question}$`));
});
