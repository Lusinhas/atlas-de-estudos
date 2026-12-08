import type { Browser, BrowserContext, Page, Response } from "@playwright/test";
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
  const sent = page.waitForResponse(
    (response) => sync(response) && carries(response, lesson.recordId),
  );
  await seed(page, [lesson, activity, ...mistake]);
  await page.reload();
  await sent;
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

function sync(response: Response) {
  return (
    response.url().includes("/api/notebook/changes") &&
    response.request().method() === "POST" &&
    response.ok()
  );
}

function carries(response: Response, id: string) {
  return response.request().postData()?.includes(id) ?? false;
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
