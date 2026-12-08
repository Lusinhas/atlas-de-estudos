import { type Browser, type BrowserContext, expect, type Page } from "@playwright/test";
import { type Site, seed } from "~/features/notebook/account/site";
import { question } from "~/platform/fixtures";

export const title = "Unidades do desenho";

const done = {
  completed: true,
  completedAt: "2026-12-08T12:00:00.000Z",
  title,
};

export const lesson = {
  collection: "progress",
  recordId: "lesson:unidades",
  value: {
    ...done,
    lessonId: "unidades",
    href: "/aulas/matematica/unidades",
  },
};

export const activity = {
  collection: "progress",
  recordId: "training:item",
  value: {
    ...done,
    trainingId: "item",
    href: "/treinos/matematica",
  },
};

export const mistake = [
  {
    collection: "answer",
    recordId: question,
    value: {
      choice: "A",
      correct: false,
      title: "Questão 1",
      excerpt: "Qual é a razão entre vinte e dez?",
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

export async function pushed(page: Page, site: Site) {
  await page.goto(`${site.origin}/caderno`);
  await seed(page, [lesson, activity, ...mistake]);
  await page.reload();
  await expect
    .poll(() => stored(page, lesson.recordId), {
      message: "Os registros semeados não chegaram ao caderno da conta.",
      timeout: 15_000,
    })
    .toBe(true);
}

export async function freshPage(browser: Browser, page: Page, context: BrowserContext) {
  const width = page.viewportSize()?.width ?? 0;
  const other = await browser.newContext({
    locale: "pt-BR",
    viewport: page.viewportSize(),
    hasTouch: width < 720,
  });
  await other.addCookies(await context.cookies());
  const fresh = await other.newPage();
  const release = await holdPull(fresh);

  return { other, fresh, release };
}

function stored(page: Page, id: string) {
  return page.evaluate(async (recordId) => {
    const owner = document.documentElement.dataset.student ?? "";
    const response = await fetch("/api/notebook/changes?limit=100", {
      cache: "no-store",
      headers: { "x-atlas-student": owner },
    });

    return response.ok && (await response.text()).includes(recordId);
  }, id);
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
