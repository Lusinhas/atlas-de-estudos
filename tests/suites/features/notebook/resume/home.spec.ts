import { expect, type Page, type Response, test } from "@playwright/test";
import { enter, notebookSite, seed, student } from "~/features/notebook/account/site";
import { question } from "~/platform/fixtures";

test.describe.configure({ timeout: 90_000 });

const title = "Unidades do desenho";
const done = {
  completed: true,
  completedAt: "2026-12-08T12:00:00.000Z",
  title,
};

const lesson = {
  collection: "progress",
  recordId: "lesson:unidades",
  value: {
    ...done,
    lessonId: "unidades",
    href: "/aulas/matematica/unidades",
  },
};

const activity = {
  collection: "progress",
  recordId: "training:item",
  value: {
    ...done,
    trainingId: "item",
    href: "/treinos/matematica",
  },
};

const mistake = [
  {
    collection: "answer",
    recordId: question,
    value: {
      choice: "A",
      correct: false,
      title: "Questão 1",
      href: `/questoes/${question}`,
    },
  },
  {
    collection: "setting",
    recordId: `question-error:${question}`,
    value: {
      id: question,
      reason: "calculo",
    },
  },
];

test("um navegador novo espera o caderno da conta antes de listar os estudos", async ({
  page,
  context,
  browser,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await enter(context, site, token);
    await page.goto(`${site.origin}/caderno`);
    await seed(page, [lesson, activity, ...mistake]);
    const sent = page.waitForResponse(sync("POST"));
    await page.reload();
    await sent;

    const other = await browser.newContext({
      locale: "pt-BR",
      viewport: page.viewportSize(),
      hasTouch: (page.viewportSize()?.width ?? 0) < 720,
    });

    try {
      await other.addCookies(await context.cookies());
      const fresh = await other.newPage();
      const release = await holdPull(fresh);
      await fresh.goto(site.origin);
      const resume = fresh.getByRole("region", { name: "Continuar estudando" });
      const today = fresh.getByRole("region", { name: "Para hoje" });

      await expect(resume).toHaveAttribute("aria-busy", "true");
      await expect(resume.getByText("Nenhum estudo recente")).toHaveCount(0);
      await expect(today).toHaveAttribute("aria-busy", "true");
      await expect(today.getByRole("status")).toHaveText("Carregando…");
      await expect(today.getByRole("link")).toHaveCount(0);

      release();
      await expect(resume).toHaveAttribute("aria-busy", "false");
      await expect(today).toHaveAttribute("aria-busy", "false");
      await expect(resume.getByRole("link", { name: title })).toHaveAttribute(
        "href",
        lesson.value.href,
      );
      await expect(resume.getByRole("link").filter({ hasText: title })).toHaveCount(1);
      await expect(today.getByRole("link")).toContainText("Erros para revisar");
    } finally {
      await other.close();
    }
  } finally {
    await site.close();
  }
});

test("a aula concluída também no treino ocupa uma linha do caderno", async ({
  page,
  context,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await enter(context, site, token);
    await page.goto(`${site.origin}/caderno`);
    await seed(page, [lesson, activity]);
    await page.reload();

    const records = page.getByRole("region", { name: "Seus registros" });
    const row = records.getByRole("article").filter({ hasText: title });
    await expect(row).toHaveCount(1);
    await expect(row.getByRole("link", { name: /^Abrir conteúdo/u })).toHaveAttribute(
      "href",
      lesson.value.href,
    );
    await expect(records.locator(".sheet-head")).toContainText("1 registro");

    await row.getByRole("button", { name: "Remover registro" }).click();
    const confirmation = page.getByRole("alertdialog");
    await confirmation.getByRole("button", { name: "Remover registro" }).click();
    await expect(
      page.getByRole("heading", { name: "Comece seu caderno" }),
    ).toBeVisible();

    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Comece seu caderno" }),
    ).toBeVisible();
    await expect(records.getByRole("article")).toHaveCount(0);
  } finally {
    await site.close();
  }
});

function sync(method: string) {
  return (response: Response) =>
    response.url().includes("/api/notebook/changes") &&
    response.request().method() === method &&
    response.ok();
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
