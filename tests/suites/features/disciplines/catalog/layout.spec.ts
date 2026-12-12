import { expect } from "@playwright/test";
import { lesson } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

test("os cartões da área têm o mesmo intervalo entre fileiras e colunas", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");

  for (const slug of ["algebra", "geometria", "aritmetica"]) {
    await db.batch([
      db
        .prepare(`
        INSERT INTO courses (id, slug, title, area, created_at)
        VALUES (?, ?, ?, 'matematica', CURRENT_TIMESTAMP)
      `)
        .bind(slug, slug, slug),
      db
        .prepare(`
        INSERT INTO modules (id, course_id, slug, title, created_at)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
      `)
        .bind(slug, slug, slug, slug),
      db
        .prepare(`
        INSERT INTO lessons (
          id, module_id, slug, title, content, published_at, created_at
        )
        SELECT ?, ?, ?, title, content, published_at, created_at
        FROM lessons WHERE id = ?
      `)
        .bind(slug, slug, slug, lesson),
      db
        .prepare(`
        INSERT INTO course_lessons (course_id, lesson_id, position)
        VALUES (?, ?, 1)
      `)
        .bind(slug, slug),
    ]);
  }

  await page.goto(`${site.origin}/aulas?area=matematica`);
  const cards = page
    .getByRole("region", { name: "Cursos por disciplina" })
    .getByRole("article");
  await expect(cards).toHaveCount(4);

  const [horizontal, vertical] = await cards.evaluateAll((nodes) => {
    const [first, next, ...rest] = nodes.map((item) => item.getBoundingClientRect());
    const below = rest.find((box) => box.left === first.left);

    return [next.left - first.right, (below?.top ?? 0) - first.bottom];
  });

  expect(vertical).toBeGreaterThan(0);
  expect(vertical).toBeCloseTo(horizontal, 0);
});
