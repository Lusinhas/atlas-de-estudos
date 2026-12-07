import { expect, type Page } from "@playwright/test";
import type { fixture } from "~/platform/hosting";
import { test } from "~/platform/hosting/site";

type Site = Awaited<ReturnType<typeof fixture>>;

const reading = "/aulas/matematica/unidades";
const following = "/aulas/matematica/medir";

test.beforeEach(async ({ page, site }) => {
  await publishFollowingLesson(site);
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
});

test("o treino surpresa aparece ao passar de uma aula a outra sem o Referer", async ({
  page,
  site,
}) => {
  const response = await page.goto(`${site.origin}${reading}`);
  expect(response?.headers()["referrer-policy"]).toBe("no-referrer");

  await advance(page);
  await expect(surprise(page)).toBeVisible();
  expect(await page.evaluate(() => document.referrer)).toBe("");
});

test("sem a Navigation API, a saída da aula anterior também abre o treino", async ({
  page,
  site,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "navigation", { value: undefined });
  });
  await page.goto(`${site.origin}${reading}`);

  await advance(page);
  await expect(surprise(page)).toBeVisible();
});

test("outra página entre as aulas não sorteia o treino surpresa", async ({
  page,
  site,
}) => {
  const draws: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/surprise-training/")) {
      draws.push(request.url());
    }
  });
  await page.goto(`${site.origin}${reading}`);
  await complete(page);
  await page.goto(`${site.origin}/aulas`);
  await page.goto(`${site.origin}${following}`);

  await expect(
    page.getByRole("button", { name: "Marcar aula como concluída" }),
  ).toBeEnabled();
  await expect.poll(() => surpriseLocks(page)).toBe(0);
  expect(draws).toEqual([]);
  await expect(surprise(page)).toHaveCount(0);
});

async function publishFollowingLesson(site: Site) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await db.batch([
    db.prepare(`
      INSERT INTO lessons (id, module_id, slug, title, content, published_at, created_at)
      VALUES ('medir', 'unidade', 'medir', 'Medir um trajeto',
              '[{"type":"paragraph","text":"Meça o trajeto no mapa."}]',
              CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
    `),
    db.prepare(`
      INSERT INTO course_lessons (course_id, lesson_id, position)
      VALUES ('curso', 'medir', 2)
    `),
    db.prepare(`
      INSERT INTO training_items (id, stage_id, kind, lesson_id, position, created_at)
      VALUES ('seguinte', 'medicao', 'lesson', 'medir', 2, CURRENT_TIMESTAMP)
    `),
  ]);
}

async function complete(page: Page) {
  await page.getByRole("button", { name: "Marcar aula como concluída" }).click();
  await expect(
    page.getByRole("button", { name: "Aula concluída", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
}

async function advance(page: Page) {
  await complete(page);
  await page.getByRole("link", { name: "Próxima aula", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${following}$`));
}

function surprise(page: Page) {
  return page.getByRole("heading", { level: 1, name: "Treino surpresa" });
}

function surpriseLocks(page: Page) {
  return page.evaluate(async () => {
    const { held = [], pending = [] } = await navigator.locks.query();

    return [...held, ...pending].filter((lock) =>
      lock.name?.startsWith("atlas.surprise."),
    ).length;
  });
}
