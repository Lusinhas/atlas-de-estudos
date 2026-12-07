import { expect, type Page } from "@playwright/test";
import type { fixture } from "~/platform/hosting";

type Site = Awaited<ReturnType<typeof fixture>>;

export const reading = "/aulas/matematica/unidades";
export const following = "/aulas/matematica/medir";

export async function publishFollowingLesson(site: Site) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await db.batch([
    db.prepare(`
      INSERT INTO lessons (
          id, module_id, slug, title, content, published_at, created_at
      )
      VALUES (
          'medir', 'unidade', 'medir', 'Medir um trajeto',
          '[{"type":"paragraph","text":"Meça o trajeto no mapa."}]',
          CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
      )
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

export async function complete(page: Page) {
  await page.getByRole("button", { name: "Marcar aula como concluída" }).click();
  await expect(
    page.getByRole("button", { name: "Aula concluída", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
}

export async function advance(page: Page) {
  await complete(page);
  await page.getByRole("link", { name: "Próxima aula", exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`${following}$`));
}

export function surprise(page: Page) {
  return page.getByRole("heading", { level: 1, name: "Treino surpresa" });
}

export async function answer(page: Page, values: number[]) {
  for (const [index, value] of values.entries()) {
    const group = page.getByRole("group", { name: `Questão ${index + 1}` });
    await group.getByRole("radio", { name: new RegExp(`\\b${value}\\b`) }).check();
  }
}

export function surpriseLocks(page: Page) {
  return page.evaluate(async () => {
    const { held = [], pending = [] } = await navigator.locks.query();

    return [...held, ...pending].filter((lock) =>
      lock.name?.startsWith("atlas.surprise."),
    ).length;
  });
}
